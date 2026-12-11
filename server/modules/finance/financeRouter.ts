import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../services/persistenceAdapter';
import {
  computeFinancialStatements,
  postDraftJournalEntry,
  postJournalEntry,
  reverseJournalEntry,
  voidDraftJournalEntry,
} from '../../services/accountingService';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
  validateBody,
} from '../../middleware/authMiddleware';
import { toCents } from '../../utils/money';

const router = Router();

const journalSchema = z.object({
  date: z.string().optional(),
  reference: z.string().optional(),
  particulars: z.string().min(3),
  sourceModule: z.string().optional(),
  status: z.enum(['draft', 'posted']).default('posted'),
  drAccountCode: z.string().optional(),
  crAccountCode: z.string().optional(),
  amount: z.number().positive().optional(),
  lines: z
    .array(
      z.object({
        accountCode: z.string().min(4),
        accountName: z.string().optional(),
        debit: z.number().min(0),
        credit: z.number().min(0),
      })
    )
    .optional(),
});

const invoiceSchema = z.object({
  studentId: z.string().min(1),
  semester: z.string().min(1),
  dueDate: z.string().optional(),
  items: z.array(z.object({ description: z.string(), cost: z.number().positive() })).min(1),
});

const manualPaymentSchema = z.object({
  studentId: z.string().min(1),
  invoiceId: z.string().optional(),
  amount: z.number().positive(),
  paymentMethod: z.enum(['Bank Transfer', 'Cash', 'Airtel Money', 'Stripe']).default('Bank Transfer'),
  transactionRef: z.string().min(3),
  depositAccountGlCode: z.string().default('1120'),
});

// Unified Live Financial Overview & Reports (replaces hardcoded statements!)
router.get('/overview', requireAuth, requirePermission('finance', 'canView'), async (req: AuthenticatedRequest, res) => {
  try {
    const asOfDate = req.query.asOfDate ? String(req.query.asOfDate) : undefined;
    const fiscalYear = req.query.year ? String(req.query.year) : undefined;

    const overview = await computeFinancialStatements({ asOfDate, fiscalYear });

    // ABAC: If Student, restrict invoices & transactions in response if needed (reports remain institutional summary or blocked by permission)
    if (req.authUser?.role === 'Student') {
      const myInvoices = (await db.list('feeInvoices')).filter(
        (i) => i.regNo === req.authUser?.studentRegNo || i.studentId === req.authUser?.sub
      );
      const myTx = (await db.list('paymentTransactions')).filter(
        (t) => t.regNo === req.authUser?.studentRegNo || t.studentId === req.authUser?.sub
      );
      return res.json({
        success: true,
        studentScoped: true,
        invoices: myInvoices,
        transactions: myTx,
      });
    }

    return res.json({ success: true, ...overview });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Chart of Accounts
router.get('/coa', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const accounts = await db.list('chartOfAccounts');
  return res.json({ success: true, accounts });
});

router.post('/coa', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { code, name, class: acctClass, normalBalance, subCategory } = req.body;
  if (!code || !name || !acctClass) {
    return res.status(400).json({ success: false, message: 'code, name, and class are required' });
  }
  const existing = await db.findOne('chartOfAccounts', { code });
  if (existing) {
    return res.status(409).json({ success: false, message: `GL Account ${code} already exists` });
  }
  const account = await db.insert('chartOfAccounts', {
    id: `coa-${code}`,
    code,
    name,
    class: acctClass,
    subCategory: subCategory || acctClass,
    normalBalance: normalBalance || (acctClass === 'Asset' || acctClass === 'Expense' ? 'Debit' : 'Credit'),
    debitsCents: 0,
    creditsCents: 0,
    debits: 0,
    credits: 0,
    isActive: true,
  });
  await recordAuditLog(req, `Added GL account ${code} - ${name}`, 'Finance & Ledger');
  return res.status(201).json({ success: true, account });
});

router.put('/coa/:code', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findOne('chartOfAccounts', { code: req.params.code });
  if (!existing) return res.status(404).json({ success: false, message: 'GL account not found' });
  const { name, subCategory, isActive } = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof name === 'string' && name.trim()) updates.name = name.trim();
  if (typeof subCategory === 'string') updates.subCategory = subCategory.trim();
  if (typeof isActive === 'boolean') updates.isActive = isActive;
  const updated = await db.updateById('chartOfAccounts', existing.id, updates);
  await recordAuditLog(req, `Updated GL account ${existing.code}`, 'Finance & Ledger');
  return res.json({ success: true, account: updated });
});

router.delete('/coa/:code', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findOne('chartOfAccounts', { code: req.params.code });
  if (!existing) return res.status(404).json({ success: false, message: 'GL account not found' });
  const journals = await db.list('journalEntries');
  const inUse = journals.some((j) =>
    Array.isArray(j.lines)
      ? j.lines.some((l: any) => l.accountCode === existing.code)
      : j.drAccountCode === existing.code || j.crAccountCode === existing.code
  );
  if (inUse) {
    return res.status(409).json({
      success: false,
      message: `Cannot delete GL account ${existing.code} because it is referenced by existing journal entries.`,
    });
  }
  await db.deleteById('chartOfAccounts', existing.id);
  await recordAuditLog(req, `Deleted GL account ${existing.code} - ${existing.name}`, 'Finance & Ledger');
  return res.json({ success: true, message: `GL account ${existing.code} deleted.` });
});

// Bank & Cash Accounts
router.get('/bank-accounts', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const bankAccounts = await db.list('bankAccounts');
  return res.json({ success: true, bankAccounts });
});

router.post('/bank-accounts', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { name, provider, accountNumber, glCode, openingBalance, type } = req.body;
  if (!name || !accountNumber || !glCode) {
    return res.status(400).json({ success: false, message: 'name, accountNumber, and glCode are required' });
  }
  const acct = await db.insert('bankAccounts', {
    id: `BANK-${Date.now()}`,
    name,
    provider: provider || 'Bank',
    accountNumber,
    glCode,
    openingBalance: Number(openingBalance || 0),
    currentBalance: Number(openingBalance || 0),
    openingBalanceCents: toCents(openingBalance || 0),
    currentBalanceCents: toCents(openingBalance || 0),
    isActive: true,
    type: type || 'Bank',
  });
  if (Number(openingBalance || 0) > 0) {
    await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `OPEN-BANK-${acct.id}`,
      particulars: `Opening balance for bank/cash account ${name} (${accountNumber})`,
      sourceModule: 'Banking',
      sourceRecordId: acct.id,
      postedBy: req.authUser!.name,
      drAccountCode: glCode,
      crAccountCode: '3100',
      amount: Number(openingBalance),
    });
  }
  await recordAuditLog(req, `Created bank account ${name} (${accountNumber})`, 'Finance & Banking');
  return res.status(201).json({ success: true, bankAccount: acct });
});

router.put('/bank-accounts/:id', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('bankAccounts', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Bank account not found' });
  const { name, provider, accountNumber, isActive } = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof name === 'string' && name.trim()) updates.name = name.trim();
  if (typeof provider === 'string') updates.provider = provider.trim();
  if (typeof accountNumber === 'string' && accountNumber.trim()) updates.accountNumber = accountNumber.trim();
  if (typeof isActive === 'boolean') updates.isActive = isActive;
  const updated = await db.updateById('bankAccounts', existing.id, updates);
  await recordAuditLog(req, `Updated bank account ${updated.name}`, 'Finance & Banking');
  return res.json({ success: true, bankAccount: updated });
});

router.delete('/bank-accounts/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('bankAccounts', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Bank account not found' });
  if (Math.abs(Number(existing.currentBalance || 0)) > 0.01) {
    return res.status(409).json({
      success: false,
      message: 'Cannot delete a bank/cash account with a non-zero ledger balance.',
    });
  }
  await db.deleteById('bankAccounts', existing.id);
  await recordAuditLog(req, `Deleted bank account ${existing.name}`, 'Finance & Banking');
  return res.json({ success: true, message: `Bank account ${existing.name} deleted.` });
});

// General Journal (Double-Entry, Draft/Posted/Reversed/Voided)
router.get('/journals', requireAuth, requirePermission('finance', 'canView'), async (req, res) => {
  const result = await db.queryPaginated('journalEntries', {
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 100),
    search: String(req.query.search || ''),
    searchFields: ['jvNo', 'reference', 'particulars', 'drAccount', 'crAccount'],
  });
  return res.json({ success: true, journals: result.items, total: result.total });
});

router.post('/journals', requireAuth, requirePermission('finance', 'canEdit'), validateBody(journalSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const entry = await postJournalEntry({
      ...req.body,
      postedBy: req.authUser!.name,
    });
    await recordAuditLog(req, `Created journal ${entry.jvNo} (${entry.status}) KES ${entry.amount}`, 'Finance & Ledger');
    return res.status(201).json({ success: true, journal: entry });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/journals/:id/post', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const journal = await postDraftJournalEntry(req.params.id, req.authUser!.name);
    await recordAuditLog(req, `Posted draft journal ${journal.jvNo}`, 'Finance & Ledger');
    return res.json({ success: true, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/journals/:id/reverse', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const reason = String(req.body?.reason || '').trim();
    if (!reason) {
      return res.status(400).json({ success: false, message: 'A reversal reason is required for audit compliance.' });
    }
    const result = await reverseJournalEntry(req.params.id, reason, req.authUser!.name);
    await recordAuditLog(req, `Reversed journal ${result.original.jvNo}: ${reason}`, 'Finance & Ledger');
    return res.json({ success: true, ...result });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/journals/:id/void', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const reason = String(req.body?.reason || 'Voided draft entry');
    const journal = await voidDraftJournalEntry(req.params.id, reason, req.authUser!.name);
    await recordAuditLog(req, `Voided draft journal ${journal.jvNo}`, 'Finance & Ledger');
    return res.json({ success: true, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// Fee Invoices & Manual Receipts
router.get('/invoices', requireAuth, requirePermission('finance', 'canView'), async (req: AuthenticatedRequest, res) => {
  const all = await db.list('feeInvoices');
  const invoices =
    req.authUser?.role === 'Student'
      ? all.filter((i) => i.regNo === req.authUser?.studentRegNo || i.studentId === req.authUser?.sub)
      : all;
  return res.json({ success: true, invoices });
});

router.post('/invoices', requireAuth, requirePermission('finance', 'canEdit'), validateBody(invoiceSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const student = await db.findById('students', req.body.studentId);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const total = req.body.items.reduce((s: number, it: any) => s + Number(it.cost), 0);
    const count = await db.count('feeInvoices');
    const invoiceNo = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const invoice = await db.insert('feeInvoices', {
      id: `inv-${Date.now()}`,
      invoiceNo,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      semester: req.body.semester,
      amount: total,
      paidAmount: 0,
      balance: total,
      dueDate: req.body.dueDate || new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      status: 'Overdue',
      items: req.body.items,
    });

    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `INV-${invoiceNo}`,
      particulars: `Tuition & fee billing ${invoiceNo} for ${student.fullName} (${student.regNo})`,
      sourceModule: 'Fee Billing',
      sourceRecordId: invoice.id,
      postedBy: req.authUser!.name,
      drAccountCode: '1130',
      crAccountCode: '4100',
      amount: total,
    });

    await db.updateById('feeInvoices', invoice.id, { journalEntryId: journal.id });
    const nextTotalFees = (student.totalFees || 0) + total;
    await db.updateById('students', student.id, {
      totalFees: nextTotalFees,
      feeBalance: Math.max(0, nextTotalFees - (student.paidFees || 0)),
    });

    await recordAuditLog(req, `Generated invoice ${invoiceNo} KES ${total} for ${student.regNo}`, 'Finance & Billing');
    return res.status(201).json({ success: true, invoice, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/invoices/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const inv = await db.findById('feeInvoices', req.params.id);
  if (!inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
  if (Number(inv.paidAmount || 0) > 0) {
    return res.status(409).json({ success: false, message: 'Cannot delete an invoice with recorded payments.' });
  }
  if (inv.journalEntryId) {
    const j = await db.findById('journalEntries', inv.journalEntryId);
    if (j && j.status === 'posted') {
      await reverseJournalEntry(j.id, `Invoice ${inv.invoiceNo} deleted by Super Admin`, req.authUser!.name);
    }
  }
  const student = await db.findById('students', inv.studentId);
  if (student) {
    const nextTotal = Math.max(0, (student.totalFees || 0) - Number(inv.amount || 0));
    await db.updateById('students', student.id, {
      totalFees: nextTotal,
      feeBalance: Math.max(0, nextTotal - (student.paidFees || 0)),
    });
  }
  await db.deleteById('feeInvoices', inv.id);
  await recordAuditLog(req, `Deleted unpaid invoice ${inv.invoiceNo} (KES ${inv.amount})`, 'Finance & Billing');
  return res.json({ success: true, message: `Invoice ${inv.invoiceNo} deleted and receivable journal reversed.` });
});

router.post('/payments/manual', requireAuth, requirePermission('finance', 'canEdit'), validateBody(manualPaymentSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const { studentId, invoiceId, amount, paymentMethod, transactionRef, depositAccountGlCode } = req.body;
    const dup = await db.findOne('paymentTransactions', { transactionRef });
    if (dup) {
      return res.status(409).json({ success: false, message: `Duplicate transaction reference '${transactionRef}'` });
    }
    const student = await db.findById('students', studentId);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const receiptNo = `RCPT-${Date.now().toString().slice(-6)}`;
    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `PAY-${transactionRef}`,
      particulars: `${paymentMethod} fee receipt (${receiptNo}) from ${student.fullName} (${student.regNo})`,
      sourceModule: 'Fee Payments',
      postedBy: req.authUser!.name,
      drAccountCode: depositAccountGlCode,
      crAccountCode: '1130',
      amount,
    });

    const tx = await db.insert('paymentTransactions', {
      id: `tx-${Date.now()}`,
      receiptNo,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      invoiceId: invoiceId || '',
      amount,
      paymentMethod,
      transactionRef,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'Completed',
      journalEntryId: journal.id,
    });

    const nextPaid = (student.paidFees || 0) + amount;
    await db.updateById('students', student.id, {
      paidFees: nextPaid,
      feeBalance: Math.max(0, (student.totalFees || 0) - nextPaid),
    });

    if (invoiceId) {
      const inv = await db.findById('feeInvoices', invoiceId);
      if (inv) {
        const invPaid = Math.min(inv.amount, (inv.paidAmount || 0) + amount);
        const invBal = Math.max(0, inv.amount - invPaid);
        await db.updateById('feeInvoices', inv.id, {
          paidAmount: invPaid,
          balance: invBal,
          status: invBal === 0 ? 'Paid' : 'Partial',
        });
      }
    }

    await recordAuditLog(req, `Recorded ${paymentMethod} fee receipt ${receiptNo} KES ${amount}`, 'Finance & Billing');
    return res.status(201).json({ success: true, transaction: tx, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// Petty Cash Vouchers & Replenishments (linked to GL 1110)
router.get('/petty-cash', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const [vouchers, replenishments, bankAccounts] = await Promise.all([
    db.list('pettyCashVouchers'),
    db.list('pettyCashReplenishments'),
    db.list('bankAccounts'),
  ]);
  const pettyAccount = bankAccounts.find((b) => b.glCode === '1110' || b.type === 'PettyCash');
  return res.json({
    success: true,
    vouchers,
    replenishments,
    floatBalance: pettyAccount?.currentBalance ?? 0,
  });
});

router.post('/petty-cash/vouchers', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { payee, department, category, expenseGlCode, amount, particulars, receiptAttached } = req.body;
  if (!payee || !amount || Number(amount) <= 0) {
    return res.status(400).json({ success: false, message: 'Valid payee and positive amount required' });
  }
  const count = await db.count('pettyCashVouchers');
  const voucherNo = `PCV-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
  const voucher = await db.insert('pettyCashVouchers', {
    id: `pcv-${Date.now()}`,
    voucherNo,
    date: new Date().toISOString().slice(0, 10),
    payee,
    department: department || 'Administration',
    category: category || 'Office Expenses',
    expenseGlCode: expenseGlCode || '5300',
    amount: Number(amount),
    particulars: particulars || 'Petty cash disbursement',
    approvedBy: 'Pending Approval',
    status: 'Pending Approval',
    receiptAttached: Boolean(receiptAttached),
  });
  await recordAuditLog(req, `Created petty cash voucher ${voucherNo} KES ${amount}`, 'Petty Cash');
  return res.status(201).json({ success: true, voucher });
});

router.post('/petty-cash/vouchers/:id/approve', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const voucher = await db.findById('pettyCashVouchers', req.params.id);
    if (!voucher) return res.status(404).json({ success: false, message: 'Voucher not found' });
    if (voucher.status === 'Approved & Paid') {
      return res.status(400).json({ success: false, message: 'Voucher already approved and posted' });
    }
    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `PCV-${voucher.voucherNo}`,
      particulars: `Petty cash ${voucher.voucherNo} paid to ${voucher.payee}: ${voucher.particulars}`,
      sourceModule: 'Petty Cash',
      sourceRecordId: voucher.id,
      postedBy: req.authUser!.name,
      drAccountCode: voucher.expenseGlCode || '5300',
      crAccountCode: '1110',
      amount: voucher.amount,
    });
    const updated = await db.updateById('pettyCashVouchers', voucher.id, {
      status: 'Approved & Paid',
      approvedBy: req.authUser!.name,
      journalEntryId: journal.id,
    });
    await recordAuditLog(req, `Approved petty cash ${voucher.voucherNo} KES ${voucher.amount}`, 'Petty Cash');
    return res.json({ success: true, voucher: updated, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/petty-cash/replenish', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const { sourceAccount, sourceGlCode, amount } = req.body;
    const amt = Number(amount);
    if (!amt || amt <= 0) return res.status(400).json({ success: false, message: 'Positive amount required' });

    const count = await db.count('pettyCashReplenishments');
    const replenishNo = `PCR-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `PCR-${replenishNo}`,
      particulars: `Petty cash imprest replenishment (${replenishNo}) from ${sourceAccount || 'Bank'}`,
      sourceModule: 'Petty Cash',
      postedBy: req.authUser!.name,
      drAccountCode: '1110',
      crAccountCode: sourceGlCode || '1120',
      amount: amt,
    });
    const replenishment = await db.insert('pettyCashReplenishments', {
      id: `pcr-${Date.now()}`,
      replenishNo,
      date: new Date().toISOString().slice(0, 10),
      sourceAccount: sourceAccount || '1120 - Bank Account',
      sourceGlCode: sourceGlCode || '1120',
      amount: amt,
      approvedBy: req.authUser!.name,
      status: 'Completed',
      journalRef: journal.jvNo,
      journalEntryId: journal.id,
    });
    await recordAuditLog(req, `Replenished petty cash ${replenishNo} KES ${amt}`, 'Petty Cash');
    return res.status(201).json({ success: true, replenishment, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// Supplier Bills & KRA VAT/WHT
router.get('/supplier-bills', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const bills = await db.list('supplierBills');
  return res.json({ success: true, supplierBills: bills });
});

router.post('/supplier-bills', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  try {
    const { vendor, vendorPin, category, expenseGlCode, amount, vatAmount, whtAmount, dueDate } = req.body;
    const total = Number(amount);
    if (!vendor || !total || total <= 0) {
      return res.status(400).json({ success: false, message: 'Vendor and positive amount required' });
    }
    const vat = Number(vatAmount || 0);
    const wht = Number(whtAmount || 0);
    const netExpense = Math.max(0, total - vat);
    const count = await db.count('supplierBills');
    const billNo = `BILL-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const lines: any[] = [
      { accountCode: expenseGlCode || '5200', debit: netExpense || total, credit: 0 },
    ];
    if (vat > 0) lines.push({ accountCode: '2160', debit: vat, credit: 0 });
    lines.push({ accountCode: '2100', debit: 0, credit: total });

    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `AP-${billNo}`,
      particulars: `Supplier bill ${billNo} from ${vendor} (${category || 'Supplies'})`,
      sourceModule: 'Purchases & AP',
      postedBy: req.authUser!.name,
      lines,
    });

    const bill = await db.insert('supplierBills', {
      id: `bill-${Date.now()}`,
      billNo,
      vendor,
      vendorPin: vendorPin || '',
      category: category || 'Training Materials',
      expenseGlCode: expenseGlCode || '5200',
      subtotal: netExpense,
      vatAmount: vat,
      whtAmount: wht,
      amount: total,
      date: new Date().toISOString().slice(0, 10),
      dueDate: dueDate || new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      status: 'Pending Payment',
      journalEntryId: journal.id,
    });
    await recordAuditLog(req, `Recorded supplier bill ${billNo} (${vendor}) KES ${total}`, 'Purchases & AP');
    return res.status(201).json({ success: true, bill, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/supplier-bills/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const bill = await db.findById('supplierBills', req.params.id);
  if (!bill) return res.status(404).json({ success: false, message: 'Supplier bill not found' });
  if (bill.status === 'Paid') {
    return res.status(409).json({ success: false, message: 'Cannot delete a settled supplier bill; reverse its journal instead.' });
  }
  if (bill.journalEntryId) {
    const j = await db.findById('journalEntries', bill.journalEntryId);
    if (j && j.status === 'posted') {
      await reverseJournalEntry(j.id, `Supplier bill ${bill.billNo} deleted by Super Admin`, req.authUser!.name);
    }
  }
  await db.deleteById('supplierBills', bill.id);
  await recordAuditLog(req, `Deleted unpaid supplier bill ${bill.billNo}`, 'Purchases & AP');
  return res.json({ success: true, message: `Supplier bill ${bill.billNo} deleted.` });
});

router.post('/supplier-bills/:id/pay', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const bill = await db.findById('supplierBills', req.params.id);
    if (!bill) return res.status(404).json({ success: false, message: 'Supplier bill not found' });
    if (bill.status === 'Paid') return res.status(400).json({ success: false, message: 'Bill already paid' });

    const paymentRef = req.body.paymentRef || `PAY-${bill.billNo}-${Date.now().toString().slice(-4)}`;
    const sourceGlCode = req.body.sourceGlCode || '1120';
    const wht = Number(bill.whtAmount || 0);
    const cashPaid = Math.max(0, bill.amount - wht);

    const lines: any[] = [{ accountCode: '2100', debit: bill.amount, credit: 0 }];
    if (cashPaid > 0) lines.push({ accountCode: sourceGlCode, debit: 0, credit: cashPaid });
    if (wht > 0) lines.push({ accountCode: '2160', debit: 0, credit: wht });

    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `PAYBILL-${bill.billNo}`,
      particulars: `Settlement of ${bill.billNo} to ${bill.vendor} (Ref: ${paymentRef})`,
      sourceModule: 'Purchases & AP',
      sourceRecordId: bill.id,
      postedBy: req.authUser!.name,
      lines,
    });

    const updated = await db.updateById('supplierBills', bill.id, {
      status: 'Paid',
      paymentRef,
      paymentJournalId: journal.id,
    });
    await recordAuditLog(req, `Settled supplier bill ${bill.billNo} KES ${bill.amount}`, 'Purchases & AP');
    return res.json({ success: true, bill: updated, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// Fixed Assets & Depreciation Posting
router.get('/assets', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const assets = await db.list('fixedAssets');
  return res.json({ success: true, assets });
});

router.post('/assets', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  try {
    const a = req.body;
    if (!a.name || !a.initialCost) {
      return res.status(400).json({ success: false, message: 'Asset name and initialCost are required' });
    }
    const id = a.id || `ast-${Date.now()}`;
    const assetTag = a.assetTag || `VATC-AST-${Date.now().toString().slice(-5)}`;
    const asset = await db.upsert('fixedAssets', { id }, {
      id,
      assetTag,
      name: a.name,
      category: a.category || 'Processing Machinery',
      department: a.department || 'Operations',
      purchaseDate: a.purchaseDate || new Date().toISOString().slice(0, 10),
      initialCost: Number(a.initialCost),
      salvageValue: Number(a.salvageValue || 0),
      usefulLifeYears: Number(a.usefulLifeYears || 5),
      depreciationMethod: a.depreciationMethod || 'Straight-Line',
      accumulatedDepreciationPosted: Number(a.accumulatedDepreciationPosted || 0),
      notes: a.notes || '',
    });

    if (!a.id && a.recordAcquisitionInLedger !== false) {
      await postJournalEntry({
        date: asset.purchaseDate,
        reference: `AST-${asset.assetTag}`,
        particulars: `Capitalization of fixed asset ${asset.assetTag}: ${asset.name}`,
        sourceModule: 'Fixed Assets',
        sourceRecordId: asset.id,
        postedBy: req.authUser!.name,
        drAccountCode: '1170',
        crAccountCode: a.fundingGlCode || '1120',
        amount: asset.initialCost,
      });
    }
    await recordAuditLog(req, `Saved fixed asset ${asset.assetTag} (${asset.name})`, 'Fixed Assets');
    return res.status(201).json({ success: true, asset });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/assets/:id', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('fixedAssets', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Asset not found' });
  const a = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof a.name === 'string' && a.name.trim()) updates.name = a.name.trim();
  if (typeof a.category === 'string') updates.category = a.category;
  if (typeof a.department === 'string') updates.department = a.department;
  if (a.salvageValue !== undefined) updates.salvageValue = Number(a.salvageValue);
  if (a.usefulLifeYears !== undefined) updates.usefulLifeYears = Number(a.usefulLifeYears);
  if (typeof a.depreciationMethod === 'string') updates.depreciationMethod = a.depreciationMethod;
  if (typeof a.notes === 'string') updates.notes = a.notes;
  const updated = await db.updateById('fixedAssets', existing.id, updates);
  await recordAuditLog(req, `Updated fixed asset ${existing.assetTag}`, 'Fixed Assets');
  return res.json({ success: true, asset: updated });
});

router.delete('/assets/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('fixedAssets', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Asset not found' });
  await db.deleteById('fixedAssets', existing.id);
  await recordAuditLog(req, `Deleted fixed asset ${existing.assetTag} (${existing.name})`, 'Fixed Assets');
  return res.json({ success: true, message: `Fixed asset ${existing.name} removed.` });
});

router.post('/assets/:id/post-depreciation', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const asset = await db.findById('fixedAssets', req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Positive depreciation amount required' });
    }
    const period = req.body.period || new Date().toISOString().slice(0, 7);
    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `DEP-${asset.assetTag}-${period}-${Date.now().toString().slice(-4)}`,
      particulars: `Depreciation charge (${period}) for ${asset.assetTag} - ${asset.name}`,
      sourceModule: 'Asset Depreciation',
      sourceRecordId: asset.id,
      postedBy: req.authUser!.name,
      drAccountCode: '5600',
      crAccountCode: '1180',
      amount,
    });
    const updated = await db.updateById('fixedAssets', asset.id, {
      accumulatedDepreciationPosted: (asset.accumulatedDepreciationPosted || 0) + amount,
    });
    await recordAuditLog(req, `Posted depreciation KES ${amount} for ${asset.assetTag}`, 'Fixed Assets');
    return res.json({ success: true, asset: updated, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// Budgets
router.get('/budgets', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const overview = await computeFinancialStatements();
  return res.json({ success: true, budgets: overview.budgets });
});

router.post('/budgets', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { fiscalYear, department, accountCode, accountName, allocatedAmount, notes } = req.body;
  if (!department || !accountCode || !allocatedAmount) {
    return res.status(400).json({ success: false, message: 'department, accountCode, and allocatedAmount required' });
  }
  const budget = await db.insert('budgetAllocations', {
    id: `bdg-${Date.now()}`,
    fiscalYear: fiscalYear || String(new Date().getFullYear()),
    department,
    accountCode,
    accountName: accountName || accountCode,
    allocatedAmount: Number(allocatedAmount),
    notes: notes || '',
  });
  await recordAuditLog(req, `Allocated budget KES ${allocatedAmount} for ${department}`, 'Budgets');
  return res.status(201).json({ success: true, budget });
});

router.put('/budgets/:id', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('budgetAllocations', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Budget allocation not found' });
  const b = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof b.department === 'string') updates.department = b.department;
  if (b.allocatedAmount !== undefined) updates.allocatedAmount = Number(b.allocatedAmount);
  if (typeof b.notes === 'string') updates.notes = b.notes;
  const updated = await db.updateById('budgetAllocations', existing.id, updates);
  await recordAuditLog(req, `Updated budget allocation ${existing.id}`, 'Budgets');
  return res.json({ success: true, budget: updated });
});

router.delete('/budgets/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('budgetAllocations', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Budget allocation not found' });
  await db.deleteById('budgetAllocations', existing.id);
  await recordAuditLog(req, `Deleted budget allocation ${existing.department} (${existing.accountCode})`, 'Budgets');
  return res.json({ success: true, message: 'Budget allocation deleted.' });
});

// Bank & M-Pesa Reconciliations
router.get('/reconciliations', requireAuth, requirePermission('finance', 'canView'), async (_req, res) => {
  const reconciliations = await db.list('bankReconciliations');
  return res.json({ success: true, reconciliations });
});

router.post('/reconciliations', requireAuth, requirePermission('finance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { bankAccountId, statementDate, reference, description, amount, direction } = req.body;
  if (!bankAccountId || !reference || !amount) {
    return res.status(400).json({ success: false, message: 'bankAccountId, reference, and amount required' });
  }
  const journals = await db.list('journalEntries', { status: 'posted' });
  const autoMatch = journals.find(
    (j) =>
      j.reference === reference ||
      (Math.abs(j.amount - Number(amount)) < 0.01 && j.particulars?.includes(reference))
  );
  const rec = await db.insert('bankReconciliations', {
    id: `rec-${Date.now()}`,
    bankAccountId,
    statementDate: statementDate || new Date().toISOString().slice(0, 10),
    reference,
    description: description || reference,
    amount: Number(amount),
    direction: direction || 'Inflow',
    matchedJournalId: autoMatch?.id,
    status: autoMatch ? 'Matched' : 'Unreconciled',
    reconciledBy: autoMatch ? req.authUser!.name : undefined,
  });
  return res.status(201).json({ success: true, reconciliation: rec });
});

router.patch('/reconciliations/:id/match', requireAuth, requirePermission('finance', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  const rec = await db.updateById('bankReconciliations', req.params.id, {
    matchedJournalId: req.body.journalId || 'MANUAL',
    status: 'Matched',
    reconciledBy: req.authUser!.name,
  });
  if (!rec) return res.status(404).json({ success: false, message: 'Reconciliation line not found' });
  return res.json({ success: true, reconciliation: rec });
});

router.delete('/reconciliations/:id', requireAuth, requirePermission('finance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('bankReconciliations', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Reconciliation line not found' });
  await db.deleteById('bankReconciliations', existing.id);
  await recordAuditLog(req, `Deleted bank reconciliation line ${existing.reference}`, 'Bank Reconciliation');
  return res.json({ success: true, message: 'Reconciliation line deleted.' });
});

export default router;
