import { env } from '../config/env';
import { db } from './persistenceAdapter';
import { postJournalEntry } from './accountingService';

let cachedDarajaToken: { token: string; expiresAt: number } | null = null;

export function isDarajaConfigured(): boolean {
  return Boolean(
    env.mpesa.consumerKey &&
      env.mpesa.consumerSecret &&
      env.mpesa.passkey &&
      env.mpesa.shortcode &&
      env.mpesa.callbackUrl
  );
}

function getDarajaBaseUrl(): string {
  return env.mpesa.env === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

export function normalizeKenyanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.startsWith('7') && digits.length === 9) return `254${digits}`;
  if (digits.startsWith('1') && digits.length === 9) return `254${digits}`;
  throw new Error('Invalid Kenyan phone number. Expected format 07XXXXXXXX or 2547XXXXXXXX.');
}

function getTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    now.getFullYear() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

export async function getDarajaAccessToken(): Promise<string> {
  if (cachedDarajaToken && cachedDarajaToken.expiresAt > Date.now() + 30_000) {
    return cachedDarajaToken.token;
  }

  const credentials = Buffer.from(
    `${env.mpesa.consumerKey}:${env.mpesa.consumerSecret}`
  ).toString('base64');

  const res = await fetch(
    `${getDarajaBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: 'GET',
      headers: { Authorization: `Basic ${credentials}` },
    }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Daraja OAuth failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: string };
  const expiresSec = Math.max(60, Number(data.expires_in || 3500));
  cachedDarajaToken = {
    token: data.access_token,
    expiresAt: Date.now() + expiresSec * 1000,
  };
  return data.access_token;
}

export async function initiateStkPush(params: {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  studentId?: string;
  studentName?: string;
  invoiceId?: string;
  initiatedBy: string;
}) {
  const normalizedPhone = normalizeKenyanPhone(params.phoneNumber);
  const roundedAmount = Math.round(Number(params.amount));
  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0) {
    throw new Error('STK payment amount must be greater than KES 0');
  }

  const student = params.studentId
    ? await db.findById('students', params.studentId)
    : await db.findOne('students', { regNo: params.accountReference });

  const pendingTxId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const tempRef = `STK-PENDING-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  let checkoutRequestId = `ws_CO_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  let merchantRequestId = `VATC-${Math.floor(10000 + Math.random() * 89999)}`;
  let customerMessage = `STK Push sent to ${normalizedPhone}. Payment remains Pending until Safaricom M-Pesa callback confirmation.`;
  let mode: 'daraja' | 'sandbox-awaiting-callback' = 'sandbox-awaiting-callback';

  if (isDarajaConfigured()) {
    const token = await getDarajaAccessToken();
    const timestamp = getTimestamp();
    const password = Buffer.from(
      `${env.mpesa.shortcode}${env.mpesa.passkey}${timestamp}`
    ).toString('base64');

    const stkRes = await fetch(`${getDarajaBaseUrl()}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: env.mpesa.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: roundedAmount,
        PartyA: normalizedPhone,
        PartyB: env.mpesa.shortcode,
        PhoneNumber: normalizedPhone,
        CallBackURL: env.mpesa.callbackUrl,
        AccountReference: (params.accountReference || student?.regNo || 'VATC-FEES').slice(0, 12),
        TransactionDesc: `VATC Fee Payment ${student?.regNo || params.accountReference}`.slice(0, 13),
      }),
    });

    const stkData = (await stkRes.json()) as any;
    if (!stkRes.ok || stkData.ResponseCode !== '0') {
      throw new Error(stkData.errorMessage || stkData.ResponseDescription || 'Daraja STK Push rejected');
    }

    checkoutRequestId = stkData.CheckoutRequestID;
    merchantRequestId = stkData.MerchantRequestID;
    customerMessage = stkData.CustomerMessage || customerMessage;
    mode = 'daraja';
  }

  // CRITICAL: Record as Pending ONLY. Never mark student fees paid on STK initiation!
  const transaction = await db.insert('paymentTransactions', {
    id: pendingTxId,
    receiptNo: tempRef,
    studentId: student?.id || params.studentId || '',
    studentName: student?.fullName || params.studentName || 'Student',
    regNo: student?.regNo || params.accountReference,
    invoiceId: params.invoiceId || '',
    amount: roundedAmount,
    paymentMethod: 'M-Pesa STK',
    transactionRef: tempRef,
    checkoutRequestId,
    merchantRequestId,
    phoneNumber: normalizedPhone,
    date: new Date().toISOString().replace('T', ' ').slice(0, 16),
    status: 'Pending',
  });

  return {
    success: true,
    mode,
    darajaConfigured: isDarajaConfigured(),
    CheckoutRequestID: checkoutRequestId,
    MerchantRequestID: merchantRequestId,
    ResponseCode: '0',
    CustomerMessage: customerMessage,
    transaction,
  };
}

export async function processDarajaCallback(payload: any) {
  const stkCallback = payload?.Body?.stkCallback;
  if (!stkCallback || !stkCallback.CheckoutRequestID) {
    throw new Error('Malformed Daraja STK callback payload');
  }

  const checkoutRequestId = String(stkCallback.CheckoutRequestID);
  const resultCode = Number(stkCallback.ResultCode);
  const resultDesc = String(stkCallback.ResultDesc || '');

  const tx = await db.findOne('paymentTransactions', { checkoutRequestId });
  if (!tx) {
    throw new Error(`No transaction found for CheckoutRequestID '${checkoutRequestId}'`);
  }

  // Idempotency guard: if already finalized, return cleanly without double-posting
  if (tx.status === 'Completed' || tx.status === 'Failed' || tx.status === 'Cancelled') {
    return {
      alreadyProcessed: true,
      transaction: tx,
    };
  }

  if (resultCode !== 0) {
    const failedStatus = resultCode === 1032 ? 'Cancelled' : 'Failed';
    const updatedTx = await db.updateById('paymentTransactions', tx.id, {
      status: failedStatus,
      failureReason: resultDesc || `Daraja ResultCode ${resultCode}`,
      callbackPayload: stkCallback,
    });
    return {
      alreadyProcessed: false,
      transaction: updatedTx,
    };
  }

  const metadataItems: Array<{ Name: string; Value?: any }> =
    stkCallback.CallbackMetadata?.Item || [];
  const getMeta = (name: string) =>
    metadataItems.find((i) => i.Name === name)?.Value;

  const mpesaReceipt = String(
    getMeta('MpesaReceiptNumber') || `MP${Date.now().toString().slice(-8)}`
  );
  const paidAmount = Number(getMeta('Amount') || tx.amount);

  // Prevent duplicate receipt posting across callbacks
  const duplicateReceipt = await db.findOne('paymentTransactions', {
    transactionRef: mpesaReceipt,
  });
  if (duplicateReceipt && duplicateReceipt.id !== tx.id) {
    return {
      alreadyProcessed: true,
      transaction: duplicateReceipt,
    };
  }

  // Post double-entry journal: Dr 1020 Safaricom M-Pesa STK Paybill Float / Cr 1130 Student Fee Debtors
  const journal = await postJournalEntry({
    date: new Date().toISOString().slice(0, 10),
    reference: `MPESA-${mpesaReceipt}`,
    particulars: `M-Pesa STK Fee Payment (${mpesaReceipt}) for ${tx.studentName} (${tx.regNo})`,
    sourceModule: 'M-Pesa Daraja',
    sourceRecordId: tx.id,
    postedBy: 'Safaricom Daraja Callback',
    drAccountCode: '1020',
    crAccountCode: '1130',
    amount: paidAmount,
  });

  // Update student balances if linked
  if (tx.studentId) {
    const student = await db.findById('students', tx.studentId);
    if (student) {
      const nextPaid = (student.paidFees || 0) + paidAmount;
      const nextBal = Math.max(0, (student.totalFees || 0) - nextPaid);
      await db.updateById('students', student.id, {
        paidFees: nextPaid,
        feeBalance: nextBal,
      });
    }
  }

  // Update open fee invoice(s) for this student if linked
  if (tx.invoiceId) {
    const inv = await db.findById('feeInvoices', tx.invoiceId);
    if (inv) {
      const nextPaid = Math.min(inv.amount, (inv.paidAmount || 0) + paidAmount);
      const nextBal = Math.max(0, inv.amount - nextPaid);
      await db.updateById('feeInvoices', inv.id, {
        paidAmount: nextPaid,
        balance: nextBal,
        status: nextBal === 0 ? 'Paid' : 'Partial',
      });
    }
  } else if (tx.studentId) {
    const invoices = await db.list('feeInvoices', { studentId: tx.studentId });
    let remaining = paidAmount;
    for (const inv of invoices.filter((i) => i.balance > 0)) {
      if (remaining <= 0) break;
      const apply = Math.min(inv.balance, remaining);
      const nextPaid = (inv.paidAmount || 0) + apply;
      const nextBal = Math.max(0, inv.amount - nextPaid);
      await db.updateById('feeInvoices', inv.id, {
        paidAmount: nextPaid,
        balance: nextBal,
        status: nextBal === 0 ? 'Paid' : 'Partial',
      });
      remaining -= apply;
    }
  }

  const completedTx = await db.updateById('paymentTransactions', tx.id, {
    status: 'Completed',
    receiptNo: mpesaReceipt,
    transactionRef: mpesaReceipt,
    amount: paidAmount,
    journalEntryId: journal.id,
    callbackPayload: stkCallback,
  });

  await db.insert('notifications', {
    id: `notif-${Date.now()}`,
    title: 'M-Pesa Payment Confirmed',
    message: `KES ${paidAmount.toLocaleString()} confirmed for ${tx.studentName} (${tx.regNo}). Receipt: ${mpesaReceipt}`,
    type: 'fee',
    timestamp: new Date().toISOString(),
    read: false,
  });

  return {
    alreadyProcessed: false,
    transaction: completedTx,
    journal,
  };
}
