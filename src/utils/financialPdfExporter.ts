import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { FinanceOverviewPayload } from '../context/AppContext';

export interface FinancialExportOptions {
  year: string;
  institutionName?: string;
  kraPin?: string;
  tvetaRegNo?: string;
  auditorName?: string;
  auditorTitle?: string;
  auditOpinion?: string;
  customNotes?: string;
  preparedBy?: string;
  approvedBy?: string;
  overview?: FinanceOverviewPayload | null;
}

const DEFAULT_OPTIONS: Required<Omit<FinancialExportOptions, 'overview'>> = {
  year: '2026',
  institutionName: 'Vibit Agricultural Training College (VATC)',
  kraPin: 'P051928301Z',
  tvetaRegNo: 'TVETA/PUBLIC/2026/0891',
  auditorName: 'PKF Kenya Certified Public Accountants (K)',
  auditorTitle: 'Lead Financial Auditor',
  auditOpinion: 'Unqualified Clean Audit Opinion',
  customNotes:
    'Financial statements compiled dynamically from double-entry VATC General Ledger postings in accordance with IFRS and TVETA guidelines.',
  preparedBy: 'Chief Financial Bursar',
  approvedBy: 'Principal & Board Audit Chair',
};

const fmt = (val: number | undefined | null) =>
  Math.round(Number(val || 0)).toLocaleString('en-KE');

function drawHeader(doc: jsPDF, title: string, year: string, options: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };

  doc.setFillColor(46, 125, 50);
  doc.rect(0, 0, 210, 18, 'F');

  doc.setFillColor(74, 44, 17);
  doc.rect(0, 18, 210, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(opt.institutionName.toUpperCase(), 14, 11);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`TVETA REG: ${opt.tvetaRegNo}  |  KRA PIN: ${opt.kraPin}`, 14, 16);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(title.toUpperCase(), 14, 29);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(74, 44, 17);
  doc.text(`FOR THE FINANCIAL YEAR ${year} (AS OF ${options.overview?.asOfDate || new Date().toISOString().slice(0, 10)})`, 14, 34);

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const nowStr = new Date().toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' });
  doc.text('Reporting Currency: KES (Kenya Shillings)', 196, 28, { align: 'right' });
  doc.text(`Date Exported: ${nowStr}`, 196, 33, { align: 'right' });
  doc.text(`Audit Status: ${opt.auditOpinion}`, 196, 38, { align: 'right' });

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 41, 196, 41);
}

function drawFooterAndAuditSignoff(
  doc: jsPDF,
  pageNum: number,
  totalPages: number,
  options: FinancialExportOptions,
  startY: number
) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  let currentY = Math.max(startY, 215);

  if (currentY > 240) {
    doc.addPage();
    currentY = 30;
  }

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, currentY, 182, 38, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('AUDITING & MANAGEMENT REPRESENTATION SIGN-OFF', 18, currentY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const splitNotes = doc.splitTextToSize(`Notes: ${opt.customNotes}`, 174);
  doc.text(splitNotes, 18, currentY + 11);

  const sigY = currentY + 22;

  doc.setDrawColor(148, 163, 184);
  doc.line(18, sigY + 8, 68, sigY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('PREPARED BY', 18, sigY + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(opt.preparedBy, 18, sigY + 14);

  doc.line(80, sigY + 8, 130, sigY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('AUDITED & VERIFIED BY', 80, sigY + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(opt.auditorName, 80, sigY + 14);

  doc.line(142, sigY + 8, 192, sigY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('APPROVED BY BOARD', 142, sigY + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(opt.approvedBy, 142, sigY + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Vibit Agricultural Training College (VATC) • Financial Audit Document • Page ${pageNum} of ${totalPages}`,
    14,
    287
  );
  doc.text(
    `Verification Ref: VATC-FIN-${opt.year}-${Date.now().toString().slice(-6)}`,
    196,
    287,
    { align: 'right' }
  );
}

function buildPnlRows(overview?: FinanceOverviewPayload | null) {
  const inc = overview?.incomeStatement;
  const revLines = inc?.revenueLines || [];
  const expLines = inc?.expenseLines || [];

  const body: any[] = [
    [
      {
        content: '1. REVENUE FROM OPERATING ACTIVITIES',
        colSpan: 3,
        styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] },
      },
    ],
  ];

  if (revLines.length === 0) {
    body.push(['No posted revenue ledger entries in period', 'GL Class 4000', '0']);
  } else {
    revLines.forEach((r: any) => {
      body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
    });
  }

  body.push([
    { content: 'TOTAL OPERATING REVENUE', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } },
    { content: 'Gross Inflows', styles: { fontStyle: 'italic', textColor: [22, 101, 52] } },
    { content: fmt(inc?.totalRevenue), styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } },
  ]);

  body.push([
    {
      content: '2. OPERATING & ADMINISTRATIVE EXPENSES',
      colSpan: 3,
      styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] },
    },
  ]);

  if (expLines.length === 0) {
    body.push(['No posted expense ledger entries in period', 'GL Class 5000', '0']);
  } else {
    expLines.forEach((e: any) => {
      body.push([e.name, `GL ${e.code}`, `(${fmt(e.amount)})`]);
    });
  }

  body.push([
    { content: 'TOTAL OPERATING EXPENSES', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } },
    { content: 'Total Expenditure', styles: { fontStyle: 'italic', textColor: [180, 83, 9] } },
    { content: `(${fmt(inc?.totalExpenses)})`, styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } },
  ]);

  body.push([
    {
      content: 'NET OPERATING SURPLUS / (DEFICIT)',
      styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] },
    },
    {
      content: `${inc?.marginPercent ?? 0}% Net Surplus Margin`,
      styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [187, 247, 208] },
    },
    {
      content: `KES ${fmt(inc?.netSurplus)}`,
      styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] },
    },
  ]);

  return body;
}

function buildBalanceSheetRows(overview?: FinanceOverviewPayload | null) {
  const bs = overview?.balanceSheet;
  const nonCurrent = bs?.nonCurrentAssets || [];
  const current = bs?.currentAssets || [];
  const curLiab = bs?.currentLiabilities || [];
  const nonCurLiab = bs?.nonCurrentLiabilities || [];
  const eqRows = bs?.equityRows || [];

  const body: any[] = [
    [
      {
        content: '1. INSTITUTIONAL ASSETS',
        colSpan: 3,
        styles: { fillColor: [20, 83, 45], textColor: [255, 255, 255], fontStyle: 'bold' },
      },
    ],
    [{ content: 'A. Current Assets', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
  ];

  current.filter((r: any) => r.amount !== 0).forEach((r: any) => {
    body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
  });
  body.push([
    { content: 'Subtotal Current Assets', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } },
    { content: 'Liquid & Short-Term', styles: { fontStyle: 'italic' } },
    { content: fmt(bs?.totalCurrentAssets), styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } },
  ]);

  body.push([{ content: 'B. Non-Current Assets', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }]);
  nonCurrent.filter((r: any) => r.amount !== 0).forEach((r: any) => {
    body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
  });
  body.push([
    { content: 'Subtotal Non-Current Assets', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } },
    { content: 'Fixed & Long-Term', styles: { fontStyle: 'italic' } },
    { content: fmt(bs?.totalNonCurrentAssets), styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } },
  ]);

  body.push([
    { content: 'TOTAL INSTITUTIONAL ASSETS', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } },
    { content: 'Total Asset Base', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } },
    { content: `KES ${fmt(bs?.totalAssets)}`, styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } },
  ]);

  body.push([
    {
      content: '2. LIABILITIES & EQUITY',
      colSpan: 3,
      styles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold' },
    },
  ]);

  body.push([{ content: 'A. Current Liabilities', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }]);
  curLiab.filter((r: any) => r.amount !== 0).forEach((r: any) => {
    body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
  });
  body.push([
    { content: 'Subtotal Current Liabilities', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } },
    { content: 'Due within 12 months', styles: { fontStyle: 'italic' } },
    { content: fmt(bs?.totalCurrentLiabilities), styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } },
  ]);

  if (nonCurLiab.some((r: any) => r.amount !== 0)) {
    body.push([{ content: 'B. Non-Current Liabilities', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }]);
    nonCurLiab.filter((r: any) => r.amount !== 0).forEach((r: any) => {
      body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
    });
    body.push([
      { content: 'Subtotal Non-Current Liabilities', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } },
      { content: 'Long-Term Facilities', styles: { fontStyle: 'italic' } },
      { content: fmt(bs?.totalNonCurrentLiabilities), styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } },
    ]);
  }

  body.push([{ content: 'C. Capital Reserves & Retained Surplus', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }]);
  eqRows.filter((r: any) => r.amount !== 0).forEach((r: any) => {
    body.push([r.name, `GL ${r.code}`, fmt(r.amount)]);
  });
  body.push([
    { content: 'Subtotal Equity & Reserves', styles: { fontStyle: 'bold', textColor: [30, 58, 138] } },
    { content: 'Net Institutional Equity', styles: { fontStyle: 'italic' } },
    { content: fmt(bs?.totalEquity), styles: { fontStyle: 'bold', halign: 'right', textColor: [30, 58, 138] } },
  ]);

  body.push([
    { content: 'TOTAL LIABILITIES & EQUITY', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } },
    {
      content: bs?.isBalanced ? 'Verified Balanced (A = L + E)' : `Variance: KES ${fmt(bs?.discrepancy)}`,
      styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] },
    },
    { content: `KES ${fmt(bs?.totalLiabilitiesAndEquity)}`, styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } },
  ]);

  return body;
}

function buildCashFlowRows(overview?: FinanceOverviewPayload | null) {
  const cf = overview?.cashFlow;
  return [
    [{ content: '1. CASH FLOWS FROM OPERATING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Operating Cash Inflows (Tuition & Produce Collections)', 'Operating Inflow', fmt(cf?.operatingInflows)],
    ['Operating Cash Outflows (Payroll, Suppliers & Expenses)', 'Operating Outflow', `(${fmt(cf?.operatingOutflows)})`],
    [
      { content: 'NET CASH FROM OPERATING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } },
      { content: 'Net Operating Cash', styles: { fontStyle: 'italic' } },
      { content: fmt(cf?.netOperatingCash), styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } },
    ],
    [{ content: '2. CASH FLOWS FROM INVESTING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Capital Additions / Equipment & Infrastructure Investments', 'Investing Cash Flow', fmt(cf?.netInvestingCash)],
    [{ content: '3. CASH FLOWS FROM FINANCING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Capital Grants, Equity & Term Financing Movements', 'Financing Cash Flow', fmt(cf?.netFinancingCash)],
    [
      { content: 'NET INCREASE / (DECREASE) IN CASH', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } },
      { content: 'Period Movement', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } },
      { content: fmt(cf?.netIncreaseInCash), styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } },
    ],
    ['Opening Cash & Bank Balances', 'Opening Balance', fmt(cf?.openingCashBalance)],
    [
      { content: 'ENDING CASH & CASH EQUIVALENTS', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } },
      { content: 'Reconciled Cash + Bank + M-Pesa + Petty', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } },
      { content: `KES ${fmt(cf?.endingCashBalance)}`, styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } },
    ],
  ];
}

export function exportProfitAndLossPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const inc = opt.overview?.incomeStatement;

  drawHeader(doc, 'Statement of Profit & Loss and Comprehensive Income', opt.year, opt);

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('GROSS OPERATING REVENUE', 20, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(inc?.totalRevenue)}`, 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('TOTAL OPERATING EXPENSES', 80, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(inc?.totalExpenses)}`, 80, 55);

  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('NET OPERATING SURPLUS', 142, 49);
  doc.setFontSize(10);
  doc.setTextColor(22, 163, 74);
  doc.text(`KES ${fmt(inc?.netSurplus)} (${inc?.marginPercent ?? 0}%)`, 142, 55);

  autoTable(doc, {
    startY: 64,
    head: [['Financial Line Item', 'GL Reference / Notes', `FY ${opt.year} Amount (KES)`]],
    body: buildPnlRows(opt.overview),
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'left' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);
  doc.save(`VATC_Profit_And_Loss_Statement_FY${opt.year}.pdf`);
}

export function exportBalanceSheetPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const bs = opt.overview?.balanceSheet;

  drawHeader(doc, 'Statement of Financial Position (Balance Sheet)', opt.year, opt);

  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('TOTAL ASSETS', 20, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(bs?.totalAssets)}`, 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('TOTAL LIABILITIES', 80, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(bs?.totalLiabilities)}`, 80, 55);

  doc.setFontSize(8);
  doc.setTextColor(30, 58, 138);
  doc.text('TOTAL CAPITAL & EQUITY', 142, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(bs?.totalEquity)}`, 142, 55);

  autoTable(doc, {
    startY: 64,
    head: [['Account Description', 'Classification / GL', 'Amount (KES)']],
    body: buildBalanceSheetRows(opt.overview),
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'left' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);
  doc.save(`VATC_Balance_Sheet_FY${opt.year}.pdf`);
}

export function exportCashFlowPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const cf = opt.overview?.cashFlow;

  drawHeader(doc, 'Statement of Cash Flows (Direct Method)', opt.year, opt);

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('OPERATING CASH FLOW', 20, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(cf?.netOperatingCash)}`, 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('INVESTING CASH FLOW', 78, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(cf?.netInvestingCash)}`, 78, 55);

  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('ENDING LIQUID CASH', 142, 49);
  doc.setFontSize(10);
  doc.text(`KES ${fmt(cf?.endingCashBalance)}`, 142, 55);

  autoTable(doc, {
    startY: 64,
    head: [['Cash Flow Activity Item', 'Classification', 'Inflow / (Outflow) (KES)']],
    body: buildCashFlowRows(opt.overview) as any,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'left' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);
  doc.save(`VATC_Cash_Flow_Statement_FY${opt.year}.pdf`);
}

export function exportCompleteFinancialPackagePDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const inc = opt.overview?.incomeStatement;
  const bs = opt.overview?.balanceSheet;
  const ratios = opt.overview?.ratios;

  // PAGE 1: COVER & EXECUTIVE AUDIT SUMMARY
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 100, 'F');
  doc.setFillColor(46, 125, 50);
  doc.rect(0, 95, 210, 8, 'F');
  doc.setFillColor(74, 44, 17);
  doc.rect(0, 103, 210, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(opt.institutionName.toUpperCase(), 14, 38);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('OFFICIAL TVET ACADEMIC & ENTERPRISE FINANCIAL STATEMENTS', 14, 48);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(253, 224, 71);
  doc.text(`FINANCIAL REPORTING PACKAGE - FY ${opt.year}`, 14, 62);

  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(`As-of Ledger Cutoff: ${opt.overview?.asOfDate || new Date().toISOString().slice(0, 10)}`, 14, 72);
  doc.text(`KRA Tax PIN: ${opt.kraPin}  |  TVETA Accreditation: ${opt.tvetaRegNo}`, 14, 78);
  doc.text(`Auditing Firm: ${opt.auditorName}`, 14, 84);

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 115, 182, 120, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('EXECUTIVE AUDIT SUMMARY & LIVE GENERAL LEDGER METRICS', 20, 126);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const summaryTxt = `This financial reporting package for Vibit Agricultural Training College (VATC) for FY ${opt.year} is generated directly from verified double-entry General Ledger postings in accordance with International Financial Reporting Standards (IFRS) and TVETA Financial Guidelines.`;
  doc.text(doc.splitTextToSize(summaryTxt, 170), 20, 133);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 158, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ANNUAL GROSS REVENUE', 24, 164);
  doc.setFontSize(12);
  doc.setTextColor(22, 101, 52);
  doc.text(`KES ${fmt(inc?.totalRevenue)}`, 24, 174);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(106, 158, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('NET OPERATING SURPLUS', 110, 164);
  doc.setFontSize(12);
  doc.setTextColor(22, 101, 52);
  doc.text(`KES ${fmt(inc?.netSurplus)} (${inc?.marginPercent ?? 0}%)`, 110, 174);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 188, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL ASSET BASE', 24, 194);
  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  doc.text(`KES ${fmt(bs?.totalAssets)}`, 24, 204);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(106, 188, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('CURRENT LIQUIDITY RATIO', 110, 194);
  doc.setFontSize(12);
  doc.setTextColor(180, 83, 9);
  doc.text(`${ratios?.currentRatio ?? 0} : 1`, 110, 204);

  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(14, 242, 182, 26, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text('GENERAL LEDGER INTEGRITY & CERTIFICATION STATUS', 20, 251);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(4, 120, 87);
  doc.text(`Opinion Status: ${opt.auditOpinion} • Issued by ${opt.auditorName}`, 20, 258);
  doc.text(
    `Trial Balance Status: ${opt.overview?.trialBalance?.isBalanced ? 'Balanced (Dr = Cr)' : 'Pending Verification'} • Balance Sheet: ${bs?.isBalanced ? 'Balanced (A = L + E)' : 'Check Variance'}`,
    20,
    263
  );

  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Vibit Agricultural Training College (VATC) • Financial Package FY ${opt.year} • Page 1 of 4`, 14, 287);

  // PAGE 2: P&L
  doc.addPage();
  drawHeader(doc, 'Statement of Profit & Loss (Income Statement)', opt.year, opt);
  autoTable(doc, {
    startY: 46,
    head: [['Financial Line Item', 'GL Reference / Notes', 'Amount (KES)']],
    body: buildPnlRows(opt.overview),
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  drawFooterAndAuditSignoff(doc, 2, 4, opt, ((doc as any).lastAutoTable?.finalY || 180) + 4);

  // PAGE 3: BALANCE SHEET
  doc.addPage();
  drawHeader(doc, 'Statement of Financial Position (Balance Sheet)', opt.year, opt);
  autoTable(doc, {
    startY: 46,
    head: [['Account Description', 'Classification / GL', 'Amount (KES)']],
    body: buildBalanceSheetRows(opt.overview),
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  drawFooterAndAuditSignoff(doc, 3, 4, opt, ((doc as any).lastAutoTable?.finalY || 180) + 4);

  // PAGE 4: CASH FLOW
  doc.addPage();
  drawHeader(doc, 'Statement of Cash Flows (Direct Method)', opt.year, opt);
  autoTable(doc, {
    startY: 46,
    head: [['Cash Flow Activity Item', 'Classification', 'Inflow / (Outflow) (KES)']],
    body: buildCashFlowRows(opt.overview) as any,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 57 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  drawFooterAndAuditSignoff(doc, 4, 4, opt, ((doc as any).lastAutoTable?.finalY || 180) + 4);

  doc.save(`VATC_Complete_Financial_Audit_Package_FY${opt.year}.pdf`);
}
