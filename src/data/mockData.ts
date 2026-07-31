import {
  Student,
  AdmissionApplication,
  CoffeeNurseryBatch,
  CoffeeProcessingRecord,
  AgriFarmRecord,
  FeeInvoice,
  PaymentTransaction,
  AttendanceRecord,
  ExamResult,
  LMSCourse,
  LibraryBook,
  HostelRoom,
  AuditLog,
  NotificationItem,
  User,
  VBITCourse,
  Teacher,
  CourseNote,
  CourseAssessment
} from '../types';

export const initialUsers: User[] = [
  {
    id: 'usr-1',
    name: 'Ms Violet ChepKoech',
    email: 'principal@vbit.ac.ke',
    role: 'Principal',
    phone: '+254 722 102 938',
    department: 'Executive Administration',
    status: 'Active'
  },
  {
    id: 'usr-2',
    name: 'Eng. Wanjiru Mwangi',
    email: 'dean.coffee@vbit.ac.ke',
    role: 'Head of Department',
    phone: '+254 733 492 811',
    department: 'Coffee Technology & Agronomy',
    status: 'Active'
  },
  {
    id: 'usr-3',
    name: 'David Kiprop',
    email: 'finance@vbit.ac.ke',
    role: 'Finance Officer',
    phone: '+254 711 883 294',
    department: 'Finance & Revenue',
    status: 'Active'
  },
  {
    id: 'usr-4',
    name: 'Grace Ochieng',
    email: 'lab.tech@vbit.ac.ke',
    role: 'Lab Technician',
    phone: '+254 720 994 122',
    department: 'Coffee Cupping & Quality Lab',
    status: 'Active'
  },
  {
    id: 'usr-5',
    name: 'Faith Mutua',
    email: 'faith.mutua@student.vbit.ac.ke',
    role: 'Student',
    phone: '+254 745 612 003',
    department: 'Coffee Technology & Agronomy',
    status: 'Active'
  }
];

export const initialStudents: Student[] = [];
export const initialAdmissions: AdmissionApplication[] = [];
export const initialCoffeeNurseryBatches: CoffeeNurseryBatch[] = [];
export const initialCoffeeCuppingRecords: CoffeeProcessingRecord[] = [];
export const initialAgriFarmRecords: AgriFarmRecord[] = [];
export const initialFeeInvoices: FeeInvoice[] = [];
export const initialTransactions: PaymentTransaction[] = [];
export const initialAttendance: AttendanceRecord[] = [];
export const initialExams: ExamResult[] = [];
export const initialLmsCourses: LMSCourse[] = [];
export const initialLibraryBooks: LibraryBook[] = [];
export const initialHostelRooms: HostelRoom[] = [];
export const initialAuditLogs: AuditLog[] = [];
export const initialNotifications: NotificationItem[] = [];
export const initialInquiries: any[] = [];
export const initialVBITCourses: VBITCourse[] = [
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
export const initialTeachers: Teacher[] = [];
export const initialCourseNotes: CourseNote[] = [];
export const initialCourseAssessments: CourseAssessment[] = [];
