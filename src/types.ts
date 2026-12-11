export type UserRole =
  | 'Super Admin'
  | 'Principal'
  | 'Deputy Principal'
  | 'Registrar'
  | 'Admissions Officer'
  | 'Finance Officer'
  | 'Accountant'
  | 'Cashier'
  | 'Academic Registrar'
  | 'Dean'
  | 'Head of Department'
  | 'Trainer / Lecturer'
  | 'Exam Officer'
  | 'Lab Technician'
  | 'Library Staff'
  | 'ICT Administrator'
  | 'HR Officer'
  | 'Procurement Officer'
  | 'Student'
  | 'Parent / Guardian'
  | 'Sponsor'
  | 'Industry Partner'
  | 'Guest';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  department?: string;
  avatar?: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  studentRegNo?: string;
}

export type CBETLevel =
  | 'Level 4 (Artisan Certificate)'
  | 'Level 5 (Craft Certificate)'
  | 'Level 6 (Diploma)'
  | 'Level 7 (Higher Diploma)';

export interface Student {
  id: string;
  regNo: string;
  fullName: string;
  cohort?: string;
  gender: 'Male' | 'Female' | 'Other';
  nationalId: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  cbetLevel: CBETLevel;
  program: string;
  department: string;
  semester: string;
  status: 'Active' | 'Suspended' | 'Expelled' | 'Graduated' | 'Transferred' | 'Alumni';
  totalFees: number;
  paidFees: number;
  feeBalance: number;
  gpa: number;
  photoUrl: string;
  guardianName: string;
  guardianPhone: string;
  medicalConditions: string;
  admissionDate: string;
  qrCodeData: string;
  assignedCourses?: string[];
}

export interface AdmissionApplication {
  id: string;
  appNumber: string;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  cbetLevel: CBETLevel;
  program: string;
  kcseGrade: string;
  status: 'Submitted' | 'Under Review' | 'Interview Scheduled' | 'Accepted' | 'Enrolled' | 'Rejected';
  applicationFeePaid: boolean;
  mpesaReceipt?: string;
  appliedDate: string;
  interviewDate?: string;
  notes?: string;
}

export interface CoffeeNurseryBatch {
  id: string;
  batchCode: string;
  variety: 'Batian' | 'Ruiru 11' | 'SL28' | 'SL34' | 'Kent';
  seedCount: number;
  pottedCount: number;
  germinationRate: number; // percentage
  plantingDate: string;
  status: 'Germination' | 'Potting' | 'Hardening' | 'Ready for Transplanting' | 'Sold';
  soilPh: number;
  pestControlNotes: string;
  inCharge: string;
}

export interface CoffeeProcessingRecord {
  id: string;
  lotNumber: string;
  harvestDate: string;
  farmBlock: string;
  freshCherryKg: number;
  parchmentGrade: 'Grade AA' | 'Grade AB' | 'Grade PB' | 'Grade TT' | 'Grade C';
  millingYieldPercent: number;
  roastProfile: 'Light (Cinnamon)' | 'Medium (City+)' | 'Full City' | 'Dark (French)';
  fragranceScore: number; // max 10
  flavorScore: number; // max 10
  acidityScore: number; // max 10
  bodyScore: number; // max 10
  balanceScore: number; // max 10
  scaTotalScore: number; // out of 100
  cupperNotes: string;
  graderName: string;
}

export interface AgriFarmRecord {
  id: string;
  cropOrLivestock: string;
  plotName: string;
  sizeAcres: number;
  plantingOrStartMonth: string;
  expectedHarvestDate: string;
  estimatedYieldKg: number;
  irrigationType: 'Drip Irrigation' | 'Overhead Sprinkler' | 'Rainfed' | 'Hydroponic';
  soilPh: number;
  temperatureC: number;
  moisturePercent: number;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  studentName: string;
  regNo: string;
  semester: string;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: 'Paid' | 'Partial' | 'Overdue';
  items: { description: string; cost: number }[];
}

export interface PaymentTransaction {
  id: string;
  receiptNo: string;
  studentId: string;
  studentName: string;
  regNo: string;
  accountRef?: string;
  amount: number;
  paymentMethod: 'M-Pesa STK' | 'Bank Transfer' | 'Airtel Money' | 'Cash' | 'Stripe';
  transactionRef: string;
  checkoutRequestId?: string;
  phoneNumber?: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'Cancelled';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  regNo: string;
  unitCode: string;
  unitTitle: string;
  date: string;
  time: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  verifiedBy: 'QR Code Scanner' | 'Biometric Sensor' | 'Manual Rollcall';
}

export interface ExamResult {
  id: string;
  studentId: string;
  studentName: string;
  regNo: string;
  unitCode: string;
  unitTitle: string;
  cbetLevel: CBETLevel;
  catScore: number; // out of catMax (default 30)
  practicalScore: number; // out of practicalMax (default 40)
  finalExamScore: number; // out of examMax (default 30)
  catMax?: number;
  practicalMax?: number;
  examMax?: number;
  totalScore: number; // out of 100
  cbetGrade: 'Competent (C)' | 'Not Yet Competent (NYC)';
  attemptNumber?: number;
  feedback?: string;
}

export interface LMSCourse {
  id: string;
  unitCode: string;
  title: string;
  department: string;
  trainerName: string;
  modulesCount: number;
  enrolledStudentsCount: number;
  resources: { name: string; type: 'PDF' | 'Video' | 'Quiz' | 'Assignment'; url: string }[];
}

export interface VBITCourse {
  id: string;
  code: string;
  title: string;
  duration: string;
  tuitionFee: number;
  materialsFee: number;
  totalFee: number;
  description: string;
  assignedTeachers: string[]; // Names or IDs of teachers teaching this course
  requirements?: string[];
}

export interface Teacher {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  qualification: string;
  assignedCourses: string[]; // Array of VBIT course titles (A teacher can be assigned MORE THAN ONE course!)
  status: 'Active' | 'On Leave';
  joinedDate: string;
}

export interface CourseNote {
  id: string;
  courseTitle: string; // VBIT Course Title
  unitCode?: string;
  title: string;
  moduleTopic: string;
  authorName: string;
  authorEmail: string;
  content: string; // Note details / lecture summary
  attachmentUrl?: string;
  fileType: 'PDF' | 'Video' | 'Document' | 'Slide Deck';
  createdDate: string;
}

export interface AssessmentQuestion {
  id: string;
  questionText: string;
  type: 'multiple-choice' | 'short-answer' | 'practical';
  options?: string[];
  correctAnswer?: string;
  marks: number;
}

export interface CourseAssessment {
  id: string;
  courseTitle: string; // VBIT Course Title
  unitCode?: string;
  title: string;
  type: 'CAT' | 'Practical Assessment' | 'Quiz' | 'Final Exam';
  totalScore: number;
  dueDate: string;
  instructions: string;
  trainerName: string;
  trainerEmail: string;
  createdDate: string;
  questions?: AssessmentQuestion[];
  submissionsCount?: number;
}

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: 'Coffee Agronomy' | 'Agribusiness & Finance' | 'Cupping & Sensory' | 'Food Technology' | 'General TVET';
  totalCopies: number;
  availableCopies: number;
  rackLocation: string;
}

export interface HostelRoom {
  id: string;
  block: string;
  roomNumber: string;
  capacity: number;
  occupied: number;
  feePerSemester: number;
  status: 'Available' | 'Full' | 'Under Maintenance';
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  module: string;
  timestamp: string;
  ipAddress: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'fee' | 'academic' | 'cupping' | 'system' | 'admission';
  timestamp: string;
  read: boolean;
}
