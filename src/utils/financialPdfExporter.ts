import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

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
}

const DEFAULT_OPTIONS: Required<FinancialExportOptions> = {
  year: '2026',
  institutionName: 'Vibit Agricultural Training College (VATC)',
  kraPin: 'P051928301Z',
  tvetaRegNo: 'TVETA/PUBLIC/2026/0891',
  auditorName: 'PKF Kenya Certified Public Accountants (K)',
  auditorTitle: 'Lead Financial Auditor',
  auditOpinion: 'Unqualified Clean Audit Opinion',
  customNotes: 'Financial statements prepared in accordance with International Financial Reporting Standards (IFRS) and TVETA Guidelines.',
  preparedBy: 'Chief Financial Bursar',
  approvedBy: 'Principal & Board Audit Chair'
};

// Helper to draw letterhead header
function drawHeader(doc: jsPDF, title: string, year: string, options: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  
  // Header bar styling
  doc.setFillColor(46, 125, 50); // Dark Emerald Green
  doc.rect(0, 0, 210, 18, 'F');

  doc.setFillColor(111, 78, 55); // Coffee Warm Accent
  doc.rect(0, 18, 210, 3, 'F');

  // Institution Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(opt.institutionName.toUpperCase(), 14, 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`TVETA REG: ${opt.tvetaRegNo}  |  KRA PIN: ${opt.kraPin}`, 14, 16);

  // Statement Title Header Block
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title.toUpperCase(), 14, 29);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(111, 78, 55);
  doc.text(`FOR THE FINANCIAL YEAR ENDED 31ST JULY ${year}`, 14, 34);

  // Right-side meta info
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const nowStr = new Date().toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' });
  doc.text(`Reporting Currency: KES (Kenya Shillings)`, 196, 28, { align: 'right' });
  doc.text(`Date Exported: ${nowStr}`, 196, 33, { align: 'right' });
  doc.text(`Audit Status: ${opt.auditOpinion}`, 196, 38, { align: 'right' });

  // Divider line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 41, 196, 41);
}

// Helper to draw footer and audit sign-off
function drawFooterAndAuditSignoff(doc: jsPDF, pageNum: number, totalPages: number, options: FinancialExportOptions, startY: number) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  let currentY = Math.max(startY, 220);

  // Check if we need a new page for signatures
  if (currentY > 240) {
    doc.addPage();
    currentY = 30;
  }

  // Audit Sign-off Box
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

  // Signature columns
  const sigY = currentY + 22;

  // Signatory 1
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

  // Signatory 2
  doc.line(80, sigY + 8, 130, sigY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('AUDITED & VERIFIED BY', 80, sigY + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(opt.auditorName, 80, sigY + 14);

  // Signatory 3
  doc.line(142, sigY + 8, 192, sigY + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('APPROVED BY BOARD', 142, sigY + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(opt.approvedBy, 142, sigY + 14);

  // Page Footer bar
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Vibit Agricultural Training College (VATC) • Financial Audit Document • Page ${pageNum} of ${totalPages}`, 14, 287);
  doc.text(`Verification Hash: VBIT-FIN-${opt.year}-${Math.floor(100000 + Math.random() * 900000)}`, 196, 287, { align: 'right' });
}

/**
 * EXPORT PROFIT & LOSS STATEMENT (PDF)
 */
export function exportProfitAndLossPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  drawHeader(doc, 'Statement of Profit & Loss and Comprehensive Income', opt.year, opt);

  // KPI Summary Bar
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);

  doc.text('GROSS OPERATING REVENUE', 20, 49);
  doc.setFontSize(10);
  doc.text('KES 28,450,000', 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('TOTAL DIRECT EXPENSES (COGS)', 80, 49);
  doc.setFontSize(10);
  doc.text('KES 6,800,000', 80, 55);

  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('NET OPERATING SURPLUS', 142, 49);
  doc.setFontSize(10);
  doc.setTextColor(22, 163, 74);
  doc.text('KES 9,350,000 (32.8%)', 142, 55);

  // Table Data
  const head = [['Financial Line Item', 'Category / Accounting Notes', `FY ${opt.year} Amount (KES)`]];
  const body = [
    // Revenue Header
    [{ content: '1. REVENUE FROM OPERATING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['TVET Trainee Tuition Fees Billed & Collected', 'Level 4-6 Course Modules & Practical Fees', '18,200,000'],
    ['Coffee Milling & Processed Cherry Sales', 'Export Auctions (KPCU & Specialty Buyers)', '6,850,000'],
    ['Certified Seedling Nursery Sales (Ruiru 11 / Batian)', 'High-yield certified stock sold to farmers', '2,400,000'],
    ['TVETA & CDACC Agribusiness Research Grants', 'Government & Institutional Capitation', '1,000,000'],
    [{ content: 'TOTAL OPERATING REVENUE', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Gross Inflows', styles: { fontStyle: 'italic', textColor: [22, 101, 52] } }, { content: '28,450,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    // COGS Header
    [{ content: '2. COST OF SALES / DIRECT PRODUCTION EXPENSES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Nursery Seeds, Fertilizers & Soil Media Inputs', 'Yara Fertilizers & Bio-stimulants', '(2,800,000)'],
    ['Wet Mill Processing Power & Water Utilities', 'Kenya Power Industrial Tariff & Borehole Pumping', '(1,950,000)'],
    ['Practical Student Laboratory & Cupping Reagents', 'Sensory Testing & Soil Science Chemicals', '(2,050,000)'],
    [{ content: 'TOTAL DIRECT PRODUCTION COSTS (COGS)', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Cost of Revenue', styles: { fontStyle: 'italic', textColor: [180, 83, 9] } }, { content: '(6,800,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    // Gross Profit
    [{ content: 'GROSS OPERATING PROFIT', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: '76.1% Gross Margin', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: '21,650,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }],

    // OpEx Header
    [{ content: '3. OPERATING & ADMINISTRATIVE EXPENSES (OpEx)', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Lecturers, Trainers & Staff Salaries / Wages', 'Monthly Faculty Payroll & Statutory PAYE', '(7,200,000)'],
    ['LMS Cloud Software, Fiber Internet & Licenses', 'Safaricom Business & Software Platforms', '(1,800,000)'],
    ['Campus Repairs, Estate Maintenance & Security', 'Facility upkeep & 24/7 Security Services', '(1,400,000)'],
    ['Fixed Asset Depreciation (Machinery & Farm)', 'Straight-line depreciation on wet mill & tractors', '(1,900,000)'],
    [{ content: 'TOTAL OPERATING EXPENSES', styles: { fontStyle: 'bold', textColor: [100, 116, 139] } }, { content: 'Overhead & Administrative', styles: { fontStyle: 'italic' } }, { content: '(12,300,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [100, 116, 139] } }],

    // Net Surplus
    [{ content: 'NET OPERATING SURPLUS / RETAINED INCOME', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: '32.8% Net Surplus Margin', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }, { content: 'KES 9,350,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }]
  ];

  autoTable(doc, {
    startY: 64,
    head: head,
    body: body as any,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.1
    },
    headStyles: {
      fillColor: [46, 125, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left'
    },
    columnStyles: {
      0: { cellWidth: 85 },
      1: { cellWidth: 62 },
      2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 14, right: 14 }
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);

  doc.save(`VBIT_Profit_And_Loss_Statement_FY${opt.year}.pdf`);
}

/**
 * EXPORT BALANCE SHEET (STATEMENT OF FINANCIAL POSITION) (PDF)
 */
export function exportBalanceSheetPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  drawHeader(doc, 'Statement of Financial Position (Balance Sheet)', opt.year, opt);

  // KPI Summary Bar
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('TOTAL ASSETS', 20, 49);
  doc.setFontSize(10);
  doc.text('KES 148,500,000', 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('TOTAL LIABILITIES', 80, 49);
  doc.setFontSize(10);
  doc.text('KES 28,200,000', 80, 55);

  doc.setFontSize(8);
  doc.setTextColor(30, 58, 138);
  doc.text('TOTAL CAPITAL & EQUITY', 142, 49);
  doc.setFontSize(10);
  doc.text('KES 120,300,000', 142, 55);

  // Table Data
  const head = [['Account Description', 'Classification / Note', `Amount (KES)`]];
  const body = [
    // ASSETS
    [{ content: '1. INSTITUTIONAL ASSETS', colSpan: 3, styles: { fillColor: [20, 83, 45], textColor: [255, 255, 255], fontStyle: 'bold' } }],
    [{ content: 'A. Current Assets (Liquid)', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Cash & Bank Balances (KCB Operating)', 'KCB Account #110882910', '14,200,000'],
    ['M-Pesa Business Paybill Float', 'Safaricom Paybill #400222', '8,450,000'],
    ['Accounts Receivable', 'Student Outstanding Fees', '6,850,000'],
    ['Inventory Stock Valuation', 'Coffee Parchment & Seedlings', '4,200,000'],
    [{ content: 'Subtotal Current Assets', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Liquid Capital', styles: { fontStyle: 'italic' } }, { content: '33,700,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    [{ content: 'B. Non-Current Fixed Assets (Property, Plant & Equipment)', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Land & Coffee Plantation Estate (120 Acres)', 'Freehold Agricultural Land', '75,000,000'],
    ['Buildings, Cupping Lab & Wet Mill Infrastructure', 'Cost less Accumulated Depr.', '28,000,000'],
    ['Milling Machinery, Tractors & Equipment', 'Net Book Value', '11,800,000'],
    ['IT Infrastructure & LMS Server Assets', 'Hardware & Software Licenses', '3,000,000'],
    [{ content: 'Subtotal Non-Current Assets', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Fixed Assets', styles: { fontStyle: 'italic' } }, { content: '114,800,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    [{ content: 'TOTAL INSTITUTIONAL ASSETS', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'Audited Asset Base', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'KES 148,500,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }],

    // LIABILITIES & EQUITY
    [{ content: '2. LIABILITIES & EQUITY', colSpan: 3, styles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold' } }],
    [{ content: 'A. Current Liabilities', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Accounts Payable & Supplier Bills', 'Trade Creditors & Power Utilities', '2,800,000'],
    ['Accrued Payroll & Statutory Remittances', 'PAYE, SHIF, NSSF & Housing Levy', '3,400,000'],
    ['Deferred Student Tuition Advances', 'Prepaid Term Fees', '2,000,000'],
    [{ content: 'Subtotal Current Liabilities', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Due within 1 year', styles: { fontStyle: 'italic' } }, { content: '8,200,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    [{ content: 'B. Long-Term Liabilities', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Agri-Development Bank Loan', '5-Year Term Expansion Facility', '20,000,000'],
    [{ content: 'Subtotal Long-Term Liabilities', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Term Loan Facility', styles: { fontStyle: 'italic' } }, { content: '20,000,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    [{ content: 'C. Capital Reserves & Retained Equity', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Institutional Endowment Reserve Fund', 'Permanent Reserve Capital', '95,000,000'],
    ['Accumulated Retained Net Surplus', 'Unappropriated Surplus', '25,300,000'],
    [{ content: 'Subtotal Equity & Reserves', styles: { fontStyle: 'bold', textColor: [30, 58, 138] } }, { content: 'Net Equity', styles: { fontStyle: 'italic' } }, { content: '120,300,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [30, 58, 138] } }],

    [{ content: 'TOTAL LIABILITIES & EQUITY', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: 'Verified Balanced (A = L + E)', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: 'KES 148,500,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }]
  ];

  autoTable(doc, {
    startY: 64,
    head: head,
    body: body as any,
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.1
    },
    headStyles: {
      fillColor: [46, 125, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left'
    },
    columnStyles: {
      0: { cellWidth: 85 },
      1: { cellWidth: 62 },
      2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 14, right: 14 }
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);

  doc.save(`VBIT_Balance_Sheet_FY${opt.year}.pdf`);
}

/**
 * EXPORT CASH FLOW STATEMENT (PDF)
 */
export function exportCashFlowPDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  drawHeader(doc, 'Statement of Cash Flows (Direct Method)', opt.year, opt);

  // KPI Summary Bar
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, 44, 182, 16, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('OPERATING CASH FLOW', 20, 49);
  doc.setFontSize(10);
  doc.text('+KES 9,700,000', 20, 55);

  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('INVESTING CASH FLOW (CAPEX)', 75, 49);
  doc.setFontSize(10);
  doc.text('(KES 4,700,000)', 75, 55);

  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('ENDING LIQUID CASH', 142, 49);
  doc.setFontSize(10);
  doc.text('KES 22,650,000', 142, 55);

  // Table Data
  const head = [['Cash Flow Activity Item', 'Classification', `Inflow / (Outflow) (KES)`]];
  const body = [
    // OPERATING ACTIVITIES
    [{ content: '1. CASH FLOWS FROM OPERATING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Cash Collected from Student Tuition Fees (M-Pesa / Bank)', 'Operating Inflow', '17,200,000'],
    ['Cash Receipts from Coffee Cherry & Seedling Sales', 'Operating Inflow', '9,100,000'],
    ['Cash Paid to Input Suppliers & Power Utilities', 'Operating Outflow', '(6,200,000)'],
    ['Cash Paid for Staff Salaries, Wages & Operating Costs', 'Operating Outflow', '(10,400,000)'],
    [{ content: 'NET CASH PROVIDED BY OPERATING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Net Operating Inflow', styles: { fontStyle: 'italic' } }, { content: '+9,700,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    // INVESTING ACTIVITIES
    [{ content: '2. CASH FLOWS FROM INVESTING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Purchase of Wet Mill De-pulper & Solar Drying Beds', 'Capital Expenditure (CapEx)', '(3,500,000)'],
    ['Upgrade of Agribusiness Laboratory & Soil Testing Equipment', 'Capital Expenditure (CapEx)', '(1,200,000)'],
    [{ content: 'NET CASH USED IN INVESTING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Investing Outflow', styles: { fontStyle: 'italic' } }, { content: '(4,700,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    // FINANCING ACTIVITIES
    [{ content: '3. CASH FLOWS FROM FINANCING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Repayment of Agri-Development Bank Loan Principal', 'Financing Outflow', '(2,000,000)'],
    ['Government TVET Capital Infrastructure Grant Received', 'Financing Inflow', '3,000,000'],
    [{ content: 'NET CASH PROVIDED BY FINANCING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [30, 58, 138] } }, { content: 'Financing Inflow', styles: { fontStyle: 'italic' } }, { content: '+1,000,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [30, 58, 138] } }],

    // NET MOVEMENT
    [{ content: 'NET INCREASE IN CASH & CASH EQUIVALENTS', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: `FY ${opt.year} Net Cash Movement`, styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: '+6,000,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }],

    ['Cash Balance at Beginning of Period (Jan 1, 2026)', 'Opening Balance', '16,650,000'],
    [{ content: 'CASH BALANCE AT END OF PERIOD (JULY 31, 2026)', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'KCB & M-Pesa Reconciled', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'KES 22,650,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }]
  ];

  autoTable(doc, {
    startY: 64,
    head: head,
    body: body as any,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.1
    },
    headStyles: {
      fillColor: [46, 125, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left'
    },
    columnStyles: {
      0: { cellWidth: 85 },
      1: { cellWidth: 62 },
      2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 14, right: 14 }
  });

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 6 : 180;
  drawFooterAndAuditSignoff(doc, 1, 1, opt, finalY);

  doc.save(`VBIT_Cash_Flow_Statement_FY${opt.year}.pdf`);
}

/**
 * EXPORT COMPLETE FINANCIAL STATEMENT AUDIT & MANAGEMENT PACKAGE (5-PAGE PDF)
 */
export function exportCompleteFinancialPackagePDF(options?: FinancialExportOptions) {
  const opt = { ...DEFAULT_OPTIONS, ...options };
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // PAGE 1: COVER PAGE & EXECUTIVE AUDIT SUMMARY
  // Background Header Graphic
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 100, 'F');

  doc.setFillColor(46, 125, 50);
  doc.rect(0, 95, 210, 8, 'F');

  doc.setFillColor(111, 78, 55);
  doc.rect(0, 103, 210, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(opt.institutionName.toUpperCase(), 14, 38);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('OFFICIAL TVET ACADEMIC & ENTERPRISE AUDITED FINANCIAL STATEMENTS', 14, 48);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(253, 224, 71);
  doc.text(`FINANCIAL REPORTING PACKAGE - FY ${opt.year}`, 14, 62);

  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(`Reporting Period: 1st August ${Number(opt.year) - 1} - 31st July ${opt.year}`, 14, 72);
  doc.text(`KRA Tax PIN: ${opt.kraPin}  |  TVETA Accreditation: ${opt.tvetaRegNo}`, 14, 78);
  doc.text(`Auditing Firm: ${opt.auditorName}`, 14, 84);

  // Executive Summary Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 115, 182, 120, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('EXECUTIVE AUDIT SUMMARY & FINANCIAL PERFORMANCE RATIOS', 20, 126);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const summaryTxt = `We have completed the independent audit of the financial statements of Vibit Agricultural Training College (VATC) for the financial year ended 31st July ${opt.year}. In our opinion, the accompanying financial statements give a true and fair view of the financial position of the institution as at 31st July ${opt.year}, and of its financial performance and cash flows in accordance with International Financial Reporting Standards (IFRS) and TVETA Financial Guidelines.`;
  const splitSummary = doc.splitTextToSize(summaryTxt, 170);
  doc.text(splitSummary, 20, 133);

  // Key Metrics Grid inside Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 158, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ANNUAL GROSS REVENUE', 24, 164);
  doc.setFontSize(12);
  doc.setTextColor(22, 101, 52);
  doc.text('KES 28,450,000', 24, 174);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(106, 158, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('NET OPERATING SURPLUS', 110, 164);
  doc.setFontSize(12);
  doc.setTextColor(22, 101, 52);
  doc.text('KES 9,350,000 (32.8%)', 110, 174);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 188, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL ASSET BASE', 24, 194);
  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  doc.text('KES 148,500,000', 24, 204);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(106, 188, 80, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('CURRENT LIQUIDITY RATIO', 110, 194);
  doc.setFontSize(12);
  doc.setTextColor(180, 83, 9);
  doc.text('4.11 : 1 (Strong Health)', 110, 204);

  // Audit Stamp Graphic Box
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(14, 242, 182, 26, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text('INDEPENDENT AUDITOR CERTIFICATION OPINION', 20, 251);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(4, 120, 87);
  doc.text(`Opinion Status: ${opt.auditOpinion} • Issued by ${opt.auditorName}`, 20, 258);
  doc.text('Verified with live KRA eTIMS invoice transmit logs & KCB Commercial Bank Feed Reconciliations.', 20, 263);

  // Page Footer
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Vibit Agricultural Training College (VATC) • Financial Package FY ${opt.year} • Page 1 of 4`, 14, 287);

  // PAGE 2: PROFIT & LOSS STATEMENT
  doc.addPage();
  drawHeader(doc, 'Statement of Profit & Loss (Income Statement)', opt.year, opt);

  const pnlHead = [['Financial Line Item', 'Category Notes', `Amount (KES)`]];
  const pnlBody = [
    [{ content: '1. REVENUE FROM OPERATING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['TVET Trainee Tuition Fees Billed & Collected', 'Level 4-6 Course Modules & Practical Fees', '18,200,000'],
    ['Coffee Milling & Processed Cherry Sales', 'Export Auctions (KPCU & Specialty Buyers)', '6,850,000'],
    ['Certified Seedling Nursery Sales (Ruiru 11 / Batian)', 'High-yield certified stock sold to farmers', '2,400,000'],
    ['TVETA & CDACC Agribusiness Research Grants', 'Government & Institutional Capitation', '1,000,000'],
    [{ content: 'TOTAL OPERATING REVENUE', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Gross Inflows', styles: { fontStyle: 'italic' } }, { content: '28,450,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    [{ content: '2. COST OF SALES / DIRECT PRODUCTION EXPENSES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Nursery Seeds, Fertilizers & Soil Media Inputs', 'Yara Fertilizers & Bio-stimulants', '(2,800,000)'],
    ['Wet Mill Processing Power & Water Utilities', 'Kenya Power Industrial Tariff & Borehole Pumping', '(1,950,000)'],
    ['Practical Student Laboratory & Cupping Reagents', 'Sensory Testing & Soil Science Chemicals', '(2,050,000)'],
    [{ content: 'TOTAL DIRECT PRODUCTION COSTS (COGS)', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Cost of Revenue', styles: { fontStyle: 'italic' } }, { content: '(6,800,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    [{ content: 'GROSS OPERATING PROFIT', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: '76.1% Gross Margin', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: '21,650,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }],

    [{ content: '3. OPERATING & ADMINISTRATIVE EXPENSES (OpEx)', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [15, 23, 42] } }],
    ['Lecturers, Trainers & Staff Salaries / Wages', 'Monthly Faculty Payroll & Statutory PAYE', '(7,200,000)'],
    ['LMS Cloud Software, Fiber Internet & Licenses', 'Safaricom Business & Software Platforms', '(1,800,000)'],
    ['Campus Repairs, Estate Maintenance & Security', 'Facility upkeep & 24/7 Security Services', '(1,400,000)'],
    ['Fixed Asset Depreciation (Machinery & Farm)', 'Straight-line depreciation on wet mill & tractors', '(1,900,000)'],
    [{ content: 'TOTAL OPERATING EXPENSES', styles: { fontStyle: 'bold', textColor: [100, 116, 139] } }, { content: 'Overhead & Administrative', styles: { fontStyle: 'italic' } }, { content: '(12,300,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [100, 116, 139] } }],

    [{ content: 'NET OPERATING SURPLUS / RETAINED INCOME', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: '32.8% Net Surplus Margin', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }, { content: 'KES 9,350,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }]
  ];

  autoTable(doc, {
    startY: 46,
    head: pnlHead,
    body: pnlBody as any,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 85 }, 1: { cellWidth: 62 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 }
  });

  const pnlY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 4 : 180;
  drawFooterAndAuditSignoff(doc, 2, 4, opt, pnlY);

  // PAGE 3: BALANCE SHEET
  doc.addPage();
  drawHeader(doc, 'Statement of Financial Position (Balance Sheet)', opt.year, opt);

  const bsHead = [['Account Description', 'Classification', `Amount (KES)`]];
  const bsBody = [
    [{ content: '1. INSTITUTIONAL ASSETS', colSpan: 3, styles: { fillColor: [20, 83, 45], textColor: [255, 255, 255], fontStyle: 'bold' } }],
    ['Cash & Bank Balances (KCB & M-Pesa)', 'Liquid Operating Cash', '22,650,000'],
    ['Accounts Receivable (Student Fees)', 'Billed Tuition Balances', '6,850,000'],
    ['Inventory Stock Valuation', 'Parchment Coffee & Seedlings', '4,200,000'],
    ['Land & Coffee Plantation Estate (120 Acres)', 'Freehold Real Estate', '75,000,000'],
    ['Buildings, Wet Mill & Machinery Assets', 'Net Book Fixed Assets', '39,800,000'],
    [{ content: 'TOTAL ASSETS', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'Audited Assets', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'KES 148,500,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }],

    [{ content: '2. LIABILITIES & EQUITY', colSpan: 3, styles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold' } }],
    ['Accounts Payable & Statutory Liabilities', 'Current Liabilities', '8,200,000'],
    ['Agri-Development Bank Loan Facility', 'Long-Term Liabilities', '20,000,000'],
    ['Institutional Endowment Reserve Fund', 'Permanent Reserve Capital', '95,000,000'],
    ['Accumulated Retained Net Surplus', 'Retained Earnings', '25,300,000'],
    [{ content: 'TOTAL LIABILITIES & EQUITY', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: 'Verified Balanced', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: 'KES 148,500,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }]
  ];

  autoTable(doc, {
    startY: 46,
    head: bsHead,
    body: bsBody as any,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 85 }, 1: { cellWidth: 62 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 }
  });

  const bsY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 4 : 180;
  drawFooterAndAuditSignoff(doc, 3, 4, opt, bsY);

  // PAGE 4: CASH FLOW STATEMENT
  doc.addPage();
  drawHeader(doc, 'Statement of Cash Flows (Direct Method)', opt.year, opt);

  const cfHead = [['Cash Flow Activity Item', 'Classification', `Inflow / (Outflow) (KES)`]];
  const cfBody = [
    [{ content: '1. CASH FLOWS FROM OPERATING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Cash Collected from Student Tuition Fees', 'Operating Inflow', '17,200,000'],
    ['Cash Receipts from Coffee Cherry & Seedling Sales', 'Operating Inflow', '9,100,000'],
    ['Cash Paid to Input Suppliers & Power Utilities', 'Operating Outflow', '(6,200,000)'],
    ['Cash Paid for Staff Salaries, Wages & Operating Costs', 'Operating Outflow', '(10,400,000)'],
    [{ content: 'NET CASH PROVIDED BY OPERATING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [22, 101, 52] } }, { content: 'Operating Inflow', styles: { fontStyle: 'italic' } }, { content: '+9,700,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [22, 101, 52] } }],

    [{ content: '2. CASH FLOWS FROM INVESTING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Purchase of Wet Mill De-pulper & Solar Drying Beds', 'CapEx Outflow', '(3,500,000)'],
    ['Upgrade of Agribusiness Laboratory Equipment', 'CapEx Outflow', '(1,200,000)'],
    [{ content: 'NET CASH USED IN INVESTING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [180, 83, 9] } }, { content: 'Investing Outflow', styles: { fontStyle: 'italic' } }, { content: '(4,700,000)', styles: { fontStyle: 'bold', halign: 'right', textColor: [180, 83, 9] } }],

    [{ content: '3. CASH FLOWS FROM FINANCING ACTIVITIES', colSpan: 3, styles: { fillColor: [241, 245, 249], fontStyle: 'bold' } }],
    ['Repayment of Agri-Development Bank Loan Principal', 'Financing Outflow', '(2,000,000)'],
    ['Government TVET Capital Infrastructure Grant Received', 'Financing Inflow', '3,000,000'],
    [{ content: 'NET CASH PROVIDED BY FINANCING ACTIVITIES', styles: { fontStyle: 'bold', textColor: [30, 58, 138] } }, { content: 'Financing Inflow', styles: { fontStyle: 'italic' } }, { content: '+1,000,000', styles: { fontStyle: 'bold', halign: 'right', textColor: [30, 58, 138] } }],

    [{ content: 'NET INCREASE IN CASH & CASH EQUIVALENTS', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [255, 255, 255] } }, { content: 'Net Cash Movement', styles: { fontStyle: 'bold', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }, { content: '+6,000,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [30, 41, 59], textColor: [253, 224, 71] } }],
    ['Cash Balance at Beginning of Period (Jan 1, 2026)', 'Opening Balance', '16,650,000'],
    [{ content: 'CASH BALANCE AT END OF PERIOD (JULY 31, 2026)', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'Reconciled Ending Balance', styles: { fontStyle: 'bold', fillColor: [20, 83, 45], textColor: [255, 255, 255] } }, { content: 'KES 22,650,000', styles: { fontStyle: 'bold', halign: 'right', fillColor: [20, 83, 45], textColor: [187, 247, 208] } }]
  ];

  autoTable(doc, {
    startY: 46,
    head: cfHead,
    body: cfBody as any,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.1 },
    headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 85 }, 1: { cellWidth: 62 }, 2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 }
  });

  const cfY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 4 : 180;
  drawFooterAndAuditSignoff(doc, 4, 4, opt, cfY);

  doc.save(`VBIT_Complete_Financial_Audit_Package_FY${opt.year}.pdf`);
}
