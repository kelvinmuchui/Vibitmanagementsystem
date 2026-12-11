import { db } from './persistenceAdapter';
import { addCents, fromCents, toCents } from '../utils/money';

export interface JournalLineInput {
  accountCode: string;
  accountName?: string;
  debit: number;
  credit: number;
}

export interface CreateJournalInput {
  date?: string;
  reference?: string;
  particulars: string;
  sourceModule?: string;
  sourceRecordId?: string;
  postedBy: string;
  status?: 'draft' | 'posted';
  lines?: JournalLineInput[];
  drAccountCode?: string;
  crAccountCode?: string;
  amount?: number;
}

function extractAccountCode(codeOrLabel: string): string {
  const trimmed = String(codeOrLabel || '').trim();
  const match = trimmed.match(/^(\d{4})/);
  return match ? match[1] : trimmed;
}

async function resolveCoAAccount(codeOrLabel: string) {
  const code = extractAccountCode(codeOrLabel);
  const coa = await db.findOne('chartOfAccounts', { code });
  if (!coa) {
    throw new Error(`Chart of Accounts code '${code}' not found`);
  }
  return coa;
}

export async function postJournalEntry(input: CreateJournalInput) {
  const date = input.date || new Date().toISOString().slice(0, 10);
  const period = date.slice(0, 7);
  const status = input.status === 'draft' ? 'draft' : 'posted';

  let rawLines: JournalLineInput[] = [];
  if (input.lines && input.lines.length > 0) {
    rawLines = input.lines;
  } else if (input.drAccountCode && input.crAccountCode && input.amount && input.amount > 0) {
    rawLines = [
      { accountCode: input.drAccountCode, debit: input.amount, credit: 0 },
      { accountCode: input.crAccountCode, debit: 0, credit: input.amount },
    ];
  } else {
    throw new Error('Journal entry requires either balanced lines or drAccountCode, crAccountCode, and positive amount');
  }

  const resolvedLines: Array<{
    accountCode: string;
    accountName: string;
    debitCents: number;
    creditCents: number;
  }> = [];

  let totalDebitCents = 0;
  let totalCreditCents = 0;

  for (const line of rawLines) {
    const debitCents = toCents(line.debit || 0);
    const creditCents = toCents(line.credit || 0);
    if (debitCents < 0 || creditCents < 0) {
      throw new Error('Journal line debit and credit amounts cannot be negative');
    }
    if (debitCents === 0 && creditCents === 0) {
      throw new Error('Journal line must have a non-zero debit or credit');
    }
    if (debitCents > 0 && creditCents > 0) {
      throw new Error('A single journal line cannot carry both debit and credit values');
    }
    const coa = await resolveCoAAccount(line.accountCode);
    resolvedLines.push({
      accountCode: coa.code,
      accountName: line.accountName || coa.name,
      debitCents,
      creditCents,
    });
    totalDebitCents = addCents(totalDebitCents, debitCents);
    totalCreditCents = addCents(totalCreditCents, creditCents);
  }

  if (totalDebitCents <= 0) {
    throw new Error('Journal entry total must be greater than zero');
  }

  if (totalDebitCents !== totalCreditCents) {
    throw new Error(
      `Double-entry imbalance: Debits (${fromCents(totalDebitCents)}) do not equal Credits (${fromCents(totalCreditCents)})`
    );
  }

  const reference =
    (input.reference && input.reference.trim()) ||
    `REF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const existingRef = await db.findOne('journalEntries', { reference });
  if (existingRef) {
    throw new Error(`Duplicate journal transaction reference '${reference}'`);
  }

  const count = await db.count('journalEntries');
  const jvNo = `JV-${date.slice(0, 4)}-${String(count + 1).padStart(4, '0')}`;

  const primaryDr = resolvedLines.find((l) => l.debitCents > 0) || resolvedLines[0];
  const primaryCr = resolvedLines.find((l) => l.creditCents > 0) || resolvedLines[resolvedLines.length - 1];

  const entry = await db.insert('journalEntries', {
    id: `jv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    jvNo,
    reference,
    date,
    period,
    particulars: input.particulars.trim(),
    sourceModule: input.sourceModule || 'General Ledger',
    sourceRecordId: input.sourceRecordId,
    lines: resolvedLines,
    drAccount: `${primaryDr.accountCode} - ${primaryDr.accountName}`,
    crAccount: `${primaryCr.accountCode} - ${primaryCr.accountName}`,
    amount: fromCents(totalDebitCents),
    amountCents: totalDebitCents,
    status,
    postedBy: input.postedBy,
  });

  if (status === 'posted') {
    await db.recalculateLedgerBalances();
  }

  return entry;
}

export async function postDraftJournalEntry(entryId: string, actorName: string) {
  const entry = await db.findById('journalEntries', entryId);
  if (!entry) throw new Error('Journal entry not found');
  if (entry.status !== 'draft') {
    throw new Error(`Only draft entries can be posted (current status: ${entry.status})`);
  }

  const updated = await db.updateById('journalEntries', entryId, {
    status: 'posted',
    postedBy: actorName,
  });
  await db.recalculateLedgerBalances();
  return updated;
}

export async function reverseJournalEntry(entryId: string, reason: string, actorName: string) {
  const original = await db.findById('journalEntries', entryId);
  if (!original) throw new Error('Journal entry not found');
  if (original.status !== 'posted') {
    throw new Error(`Only posted entries can be reversed (current status: ${original.status})`);
  }
  if (original.reversalEntryId) {
    throw new Error('This journal entry has already been reversed');
  }

  const reversedLines = (original.lines || []).map((l: any) => ({
    accountCode: l.accountCode,
    accountName: l.accountName,
    debit: fromCents(l.creditCents),
    credit: fromCents(l.debitCents),
  }));

  const reversal = await postJournalEntry({
    date: new Date().toISOString().slice(0, 10),
    reference: `REV-${original.reference}`,
    particulars: `REVERSAL of ${original.jvNo}: ${reason}`,
    sourceModule: original.sourceModule,
    sourceRecordId: original.id,
    postedBy: actorName,
    status: 'posted',
    lines: reversedLines,
  });

  await db.updateById('journalEntries', reversal.id, { reversedFromId: original.id });
  const updatedOriginal = await db.updateById('journalEntries', original.id, {
    status: 'reversed',
    reversalEntryId: reversal.id,
    reversalReason: reason,
  });

  await db.recalculateLedgerBalances();
  return { original: updatedOriginal, reversal };
}

export async function voidDraftJournalEntry(entryId: string, reason: string, actorName: string) {
  const entry = await db.findById('journalEntries', entryId);
  if (!entry) throw new Error('Journal entry not found');
  if (entry.status !== 'draft') {
    throw new Error('Posted financial transactions cannot be deleted or voided; create a reversal entry instead.');
  }
  return db.updateById('journalEntries', entryId, {
    status: 'voided',
    reversalReason: `${reason} (Voided by ${actorName})`,
  });
}

export async function computeFinancialStatements(options?: {
  asOfDate?: string;
  fiscalYear?: string;
}) {
  const asOfDate = options?.asOfDate || new Date().toISOString().slice(0, 10);
  const fiscalYear = options?.fiscalYear || asOfDate.slice(0, 4);

  const [
    coaList,
    allJournals,
    bankAccounts,
    feeInvoices,
    paymentTransactions,
    supplierBills,
    pettyVouchers,
    pettyReplenishments,
    fixedAssets,
    inventoryItems,
    nurseryBatches,
    budgetAllocations,
    payrollRecords,
    reconciliations,
  ] = await Promise.all([
    db.list('chartOfAccounts'),
    db.list('journalEntries'),
    db.list('bankAccounts'),
    db.list('feeInvoices'),
    db.list('paymentTransactions'),
    db.list('supplierBills'),
    db.list('pettyCashVouchers'),
    db.list('pettyCashReplenishments'),
    db.list('fixedAssets'),
    db.list('inventoryItems'),
    db.list('nurseryBatches'),
    db.list('budgetAllocations'),
    db.list('payrollRecords'),
    db.list('bankReconciliations'),
  ]);

  const postedInPeriod = allJournals.filter(
    (j) => j.status === 'posted' && (!j.date || j.date <= asOfDate)
  );

  // Aggregate per-account cents strictly from posted journal lines up to asOfDate
  const accountAgg = new Map<string, { debitsCents: number; creditsCents: number }>();
  for (const acc of coaList) {
    accountAgg.set(acc.code, { debitsCents: 0, creditsCents: 0 });
  }
  for (const je of postedInPeriod) {
    for (const line of je.lines || []) {
      const cur = accountAgg.get(line.accountCode) || { debitsCents: 0, creditsCents: 0 };
      cur.debitsCents += Math.round(line.debitCents || 0);
      cur.creditsCents += Math.round(line.creditCents || 0);
      accountAgg.set(line.accountCode, cur);
    }
  }

  const trialBalanceRows = coaList
    .map((acc) => {
      const agg = accountAgg.get(acc.code) || { debitsCents: 0, creditsCents: 0 };
      const netCents =
        acc.normalBalance === 'Debit'
          ? agg.debitsCents - agg.creditsCents
          : agg.creditsCents - agg.debitsCents;
      return {
        code: acc.code,
        name: acc.name,
        class: acc.class,
        normalBalance: acc.normalBalance,
        debits: fromCents(agg.debitsCents),
        credits: fromCents(agg.creditsCents),
        balance: fromCents(netCents),
        debitsCents: agg.debitsCents,
        creditsCents: agg.creditsCents,
        balanceCents: netCents,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  const tbTotalDebitsCents = trialBalanceRows.reduce((s, r) => s + r.debitsCents, 0);
  const tbTotalCreditsCents = trialBalanceRows.reduce((s, r) => s + r.creditsCents, 0);

  // Profit & Loss (Revenue - Expenses for the selected fiscalYear up to asOfDate)
  const fyJournals = postedInPeriod.filter((j) => (j.date || '').startsWith(fiscalYear));
  const fyAgg = new Map<string, { debitsCents: number; creditsCents: number }>();
  for (const je of fyJournals) {
    for (const line of je.lines || []) {
      const cur = fyAgg.get(line.accountCode) || { debitsCents: 0, creditsCents: 0 };
      cur.debitsCents += Math.round(line.debitCents || 0);
      cur.creditsCents += Math.round(line.creditCents || 0);
      fyAgg.set(line.accountCode, cur);
    }
  }

  const revenueLines = coaList
    .filter((a) => a.class === 'Revenue')
    .map((a) => {
      const agg = fyAgg.get(a.code) || { debitsCents: 0, creditsCents: 0 };
      const amtCents = agg.creditsCents - agg.debitsCents;
      return { code: a.code, name: a.name, amountCents: amtCents, amount: fromCents(amtCents) };
    })
    .filter((r) => r.amountCents !== 0);

  const expenseLines = coaList
    .filter((a) => a.class === 'Expense')
    .map((a) => {
      const agg = fyAgg.get(a.code) || { debitsCents: 0, creditsCents: 0 };
      const amtCents = agg.debitsCents - agg.creditsCents;
      return { code: a.code, name: a.name, amountCents: amtCents, amount: fromCents(amtCents) };
    })
    .filter((r) => r.amountCents !== 0);

  const totalRevenueCents = revenueLines.reduce((s, r) => s + r.amountCents, 0);
  const totalExpensesCents = expenseLines.reduce((s, r) => s + r.amountCents, 0);
  const netSurplusCents = totalRevenueCents - totalExpensesCents;

  // Balance Sheet (Cumulative up to asOfDate)
  // Note: Current Year Surplus in P&L (cumulative Revenue - Expenses) flows into Equity
  const allRevenueCents = trialBalanceRows
    .filter((r) => r.class === 'Revenue')
    .reduce((s, r) => s + r.balanceCents, 0);
  const allExpensesCents = trialBalanceRows
    .filter((r) => r.class === 'Expense')
    .reduce((s, r) => s + r.balanceCents, 0);
  const cumulativeSurplusCents = allRevenueCents - allExpensesCents;

  const nonCurrentAssetCodes = new Set(['1170', '1180', '1510', '1520', '1530']);
  const nonCurrentAssets = trialBalanceRows
    .filter((r) => r.class === 'Asset' && nonCurrentAssetCodes.has(r.code))
    .map((r) => ({
      code: r.code,
      name: r.name,
      // 1180 Accumulated Depreciation is contra-asset (normalBalance Credit)
      amountCents: r.normalBalance === 'Credit' ? -r.balanceCents : r.balanceCents,
      amount: fromCents(r.normalBalance === 'Credit' ? -r.balanceCents : r.balanceCents),
    }));

  const currentAssets = trialBalanceRows
    .filter((r) => r.class === 'Asset' && !nonCurrentAssetCodes.has(r.code))
    .map((r) => ({
      code: r.code,
      name: r.name,
      amountCents: r.balanceCents,
      amount: r.balance,
    }));

  const currentLiabilities = trialBalanceRows
    .filter((r) => r.class === 'Liability' && !['2030', '2500'].includes(r.code))
    .map((r) => ({
      code: r.code,
      name: r.name,
      amountCents: r.balanceCents,
      amount: r.balance,
    }));

  const nonCurrentLiabilities = trialBalanceRows
    .filter((r) => r.class === 'Liability' && ['2030', '2500'].includes(r.code))
    .map((r) => ({
      code: r.code,
      name: r.name,
      amountCents: r.balanceCents,
      amount: r.balance,
    }));

  const equityBaseRows = trialBalanceRows
    .filter((r) => r.class === 'Equity' && r.code !== '3110')
    .map((r) => ({
      code: r.code,
      name: r.name,
      amountCents: r.balanceCents,
      amount: r.balance,
    }));

  const equityRows = [
    ...equityBaseRows,
    {
      code: '3110',
      name: 'Current Accumulated Surplus / (Deficit)',
      amountCents: cumulativeSurplusCents,
      amount: fromCents(cumulativeSurplusCents),
    },
  ];

  const totalNonCurrentAssetsCents = nonCurrentAssets.reduce((s, r) => s + r.amountCents, 0);
  const totalCurrentAssetsCents = currentAssets.reduce((s, r) => s + r.amountCents, 0);
  const totalAssetsCents = totalNonCurrentAssetsCents + totalCurrentAssetsCents;

  const totalCurrentLiabilitiesCents = currentLiabilities.reduce((s, r) => s + r.amountCents, 0);
  const totalNonCurrentLiabilitiesCents = nonCurrentLiabilities.reduce((s, r) => s + r.amountCents, 0);
  const totalLiabilitiesCents = totalCurrentLiabilitiesCents + totalNonCurrentLiabilitiesCents;

  const totalEquityCents = equityRows.reduce((s, r) => s + r.amountCents, 0);
  const totalLiabilitiesAndEquityCents = totalLiabilitiesCents + totalEquityCents;

  // Cash Flow Statement derived directly from Cash/Bank/M-Pesa/PettyCash account movements
  const cashCodes = new Set(['1100', '1110', '1120', '1010', '1020', '1030']);
  let operatingCashInCents = 0;
  let operatingCashOutCents = 0;
  let investingCashCents = 0;
  let financingCashCents = 0;

  for (const je of fyJournals) {
    const lines = je.lines || [];
    const cashNetCents = lines
      .filter((l: any) => cashCodes.has(l.accountCode))
      .reduce((s: number, l: any) => s + (l.debitCents || 0) - (l.creditCents || 0), 0);
    if (cashNetCents === 0) continue;

    const counterpartCodes = lines
      .filter((l: any) => !cashCodes.has(l.accountCode))
      .map((l: any) => l.accountCode);

    const isInvesting = counterpartCodes.some((c: string) => ['1170', '1510', '1520', '1530'].includes(c));
    const isFinancing = counterpartCodes.some((c: string) => ['3100', '3120', '2030', '2500'].includes(c));

    if (isInvesting) {
      investingCashCents += cashNetCents;
    } else if (isFinancing) {
      financingCashCents += cashNetCents;
    } else if (cashNetCents > 0) {
      operatingCashInCents += cashNetCents;
    } else {
      operatingCashOutCents += Math.abs(cashNetCents);
    }
  }

  const netOperatingCashCents = operatingCashInCents - operatingCashOutCents;
  const netCashIncreaseCents = netOperatingCashCents + investingCashCents + financingCashCents;
  const endingCashBalanceCents = trialBalanceRows
    .filter((r) => cashCodes.has(r.code))
    .reduce((s, r) => s + r.balanceCents, 0);
  const openingCashBalanceCents = endingCashBalanceCents - netCashIncreaseCents;

  // Monthly Trend Aggregation for Analytics Dashboard
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = monthLabels.map((label, idx) => {
    const monthPrefix = `${fiscalYear}-${String(idx + 1).padStart(2, '0')}`;
    let revCents = 0;
    let expCents = 0;
    for (const je of fyJournals) {
      if (!(je.date || '').startsWith(monthPrefix)) continue;
      for (const l of je.lines || []) {
        const acc = coaList.find((c) => c.code === l.accountCode);
        if (!acc) continue;
        if (acc.class === 'Revenue') revCents += (l.creditCents || 0) - (l.debitCents || 0);
        if (acc.class === 'Expense') expCents += (l.debitCents || 0) - (l.creditCents || 0);
      }
    }
    const rev = fromCents(revCents);
    const exp = fromCents(expCents);
    const net = fromCents(revCents - expCents);
    return {
      month: label,
      revenue: rev,
      expenses: exp,
      netProfit: net,
      margin: rev > 0 ? `${(((rev - exp) / rev) * 100).toFixed(1)}%` : '0%',
    };
  });

  // Inventory & Biological Assets Valuation
  const storeStockValuation = inventoryItems.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    quantityLabel: `${item.quantity} ${item.unit}`,
    unitCost: item.unitCost,
    totalValue: item.quantity * item.unitCost,
  }));
  const nurseryValuation = nurseryBatches.map((b) => ({
    id: b.id,
    name: `${b.variety} Coffee Seedlings (${b.batchCode})`,
    category: 'Biological Nursery Asset',
    quantityLabel: `${b.pottedCount || b.seedCount} Seedlings`,
    unitCost: b.unitValuation || 120,
    totalValue: (b.pottedCount || b.seedCount) * (b.unitValuation || 120),
  }));
  const inventoryValuationItems = [...storeStockValuation, ...nurseryValuation];
  const totalInventoryValue = inventoryValuationItems.reduce((s, i) => s + i.totalValue, 0);

  // Budget vs Actual Variance
  const budgetComparison = budgetAllocations.map((b) => {
    const agg = fyAgg.get(b.accountCode) || { debitsCents: 0, creditsCents: 0 };
    const actualAmount = fromCents(agg.debitsCents - agg.creditsCents);
    const variance = b.allocatedAmount - actualAmount;
    const utilizationPct = b.allocatedAmount > 0 ? Math.round((actualAmount / b.allocatedAmount) * 100) : 0;
    return {
      ...b,
      actualAmount,
      variance,
      utilizationPct,
    };
  });

  // KRA Tax & Statutory Compliance Summary
  const vatPayableAcc = trialBalanceRows.find((r) => r.code === '2160');
  const payeAcc = trialBalanceRows.find((r) => r.code === '2120');
  const shifAcc = trialBalanceRows.find((r) => r.code === '2130');
  const nssfAcc = trialBalanceRows.find((r) => r.code === '2140');
  const housingAcc = trialBalanceRows.find((r) => r.code === '2150');

  const supplierVatTotal = supplierBills.reduce((s, b) => s + (b.vatAmount || 0), 0);
  const supplierWhtTotal = supplierBills.reduce((s, b) => s + (b.whtAmount || 0), 0);
  const payrollPayeTotal = payrollRecords.reduce((s, p) => s + (p.paye || 0), 0);

  // Financial Ratios
  const totalCurrentAssets = fromCents(totalCurrentAssetsCents);
  const totalCurrentLiabilities = fromCents(totalCurrentLiabilitiesCents);
  const totalLiabilities = fromCents(totalLiabilitiesCents);
  const totalEquity = fromCents(totalEquityCents);
  const totalRevenue = fromCents(totalRevenueCents);
  const netSurplus = fromCents(netSurplusCents);

  const liquidCashCents = trialBalanceRows
    .filter((r) => cashCodes.has(r.code) || r.code === '1130')
    .reduce((s, r) => s + r.balanceCents, 0);

  return {
    asOfDate,
    fiscalYear,
    bankAccounts,
    chartOfAccounts: trialBalanceRows,
    journalEntries: allJournals.sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    trialBalance: {
      rows: trialBalanceRows,
      totalDebits: fromCents(tbTotalDebitsCents),
      totalCredits: fromCents(tbTotalCreditsCents),
      isBalanced: tbTotalDebitsCents === tbTotalCreditsCents,
    },
    incomeStatement: {
      revenueLines,
      expenseLines,
      totalRevenue,
      totalExpenses: fromCents(totalExpensesCents),
      netSurplus,
      marginPercent: totalRevenue > 0 ? Number(((netSurplus / totalRevenue) * 100).toFixed(1)) : 0,
    },
    balanceSheet: {
      nonCurrentAssets,
      currentAssets,
      totalNonCurrentAssets: fromCents(totalNonCurrentAssetsCents),
      totalCurrentAssets,
      totalAssets: fromCents(totalAssetsCents),
      currentLiabilities,
      nonCurrentLiabilities,
      totalCurrentLiabilities,
      totalNonCurrentLiabilities: fromCents(totalNonCurrentLiabilitiesCents),
      totalLiabilities,
      equityRows,
      totalEquity,
      totalLiabilitiesAndEquity: fromCents(totalLiabilitiesAndEquityCents),
      isBalanced: Math.abs(totalAssetsCents - totalLiabilitiesAndEquityCents) <= 1,
      discrepancy: fromCents(totalAssetsCents - totalLiabilitiesAndEquityCents),
    },
    cashFlow: {
      operatingInflows: fromCents(operatingCashInCents),
      operatingOutflows: fromCents(operatingCashOutCents),
      netOperatingCash: fromCents(netOperatingCashCents),
      netInvestingCash: fromCents(investingCashCents),
      netFinancingCash: fromCents(financingCashCents),
      netIncreaseInCash: fromCents(netCashIncreaseCents),
      openingCashBalance: fromCents(openingCashBalanceCents),
      endingCashBalance: fromCents(endingCashBalanceCents),
    },
    monthlyData,
    ratios: {
      currentRatio: totalCurrentLiabilities > 0 ? Number((totalCurrentAssets / totalCurrentLiabilities).toFixed(2)) : 0,
      quickRatio: totalCurrentLiabilities > 0 ? Number((fromCents(liquidCashCents) / totalCurrentLiabilities).toFixed(2)) : 0,
      debtToEquityRatio: totalEquity > 0 ? Number((totalLiabilities / totalEquity).toFixed(2)) : 0,
      workingCapital: fromCents(totalCurrentAssetsCents - totalCurrentLiabilitiesCents),
      netSurplusMargin: totalRevenue > 0 ? Number(((netSurplus / totalRevenue) * 100).toFixed(1)) : 0,
    },
    pettyCash: {
      vouchers: pettyVouchers,
      replenishments: pettyReplenishments,
      floatBalance:
        bankAccounts.find((b) => b.glCode === '1110' || b.type === 'PettyCash')?.currentBalance ?? 0,
    },
    supplierBills,
    fixedAssets,
    inventoryValuation: {
      items: inventoryValuationItems,
      totalValue: totalInventoryValue,
    },
    budgets: budgetComparison,
    taxCompliance: {
      vatPayable: vatPayableAcc?.balance || 0,
      supplierInputVat: supplierVatTotal,
      withholdingTaxPayable: supplierWhtTotal,
      payePayable: Math.max(payeAcc?.balance || 0, payrollPayeTotal),
      shifPayable: shifAcc?.balance || 0,
      nssfPayable: nssfAcc?.balance || 0,
      housingLevyPayable: housingAcc?.balance || 0,
    },
    reconciliations,
    receivablesSummary: {
      totalBilled: feeInvoices.reduce((s, i) => s + (i.amount || 0), 0),
      totalCollected: paymentTransactions
        .filter((t) => t.status === 'Completed')
        .reduce((s, t) => s + (t.amount || 0), 0),
      outstandingReceivables: feeInvoices.reduce((s, i) => s + (i.balance || 0), 0),
    },
  };
}
