import mongoose, { Schema } from 'mongoose';
import { mongooseUserScopePlugin } from '../../src/utils/mongoMiddleware';

// 1. Users & Security
const userSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, default: 'Student', index: true },
    phone: { type: String, default: '+254 700 000 000' },
    department: { type: String, default: 'Coffee & Agribusiness' },
    studentRegNo: { type: String, default: '', index: true },
    status: { type: String, enum: ['Active', 'Inactive', 'On Leave'], default: 'Active' },
    consentGiven: { type: Boolean, default: true },
    consentAt: { type: Date, default: Date.now },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// 2. Role Permissions Customization
const rolePermissionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    role: { type: String, required: true, unique: true, index: true },
    permissions: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

// 3. Students & Guardians
const studentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    regNo: { type: String, required: true, unique: true, trim: true, index: true },
    fullName: { type: String, required: true, trim: true, index: true },
    cohort: { type: String, default: '2026 Intake', index: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Female' },
    nationalId: { type: String, trim: true, index: true },
    phone: { type: String, default: '' },
    email: { type: String, lowercase: true, trim: true, index: true },
    dateOfBirth: { type: String, default: '' },
    cbetLevel: { type: String, required: true },
    program: { type: String, required: true, index: true },
    department: { type: String, default: 'Coffee Technology & Agronomy', index: true },
    semester: { type: String, default: 'Year 1 - Semester 1' },
    status: {
      type: String,
      enum: ['Active', 'Suspended', 'Expelled', 'Graduated', 'Transferred', 'Alumni'],
      default: 'Active',
      index: true,
    },
    totalFees: { type: Number, default: 0, min: 0 },
    paidFees: { type: Number, default: 0, min: 0 },
    feeBalance: { type: Number, default: 0 },
    gpa: { type: Number, default: 0, min: 0, max: 4 },
    photoUrl: { type: String, default: '' },
    guardianName: { type: String, default: '' },
    guardianPhone: { type: String, default: '' },
    medicalConditions: { type: String, default: 'None' },
    admissionDate: { type: String, default: '' },
    qrCodeData: { type: String, default: '' },
    assignedCourses: { type: [String], default: [] },
  },
  { timestamps: true }
);
studentSchema.index({ fullName: 'text', regNo: 'text', email: 'text', program: 'text' });

// 4. Admissions & Applications
const admissionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    appNumber: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true },
    nationalId: { type: String, required: true, index: true },
    cbetLevel: { type: String, required: true },
    program: { type: String, required: true },
    kcseGrade: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Interview Scheduled', 'Accepted', 'Enrolled', 'Rejected'],
      default: 'Submitted',
      index: true,
    },
    applicationFeePaid: { type: Boolean, default: false },
    mpesaReceipt: { type: String, default: '' },
    appliedDate: { type: String, default: '' },
    interviewDate: { type: String },
    notes: { type: String },
    enrolledStudentId: { type: String },
  },
  { timestamps: true }
);

// 5. Departments, Courses, Units, Teachers, Cohorts, Timetables
const departmentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    headOfDepartment: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const courseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    code: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, index: true },
    department: { type: String, default: 'Coffee Technology & Agronomy' },
    cbetLevel: { type: String, default: 'Level 5 (Craft Certificate)' },
    duration: { type: String, required: true },
    tuitionFee: { type: Number, required: true, min: 0 },
    materialsFee: { type: Number, default: 0, min: 0 },
    totalFee: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    assignedTeachers: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
  },
  { timestamps: true }
);

const unitSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    unitCode: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    courseCode: { type: String, required: true, index: true },
    cbetLevel: { type: String, default: 'Level 6 (Diploma)' },
    creditHours: { type: Number, default: 40 },
    catMax: { type: Number, default: 30 },
    practicalMax: { type: Number, default: 40 },
    examMax: { type: Number, default: 30 },
    passThreshold: { type: Number, default: 50 },
  },
  { timestamps: true }
);

const teacherSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    fullName: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    department: { type: String, required: true },
    qualification: { type: String, default: '' },
    assignedCourses: { type: [String], default: [] },
    status: { type: String, enum: ['Active', 'On Leave'], default: 'Active' },
    joinedDate: { type: String, default: '' },
  },
  { timestamps: true }
);

const cohortEnrollmentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    regNo: { type: String, required: true, index: true },
    courseCode: { type: String, required: true, index: true },
    courseTitle: { type: String, required: true },
    cohort: { type: String, required: true },
    semester: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Completed', 'Deferred'], default: 'Active' },
  },
  { timestamps: true }
);

const timetableSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    courseTitle: { type: String, required: true, index: true },
    unitCode: { type: String, required: true },
    unitTitle: { type: String, required: true },
    trainerName: { type: String, required: true },
    dayOfWeek: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    venue: { type: String, default: 'Lecture Hall A' },
  },
  { timestamps: true }
);

// 6. LMS, Attendance & CBET Assessments
const courseNoteSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    courseTitle: { type: String, required: true, index: true },
    unitCode: { type: String, default: '' },
    title: { type: String, required: true },
    moduleTopic: { type: String, required: true },
    authorName: { type: String, required: true },
    authorEmail: { type: String, required: true },
    content: { type: String, required: true },
    attachmentUrl: { type: String },
    fileType: { type: String, enum: ['PDF', 'Video', 'Document', 'Slide Deck'], default: 'Document' },
    createdDate: { type: String, required: true },
  },
  { timestamps: true }
);

const courseAssessmentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    courseTitle: { type: String, required: true, index: true },
    unitCode: { type: String, default: '' },
    title: { type: String, required: true },
    type: { type: String, enum: ['CAT', 'Practical Assessment', 'Quiz', 'Final Exam'], default: 'CAT' },
    totalScore: { type: Number, required: true, min: 1 },
    dueDate: { type: String, required: true },
    instructions: { type: String, default: '' },
    trainerName: { type: String, required: true },
    trainerEmail: { type: String, required: true },
    createdDate: { type: String, required: true },
    questions: { type: [Schema.Types.Mixed], default: [] },
    submissionsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const attendanceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    regNo: { type: String, required: true, index: true },
    unitCode: { type: String, required: true, index: true },
    unitTitle: { type: String, required: true },
    date: { type: String, required: true, index: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['Present', 'Absent', 'Late', 'Excused'], default: 'Present' },
    verifiedBy: { type: String, default: 'Manual Rollcall' },
  },
  { timestamps: true }
);

const examResultSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    regNo: { type: String, required: true, index: true },
    unitCode: { type: String, required: true, index: true },
    unitTitle: { type: String, required: true },
    cbetLevel: { type: String, required: true },
    catScore: { type: Number, required: true, min: 0 },
    practicalScore: { type: Number, required: true, min: 0 },
    finalExamScore: { type: Number, required: true, min: 0 },
    totalScore: { type: Number, required: true, min: 0, max: 100 },
    cbetGrade: { type: String, enum: ['Competent (C)', 'Not Yet Competent (NYC)'], required: true },
    attemptNumber: { type: Number, default: 1 },
    assessorFeedback: { type: String, default: '' },
    moderatedBy: { type: String, default: '' },
    status: { type: String, enum: ['Draft', 'Approved', 'Published'], default: 'Published' },
  },
  { timestamps: true }
);

// 7. Fee Structures, Invoices & Payment Transactions
const feeStructureSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    courseCode: { type: String, required: true, index: true },
    courseTitle: { type: String, required: true },
    semester: { type: String, required: true },
    tuitionAmount: { type: Number, required: true, min: 0 },
    materialsAmount: { type: Number, default: 0, min: 0 },
    examAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const feeInvoiceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    invoiceNo: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    regNo: { type: String, required: true, index: true },
    semester: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    balance: { type: Number, required: true, min: 0 },
    dueDate: { type: String, required: true },
    status: { type: String, enum: ['Paid', 'Partial', 'Overdue'], default: 'Overdue', index: true },
    items: { type: [{ description: String, cost: Number }], default: [] },
    journalEntryId: { type: String },
  },
  { timestamps: true }
);

const paymentTransactionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    receiptNo: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, index: true },
    studentName: { type: String, required: true },
    regNo: { type: String, index: true },
    invoiceId: { type: String, index: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['M-Pesa STK', 'Bank Transfer', 'Airtel Money', 'Cash', 'Stripe'],
      default: 'M-Pesa STK',
    },
    transactionRef: { type: String, required: true, unique: true, index: true },
    checkoutRequestId: { type: String, sparse: true, unique: true, index: true },
    merchantRequestId: { type: String },
    phoneNumber: { type: String, default: '' },
    date: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'Pending', 'Failed', 'Cancelled'], default: 'Pending', index: true },
    failureReason: { type: String },
    journalEntryId: { type: String },
    callbackPayload: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// 8. Double-Entry Accounting & Finance Operations
const chartOfAccountSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    class: { type: String, enum: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], required: true, index: true },
    subCategory: { type: String, default: 'General' },
    normalBalance: { type: String, enum: ['Debit', 'Credit'], required: true },
    debitsCents: { type: Number, default: 0 },
    creditsCents: { type: Number, default: 0 },
    debits: { type: Number, default: 0 },
    credits: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const journalLineSchema = new Schema(
  {
    accountCode: { type: String, required: true },
    accountName: { type: String, required: true },
    debitCents: { type: Number, required: true, min: 0 },
    creditCents: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const journalEntrySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    jvNo: { type: String, required: true, unique: true, index: true },
    reference: { type: String, required: true, unique: true, index: true },
    date: { type: String, required: true, index: true },
    period: { type: String, required: true, index: true }, // e.g. '2026-07'
    particulars: { type: String, required: true },
    sourceModule: { type: String, default: 'General Ledger' },
    sourceRecordId: { type: String },
    lines: { type: [journalLineSchema], required: true },
    drAccount: { type: String, required: true },
    crAccount: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    amountCents: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['draft', 'posted', 'reversed', 'voided'], default: 'posted', index: true },
    postedBy: { type: String, required: true },
    reversedFromId: { type: String },
    reversalEntryId: { type: String },
    reversalReason: { type: String },
  },
  { timestamps: true }
);

const bankAccountSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    provider: { type: String, required: true },
    accountNumber: { type: String, required: true, unique: true },
    glCode: { type: String, required: true, index: true },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    openingBalanceCents: { type: Number, default: 0 },
    currentBalanceCents: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    type: { type: String, enum: ['Bank', 'Cash', 'PettyCash', 'MPesa'], default: 'Bank' },
  },
  { timestamps: true }
);

const bankReconciliationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    bankAccountId: { type: String, required: true, index: true },
    statementDate: { type: String, required: true },
    reference: { type: String, required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    direction: { type: String, enum: ['Inflow', 'Outflow'], required: true },
    matchedJournalId: { type: String },
    status: { type: String, enum: ['Matched', 'Unreconciled', 'Disputed'], default: 'Unreconciled' },
    reconciledBy: { type: String },
  },
  { timestamps: true }
);

const pettyCashVoucherSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    voucherNo: { type: String, required: true, unique: true },
    date: { type: String, required: true },
    payee: { type: String, required: true },
    department: { type: String, required: true },
    category: { type: String, required: true },
    expenseGlCode: { type: String, default: '5300' },
    amount: { type: Number, required: true, min: 0 },
    particulars: { type: String, required: true },
    approvedBy: { type: String, default: 'Pending Approval' },
    status: {
      type: String,
      enum: ['Pending Approval', 'Approved & Paid', 'Replenished', 'Rejected'],
      default: 'Pending Approval',
    },
    receiptAttached: { type: Boolean, default: false },
    journalEntryId: { type: String },
  },
  { timestamps: true }
);

const pettyCashReplenishmentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    replenishNo: { type: String, required: true, unique: true },
    date: { type: String, required: true },
    sourceAccount: { type: String, required: true },
    sourceGlCode: { type: String, default: '1120' },
    amount: { type: Number, required: true, min: 0 },
    approvedBy: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'Pending Bank Withdrawal'], default: 'Completed' },
    journalRef: { type: String, required: true },
    journalEntryId: { type: String },
  },
  { timestamps: true }
);

const supplierBillSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    billNo: { type: String, required: true, unique: true },
    vendor: { type: String, required: true },
    vendorPin: { type: String, default: '' },
    category: { type: String, required: true },
    expenseGlCode: { type: String, default: '5200' },
    subtotal: { type: Number, required: true, min: 0 },
    vatAmount: { type: Number, default: 0, min: 0 },
    whtAmount: { type: Number, default: 0, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    date: { type: String, required: true },
    dueDate: { type: String, required: true },
    status: { type: String, enum: ['Pending Payment', 'Paid', 'Voided'], default: 'Pending Payment' },
    paymentRef: { type: String },
    journalEntryId: { type: String },
    paymentJournalId: { type: String },
  },
  { timestamps: true }
);

const budgetAllocationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    fiscalYear: { type: String, required: true, index: true },
    department: { type: String, required: true },
    accountCode: { type: String, required: true },
    accountName: { type: String, required: true },
    allocatedAmount: { type: Number, required: true, min: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const fixedAssetSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    assetTag: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    department: { type: String, required: true },
    purchaseDate: { type: String, required: true },
    initialCost: { type: Number, required: true, min: 0 },
    salvageValue: { type: Number, default: 0, min: 0 },
    usefulLifeYears: { type: Number, required: true, min: 1 },
    depreciationMethod: {
      type: String,
      enum: ['Straight-Line', 'Declining Balance (150%)', 'Declining Balance (200%)'],
      default: 'Straight-Line',
    },
    accumulatedDepreciationPosted: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// 9. HR, Payroll, Leave, Inventory, Library, Hostels
const staffMemberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    employeeNo: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    designation: { type: String, required: true },
    department: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'On Leave', 'Suspended'], default: 'Active' },
    basicSalary: { type: Number, required: true, min: 0 },
    leaveBalance: { type: Number, default: 21 },
  },
  { timestamps: true }
);

const payrollRecordSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    payrollNo: { type: String, required: true, unique: true },
    period: { type: String, required: true, index: true },
    staffId: { type: String, required: true, index: true },
    staffName: { type: String, required: true },
    employeeNo: { type: String, required: true },
    grossPay: { type: Number, required: true, min: 0 },
    paye: { type: Number, required: true, min: 0 },
    nssf: { type: Number, required: true, min: 0 },
    shif: { type: Number, required: true, min: 0 },
    housingLevy: { type: Number, required: true, min: 0 },
    netPay: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Draft', 'Approved', 'Paid'], default: 'Paid' },
    journalEntryId: { type: String },
  },
  { timestamps: true }
);

const leaveRequestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    staffId: { type: String, required: true, index: true },
    staffName: { type: String, required: true },
    empNo: { type: String, required: true },
    type: { type: String, required: true },
    days: { type: Number, required: true, min: 1 },
    startDate: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reviewedBy: { type: String },
  },
  { timestamps: true }
);

const inventoryItemSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true },
    unitCost: { type: Number, required: true, min: 0 },
    reorderLevel: { type: Number, default: 10 },
  },
  { timestamps: true }
);

const libraryBookSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    isbn: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
    rackLocation: { type: String, default: 'Main Library' },
  },
  { timestamps: true }
);

const libraryBorrowingSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    bookId: { type: String, required: true, index: true },
    bookTitle: { type: String, required: true },
    borrowerId: { type: String, required: true, index: true },
    borrowerName: { type: String, required: true },
    borrowedAt: { type: String, required: true },
    dueDate: { type: String, required: true },
    returnedAt: { type: String },
    status: { type: String, enum: ['Borrowed', 'Returned', 'Overdue'], default: 'Borrowed' },
  },
  { timestamps: true }
);

const hostelRoomSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    block: { type: String, required: true },
    roomNumber: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true, min: 1 },
    occupied: { type: Number, default: 0, min: 0 },
    occupants: { type: [String], default: [] },
    feePerSemester: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Available', 'Full', 'Under Maintenance'], default: 'Available' },
  },
  { timestamps: true }
);

// 10. Coffee & Agribusiness Modules
const nurseryBatchSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    batchCode: { type: String, required: true, unique: true },
    variety: { type: String, required: true },
    seedCount: { type: Number, required: true, min: 0 },
    pottedCount: { type: Number, default: 0, min: 0 },
    germinationRate: { type: Number, default: 0, min: 0, max: 100 },
    plantingDate: { type: String, required: true },
    status: { type: String, required: true },
    soilPh: { type: Number, default: 5.8 },
    pestControlNotes: { type: String, default: '' },
    inCharge: { type: String, required: true },
    unitValuation: { type: Number, default: 120 },
  },
  { timestamps: true }
);

const agriFarmRecordSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    cropOrLivestock: { type: String, required: true },
    plotName: { type: String, required: true },
    sizeAcres: { type: Number, required: true, min: 0 },
    plantingOrStartMonth: { type: String, required: true },
    expectedHarvestDate: { type: String, required: true },
    estimatedYieldKg: { type: Number, default: 0 },
    irrigationType: { type: String, required: true },
    soilPh: { type: Number, default: 6.0 },
    temperatureC: { type: Number, default: 22 },
    moisturePercent: { type: Number, default: 65 },
  },
  { timestamps: true }
);

const cuppingRecordSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    lotNumber: { type: String, required: true, unique: true },
    harvestDate: { type: String, required: true },
    farmBlock: { type: String, required: true },
    freshCherryKg: { type: Number, required: true, min: 0 },
    parchmentGrade: { type: String, required: true },
    millingYieldPercent: { type: Number, default: 20 },
    roastProfile: { type: String, required: true },
    fragranceScore: { type: Number, required: true, min: 0, max: 10 },
    flavorScore: { type: Number, required: true, min: 0, max: 10 },
    acidityScore: { type: Number, required: true, min: 0, max: 10 },
    bodyScore: { type: Number, required: true, min: 0, max: 10 },
    balanceScore: { type: Number, required: true, min: 0, max: 10 },
    scaTotalScore: { type: Number, required: true, min: 0, max: 100 },
    cupperNotes: { type: String, default: '' },
    graderName: { type: String, required: true },
  },
  { timestamps: true }
);

// 11. Notifications, Communications, Audit Logs, Documents
const notificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['fee', 'academic', 'cupping', 'system', 'admission'], default: 'system' },
    timestamp: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const messageLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    channel: { type: String, enum: ['SMS', 'Email'], required: true },
    recipientGroup: { type: String, required: true },
    recipientsCount: { type: Number, default: 0 },
    subject: { type: String },
    body: { type: String, required: true },
    provider: { type: String, required: true },
    status: { type: String, enum: ['Sent', 'Queued', 'Failed', 'Unconfigured'], required: true },
    providerResponse: { type: String },
    sentBy: { type: String, required: true },
  },
  { timestamps: true }
);

const auditLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    role: { type: String, required: true },
    action: { type: String, required: true },
    module: { type: String, required: true, index: true },
    timestamp: { type: String, required: true },
    ipAddress: { type: String, default: '127.0.0.1' },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

const storedDocumentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    ownerId: { type: String, required: true, index: true },
    category: { type: String, enum: ['student-photo', 'lms-note', 'receipt', 'general'], default: 'general' },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    storedFilename: { type: String, required: true },
    publicUrl: { type: String, required: true },
  },
  { timestamps: true }
);

const fieldReportSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    reporterName: { type: String, required: true },
    stationLocation: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ['Normal', 'High', 'Urgent'], default: 'Normal' },
    rawTranscript: { type: String, required: true },
    structuredReport: {
      summary: { type: String, default: '' },
      keyFindings: { type: [String], default: [] },
      actionRequired: { type: String, default: '' },
    },
    timestamp: { type: String, required: true },
  },
  { timestamps: true }
);

const userScopedDocumentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    user_id: { type: String, required: true, index: true },
    type: { type: String, enum: ['profile', 'assignment', 'mark', 'document'], required: true },
    title: { type: String, required: true },
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
userScopedDocumentSchema.plugin(mongooseUserScopePlugin, { userIdKey: 'user_id', allowAdminBypass: true });

// Legacy read-only migration reference model
const legacyAppDataSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
  },
  { strict: false, collection: 'appdatas' }
);

function model<T>(name: string, schema: Schema): mongoose.Model<T> {
  return (mongoose.models[name] as mongoose.Model<T>) || mongoose.model<T>(name, schema);
}

export const Models = {
  User: model('User', userSchema),
  RolePermission: model('RolePermission', rolePermissionSchema),
  Student: model('Student', studentSchema),
  Admission: model('Admission', admissionSchema),
  Department: model('Department', departmentSchema),
  Course: model('Course', courseSchema),
  Unit: model('Unit', unitSchema),
  Teacher: model('Teacher', teacherSchema),
  CohortEnrollment: model('CohortEnrollment', cohortEnrollmentSchema),
  Timetable: model('Timetable', timetableSchema),
  CourseNote: model('CourseNote', courseNoteSchema),
  CourseAssessment: model('CourseAssessment', courseAssessmentSchema),
  Attendance: model('Attendance', attendanceSchema),
  ExamResult: model('ExamResult', examResultSchema),
  FeeStructure: model('FeeStructure', feeStructureSchema),
  FeeInvoice: model('FeeInvoice', feeInvoiceSchema),
  PaymentTransaction: model('PaymentTransaction', paymentTransactionSchema),
  ChartOfAccount: model('ChartOfAccount', chartOfAccountSchema),
  JournalEntry: model('JournalEntry', journalEntrySchema),
  BankAccount: model('BankAccount', bankAccountSchema),
  BankReconciliation: model('BankReconciliation', bankReconciliationSchema),
  PettyCashVoucher: model('PettyCashVoucher', pettyCashVoucherSchema),
  PettyCashReplenishment: model('PettyCashReplenishment', pettyCashReplenishmentSchema),
  SupplierBill: model('SupplierBill', supplierBillSchema),
  BudgetAllocation: model('BudgetAllocation', budgetAllocationSchema),
  FixedAsset: model('FixedAsset', fixedAssetSchema),
  StaffMember: model('StaffMember', staffMemberSchema),
  PayrollRecord: model('PayrollRecord', payrollRecordSchema),
  LeaveRequest: model('LeaveRequest', leaveRequestSchema),
  InventoryItem: model('InventoryItem', inventoryItemSchema),
  LibraryBook: model('LibraryBook', libraryBookSchema),
  LibraryBorrowing: model('LibraryBorrowing', libraryBorrowingSchema),
  HostelRoom: model('HostelRoom', hostelRoomSchema),
  NurseryBatch: model('NurseryBatch', nurseryBatchSchema),
  AgriFarmRecord: model('AgriFarmRecord', agriFarmRecordSchema),
  CuppingRecord: model('CuppingRecord', cuppingRecordSchema),
  Notification: model('Notification', notificationSchema),
  MessageLog: model('MessageLog', messageLogSchema),
  AuditLog: model('AuditLog', auditLogSchema),
  StoredDocument: model('StoredDocument', storedDocumentSchema),
  FieldReport: model('FieldReport', fieldReportSchema),
  UserDocument: model('UserDocument', userScopedDocumentSchema),
  LegacyAppData: model('LegacyAppData', legacyAppDataSchema),
};
