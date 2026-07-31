// Empty Seed Data Schema for VBIT School of Coffee & Agribusiness Database
// User requested starting with 0 static records so data can be added one by one.

export const seedUsers = [
  {
    email: 'superadmin@vbit.ac.ke',
    password: 'password123',
    name: 'Dr. Kelvin Muichu',
    role: 'Super Admin',
    phone: '+254 722 100 200',
    department: 'Executive Director',
    studentRegNo: '',
    status: 'Active'
  },
  {
    email: 'principal@vbit.ac.ke',
    password: 'password123',
    name: 'Ms Violet ChepKoech',
    role: 'Principal',
    phone: '+254 722 102 938',
    department: 'Executive Administration',
    studentRegNo: '',
    status: 'Active'
  },
  {
    email: 'bursar@vbit.ac.ke',
    password: 'password123',
    name: 'David Kiprop',
    role: 'Finance Officer',
    phone: '+254 711 883 294',
    department: 'Finance & Revenue',
    studentRegNo: '',
    status: 'Active'
  },
  {
    email: 'lecturer@vbit.ac.ke',
    password: 'password123',
    name: 'Eng. Wanjiru Mwangi',
    role: 'Head of Department',
    phone: '+254 733 492 811',
    department: 'Coffee Technology & Agronomy',
    studentRegNo: '',
    status: 'Active'
  },
  {
    email: 'student@vbit.ac.ke',
    password: 'password123',
    name: 'Faith Mutua',
    role: 'Student',
    phone: '+254 745 612 003',
    department: 'Coffee Technology & Agronomy',
    studentRegNo: 'VBIT/CFT/2025/0001',
    status: 'Active'
  }
];

export const seedStudents: any[] = [];
export const seedAdmissions: any[] = [];
export const seedNurseryBatches: any[] = [];
export const seedCuppingRecords: any[] = [];
export const seedAgriFarmRecords: any[] = [];
export const seedFeeInvoices: any[] = [];
export const seedTransactions: any[] = [];
export const seedAttendance: any[] = [];
export const seedExams: any[] = [];
export const seedAuditLogs: any[] = [];
export const seedVBITCourses: any[] = [
  {
    id: 'crs-barista',
    code: 'BAR',
    title: 'Coffee Barista skills',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'Professional espresso extraction, milk steaming & texturing, latte art, coffee grinding & commercial machine maintenance.',
    assignedTeachers: ['Eng. Wanjiru Mwangi'],
    requirements: ['Two long sleeved shirts for Baristas (Branding in school)', 'Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-agripreneur',
    code: 'AGP',
    title: 'Agripreneurship',
    duration: '8 weeks',
    tuitionFee: 40000,
    materialsFee: 20000,
    totalFee: 60000,
    description: 'Agribusiness planning, farm financial management, agricultural value chains & market linkages.',
    assignedTeachers: ['Eng. Wanjiru Mwangi'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-agronomy',
    code: 'CAG',
    title: 'Coffee Agronomy',
    duration: '8 weeks',
    tuitionFee: 60000,
    materialsFee: 20000,
    totalFee: 80000,
    description: 'Coffee bush establishment, soil health, integrated pest & disease management, pruning & harvesting techniques.',
    assignedTeachers: ['Eng. Wanjiru Mwangi'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-cupping',
    code: 'CCT',
    title: 'Coffee cupping and technology',
    duration: '12 weeks',
    tuitionFee: 90000,
    materialsFee: 40000,
    totalFee: 130000,
    description: 'SCA protocol cupping, sensory evaluation, green coffee grading, moisture analysis & wet/dry processing technology.',
    assignedTeachers: ['Grace Ochieng'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-roasting',
    code: 'CFR',
    title: 'Coffee Roasting',
    duration: '8 weeks',
    tuitionFee: 60000,
    materialsFee: 20000,
    totalFee: 80000,
    description: 'Roast profiles, drum & air roaster operation, bean thermodynamics, color analysis & specialty blend creation.',
    assignedTeachers: ['Grace Ochieng'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-mixology',
    code: 'MC',
    title: 'Mixology',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'Craft beverage preparation, mocktails & cocktail crafting, coffee-infused beverages, bar management & flair skills.',
    assignedTeachers: ['Eng. Wanjiru Mwangi'],
    requirements: ['Black Apron for mixologists (Branding in school)', 'Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-ai-coffee',
    code: 'AIC',
    title: 'Certificate in Ai in coffee industry',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'Artificial Intelligence applications in coffee farming, computer vision bean sorting, yield prediction & smart roasting.',
    assignedTeachers: ['Eng. Wanjiru Mwangi'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-cert-coop',
    code: 'CCM',
    title: 'Certificate in Co-operative Management',
    duration: 'One year',
    tuitionFee: 135000,
    materialsFee: 0,
    totalFee: 135000,
    description: 'Management of coffee farmer co-operatives, SACCO operations, governance, accounting & member relations. (KES 45,000 per semester)',
    assignedTeachers: ['Ms Violet ChepKoech'],
    requirements: ['TVET CDACC Examination fees payable during booking', 'One ream Printing papers', 'One ream of full scaps']
  },
  {
    id: 'crs-dip-coop',
    code: 'DCM',
    title: 'Diploma in Co-operative Management',
    duration: 'Two years',
    tuitionFee: 270000,
    materialsFee: 0,
    totalFee: 270000,
    description: 'Advanced leadership, financial audit, strategic planning & legal framework for agricultural co-operative societies. (KES 45,000 per semester)',
    assignedTeachers: ['Ms Violet ChepKoech'],
    requirements: ['TVET CDACC Examination fees payable during booking', 'One ream Printing papers', 'One ream of full scaps']
  }
];
export const seedTeachers: any[] = [];
export const seedCourseNotes: any[] = [];
export const seedCourseAssessments: any[] = [];
export const seedFinanceBankAccounts: any[] = [
  {
    id: 'BANK-01',
    name: 'Main Operating Account',
    provider: 'Bank',
    accountNumber: '1100223344',
    glCode: '1120',
    openingBalance: 0,
    currentBalance: 605000,
    isActive: true,
    type: 'Bank'
  },
  {
    id: 'CASH-01',
    name: 'Cash on Hand',
    provider: 'Cashier',
    accountNumber: 'CASH-MAIN-01',
    glCode: '1100',
    openingBalance: 0,
    currentBalance: 0,
    isActive: true,
    type: 'Cash'
  },
  {
    id: 'PETTY-01',
    name: 'Petty Cash',
    provider: 'Cashier',
    accountNumber: 'PETTY-BOX-01',
    glCode: '1110',
    openingBalance: 50000,
    currentBalance: 50000,
    isActive: true,
    type: 'PettyCash'
  }
];

export const seedFinanceLedgerCOA: any[] = [
  { code: '1100', name: 'Cash on Hand', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1110', name: 'Petty Cash', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1120', name: 'Bank Account', class: 'Asset', debits: 620000, credits: 15000, normalBalance: 'Debit' },
  { code: '1130', name: 'Student Fee Debtors', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1140', name: 'Staff Debtors', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1150', name: 'Prepayments', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1160', name: 'Inventory', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1170', name: 'Fixed Assets at Cost', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1180', name: 'Accumulated Depreciation', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2100', name: 'Accounts Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2110', name: 'Accrued Expenses', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2120', name: 'PAYE Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2130', name: 'SHIF Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2140', name: 'NSSF Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2150', name: 'Housing Levy Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2160', name: 'VAT Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2170', name: 'Deferred Income', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '3100', name: 'Accumulated Fund', class: 'Equity', debits: 0, credits: 500000, normalBalance: 'Credit' },
  { code: '3110', name: 'Current Year Surplus', class: 'Equity', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '3120', name: 'Capital Grants', class: 'Equity', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4100', name: 'Tuition Fees', class: 'Revenue', debits: 0, credits: 120000, normalBalance: 'Credit' },
  { code: '4110', name: 'Registration Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4120', name: 'Examination Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4130', name: 'Graduation Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4140', name: 'Coffee Training Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4150', name: 'Agribusiness Training', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4160', name: 'Consultancy Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4170', name: 'Farm Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4180', name: 'Hostel Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4190', name: 'Donations and Grants', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4200', name: 'Other Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '5100', name: 'Salaries', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5110', name: 'Wages', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5120', name: 'Allowances', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5200', name: 'Training Materials', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5210', name: 'Examination Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5220', name: 'Student Practical Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5300', name: 'Office Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5310', name: 'Printing and Stationery', class: 'Expense', debits: 15000, credits: 0, normalBalance: 'Debit' },
  { code: '5320', name: 'Telephone', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5330', name: 'Internet', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5340', name: 'Electricity', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5350', name: 'Water', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5360', name: 'Security', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5370', name: 'Cleaning', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5400', name: 'Repairs and Maintenance', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5410', name: 'Transport', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5420', name: 'Fuel', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5430', name: 'Insurance', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5440', name: 'Marketing', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5500', name: 'Bank Charges', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5510', name: 'Interest Expense', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5600', name: 'Depreciation Expense', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' }
];
export const seedFinanceMonthlyData2026: any[] = [];
export const seedFinanceMonthlyData2025: any[] = [];
