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
    name: 'Dr. Ephraim Njoroge',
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

export const initialStudents: Student[] = [
  {
    id: 'std-101',
    regNo: 'VBIT/CFT/2025/0014',
    fullName: 'Faith Mutua',
    gender: 'Female',
    nationalId: '38920194',
    phone: '+254 745 612 003',
    email: 'faith.mutua@student.vbit.ac.ke',
    dateOfBirth: '2003-05-14',
    cbetLevel: 'Level 6 (Diploma)',
    program: 'Diploma in Coffee Technology & Processing',
    department: 'Coffee Technology & Agronomy',
    semester: 'Year 2 - Semester 1',
    status: 'Active',
    totalFees: 68000,
    paidFees: 68000,
    feeBalance: 0,
    gpa: 3.82,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    guardianName: 'Peter Mutua',
    guardianPhone: '+254 722 419 800',
    medicalConditions: 'None reported',
    admissionDate: '2024-01-15',
    qrCodeData: 'VBIT-STD-101-FAITH-MUTUA-LEVEL6'
  },
  {
    id: 'std-102',
    regNo: 'VBIT/AGB/2025/0029',
    fullName: 'Brian Cheruiyot',
    gender: 'Male',
    nationalId: '39012841',
    phone: '+254 712 990 481',
    email: 'brian.cheruiyot@student.vbit.ac.ke',
    dateOfBirth: '2002-11-20',
    cbetLevel: 'Level 6 (Diploma)',
    program: 'Diploma in Agribusiness & Value Chain Management',
    department: 'Agribusiness Management',
    semester: 'Year 2 - Semester 2',
    status: 'Active',
    totalFees: 62000,
    paidFees: 45000,
    feeBalance: 17000,
    gpa: 3.55,
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
    guardianName: 'Sarah Cheruiyot',
    guardianPhone: '+254 710 339 211',
    medicalConditions: 'Asthma (Carries Inhaler)',
    admissionDate: '2024-01-15',
    qrCodeData: 'VBIT-STD-102-BRIAN-CHERUIYOT-LEVEL6'
  },
  {
    id: 'std-103',
    regNo: 'VBIT/CFR/2025/0088',
    fullName: 'Joy Wambui Ndung\'u',
    gender: 'Female',
    nationalId: '39410293',
    phone: '+254 798 123 456',
    email: 'joy.wambui@student.vbit.ac.ke',
    dateOfBirth: '2004-03-09',
    cbetLevel: 'Level 5 (Craft Certificate)',
    program: 'Craft Certificate in Coffee Roasting & Cupping',
    department: 'Coffee Technology & Agronomy',
    semester: 'Year 1 - Semester 2',
    status: 'Active',
    totalFees: 48000,
    paidFees: 48000,
    feeBalance: 0,
    gpa: 3.91,
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
    guardianName: 'Samuel Ndung\'u',
    guardianPhone: '+254 721 884 920',
    medicalConditions: 'None',
    admissionDate: '2024-09-02',
    qrCodeData: 'VBIT-STD-103-JOY-WAMBUI-LEVEL5'
  },
  {
    id: 'std-104',
    regNo: 'VBIT/AGR/2025/0104',
    fullName: 'Emmanuel Otieno',
    gender: 'Male',
    nationalId: '38192039',
    phone: '+254 701 445 921',
    email: 'emmanuel.otieno@student.vbit.ac.ke',
    dateOfBirth: '2001-08-30',
    cbetLevel: 'Level 4 (Artisan Certificate)',
    program: 'Artisan Certificate in Sustainable Crop Production',
    department: 'Agricultural Science',
    semester: 'Year 1 - Semester 1',
    status: 'Active',
    totalFees: 38000,
    paidFees: 20000,
    feeBalance: 18000,
    gpa: 3.20,
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
    guardianName: 'Grace Otieno',
    guardianPhone: '+254 733 901 223',
    medicalConditions: 'None',
    admissionDate: '2025-01-10',
    qrCodeData: 'VBIT-STD-104-EMMANUEL-OTIENO-LEVEL4'
  }
];

export const initialAdmissions: AdmissionApplication[] = [
  {
    id: 'adm-001',
    appNumber: 'APP-2026-0812',
    fullName: 'Mercy Jebet',
    email: 'mercy.jebet@gmail.com',
    phone: '+254 722 819 029',
    nationalId: '40192831',
    cbetLevel: 'Level 6 (Diploma)',
    program: 'Diploma in Coffee Technology & Processing',
    kcseGrade: 'C+ (Mean Grade)',
    status: 'Accepted',
    applicationFeePaid: true,
    mpesaReceipt: 'QK89123841',
    appliedDate: '2026-06-12',
    interviewDate: '2026-06-20',
    notes: 'Exhibits strong interest in specialty coffee wet-milling and SCA grading.'
  },
  {
    id: 'adm-002',
    appNumber: 'APP-2026-0899',
    fullName: 'Kevin Kamau',
    email: 'kevin.kamau@yahoo.com',
    phone: '+254 711 029 384',
    nationalId: '40281920',
    cbetLevel: 'Level 5 (Craft Certificate)',
    program: 'Craft Certificate in Agribusiness Extension',
    kcseGrade: 'C- (Mean Grade)',
    status: 'Interview Scheduled',
    applicationFeePaid: true,
    mpesaReceipt: 'QK99281720',
    appliedDate: '2026-07-01',
    interviewDate: '2026-07-25',
    notes: 'Practical background in family coffee farm in Kiambu.'
  }
];

export const initialCoffeeNurseryBatches: CoffeeNurseryBatch[] = [
  {
    id: 'cnb-01',
    batchCode: 'NUR-BAT-2026-A1',
    variety: 'Batian',
    seedCount: 15000,
    pottedCount: 14200,
    germinationRate: 94.6,
    plantingDate: '2026-02-10',
    status: 'Hardening',
    soilPh: 6.2,
    pestControlNotes: 'Treated with organic copper fungicide on day 45. Zero leaf rust detected.',
    inCharge: 'Agronomist Dennis Kibet'
  },
  {
    id: 'cnb-02',
    batchCode: 'NUR-R11-2026-B3',
    variety: 'Ruiru 11',
    seedCount: 20000,
    pottedCount: 18900,
    germinationRate: 94.5,
    plantingDate: '2026-03-01',
    status: 'Ready for Transplanting',
    soilPh: 6.4,
    pestControlNotes: 'Hardened under 50% shade mesh. Grafted rootstock SL28 fully merged.',
    inCharge: 'Trainer Mary Njeri'
  },
  {
    id: 'cnb-03',
    batchCode: 'NUR-SL28-2026-C2',
    variety: 'SL28',
    seedCount: 10000,
    pottedCount: 9100,
    germinationRate: 91.0,
    plantingDate: '2026-04-15',
    status: 'Potting',
    soilPh: 6.1,
    pestControlNotes: 'Primary leaves emerged; potting mixture enriched with farm compost.',
    inCharge: 'Agronomist Dennis Kibet'
  }
];

export const initialCoffeeCuppingRecords: CoffeeProcessingRecord[] = [
  {
    id: 'cup-101',
    lotNumber: 'LOT-VBIT-2026-BATCH04',
    harvestDate: '2026-05-18',
    farmBlock: 'Nyeri Hill Block A (Altitude 1,850m)',
    freshCherryKg: 1250,
    parchmentGrade: 'Grade AA',
    millingYieldPercent: 82.4,
    roastProfile: 'Medium (City+)',
    fragranceScore: 9.0,
    flavorScore: 8.75,
    acidityScore: 9.25,
    bodyScore: 8.5,
    balanceScore: 8.75,
    scaTotalScore: 88.5,
    cupperNotes: 'Vibrant blackcurrant and red berry acidity, deep juicy honey body with floral jasmine notes on cooling.',
    graderName: 'Q-Grader Grace Ochieng'
  },
  {
    id: 'cup-102',
    lotNumber: 'LOT-VBIT-2026-BATCH05',
    harvestDate: '2026-06-02',
    farmBlock: 'Kirinyaga Block C (Altitude 1,720m)',
    freshCherryKg: 980,
    parchmentGrade: 'Grade AB',
    millingYieldPercent: 79.8,
    roastProfile: 'Light (Cinnamon)',
    fragranceScore: 8.5,
    flavorScore: 8.25,
    acidityScore: 8.75,
    bodyScore: 8.25,
    balanceScore: 8.25,
    scaTotalScore: 84.25,
    cupperNotes: 'Citric orange blossom, cane sugar sweetness, clean finish with slight cocoa aftertaste.',
    graderName: 'Student Faith Mutua (Supervised)'
  }
];

export const initialAgriFarmRecords: AgriFarmRecord[] = [
  {
    id: 'farm-01',
    cropOrLivestock: 'Coffee-Avocado Intercrop Demonstration',
    plotName: 'Plot Alpha - Agribusiness Demo',
    sizeAcres: 4.5,
    plantingOrStartMonth: 'Oct 2024',
    expectedHarvestDate: '2026-11-15',
    estimatedYieldKg: 8500,
    irrigationType: 'Drip Irrigation',
    soilPh: 6.3,
    temperatureC: 22.4,
    moisturePercent: 68
  },
  {
    id: 'farm-02',
    cropOrLivestock: 'Hydroponic Fodder & Greenhouse Tomatoes',
    plotName: 'Smart Greenhouse #2',
    sizeAcres: 1.2,
    plantingOrStartMonth: 'Jan 2026',
    expectedHarvestDate: '2026-08-10',
    estimatedYieldKg: 12000,
    irrigationType: 'Hydroponic',
    soilPh: 6.5,
    temperatureC: 25.1,
    moisturePercent: 78
  }
];

export const initialFeeInvoices: FeeInvoice[] = [
  {
    id: 'inv-101',
    invoiceNo: 'INV-2026-0041',
    studentId: 'std-102',
    studentName: 'Brian Cheruiyot',
    regNo: 'VBIT/AGB/2025/0029',
    semester: 'Year 2 - Semester 2',
    amount: 31000,
    paidAmount: 14000,
    balance: 17000,
    dueDate: '2026-08-30',
    status: 'Partial',
    items: [
      { description: 'Tuition Fee (TVET CBET Level 6)', cost: 22000 },
      { description: 'Agribusiness Lab & Practical Materials', cost: 6000 },
      { description: 'Student Welfare & ICT Access', cost: 3000 }
    ]
  },
  {
    id: 'inv-102',
    invoiceNo: 'INV-2026-0089',
    studentId: 'std-104',
    studentName: 'Emmanuel Otieno',
    regNo: 'VBIT/AGR/2025/0104',
    semester: 'Year 1 - Semester 1',
    amount: 19000,
    paidAmount: 1000,
    balance: 18000,
    dueDate: '2026-07-30',
    status: 'Partial',
    items: [
      { description: 'Artisan Certificate Tuition', cost: 14000 },
      { description: 'Agricultural Workshop Safety Kit', cost: 5000 }
    ]
  }
];

export const initialTransactions: PaymentTransaction[] = [
  {
    id: 'tx-801',
    receiptNo: 'QK92831049',
    studentId: 'std-101',
    studentName: 'Faith Mutua',
    regNo: 'VBIT/CFT/2025/0014',
    amount: 34000,
    paymentMethod: 'M-Pesa STK',
    transactionRef: 'QK92831049',
    phoneNumber: '+254 745 612 003',
    date: '2026-05-10 09:14',
    status: 'Completed'
  },
  {
    id: 'tx-802',
    receiptNo: 'QK88102931',
    studentId: 'std-102',
    studentName: 'Brian Cheruiyot',
    regNo: 'VBIT/AGB/2025/0029',
    amount: 14000,
    paymentMethod: 'M-Pesa STK',
    transactionRef: 'QK88102931',
    phoneNumber: '+254 712 990 481',
    date: '2026-06-01 14:32',
    status: 'Completed'
  }
];

export const initialAttendance: AttendanceRecord[] = [
  {
    id: 'att-01',
    studentId: 'std-101',
    studentName: 'Faith Mutua',
    regNo: 'VBIT/CFT/2025/0014',
    unitCode: 'CFT-601',
    unitTitle: 'Advanced Coffee Processing & Wet Milling',
    date: '2026-07-21',
    time: '08:15 AM',
    status: 'Present',
    verifiedBy: 'QR Code Scanner'
  },
  {
    id: 'att-02',
    studentId: 'std-102',
    studentName: 'Brian Cheruiyot',
    regNo: 'VBIT/AGB/2025/0029',
    unitCode: 'AGB-604',
    unitTitle: 'Agricultural Supply Chain & Commodity Trading',
    date: '2026-07-21',
    time: '10:30 AM',
    status: 'Present',
    verifiedBy: 'QR Code Scanner'
  }
];

export const initialExams: ExamResult[] = [
  {
    id: 'ex-01',
    studentId: 'std-101',
    studentName: 'Faith Mutua',
    regNo: 'VBIT/CFT/2025/0014',
    unitCode: 'CFT-601',
    unitTitle: 'Advanced Coffee Processing & Wet Milling',
    cbetLevel: 'Level 6 (Diploma)',
    catScore: 28,
    practicalScore: 38,
    finalExamScore: 27,
    totalScore: 93,
    cbetGrade: 'Competent (C)'
  },
  {
    id: 'ex-02',
    studentId: 'std-102',
    studentName: 'Brian Cheruiyot',
    regNo: 'VBIT/AGB/2025/0029',
    unitCode: 'AGB-604',
    unitTitle: 'Agricultural Supply Chain & Commodity Trading',
    cbetLevel: 'Level 6 (Diploma)',
    catScore: 24,
    practicalScore: 33,
    finalExamScore: 25,
    totalScore: 82,
    cbetGrade: 'Competent (C)'
  }
];

export const initialLMSCourses: LMSCourse[] = [
  {
    id: 'lms-101',
    unitCode: 'CFT-601',
    title: 'Advanced Coffee Processing & Wet Milling',
    department: 'Coffee Technology',
    trainerName: 'Q-Grader Grace Ochieng',
    modulesCount: 8,
    enrolledStudentsCount: 42,
    resources: [
      { name: 'SCA Specialty Cupping Standards Manual.pdf', type: 'PDF', url: '#' },
      { name: 'Wet Mill Fermentation Control & pH Monitoring.mp4', type: 'Video', url: '#' },
      { name: 'Continuous Practical Assessment 1', type: 'Assignment', url: '#' }
    ]
  },
  {
    id: 'lms-102',
    unitCode: 'AGB-604',
    title: 'Agricultural Supply Chain & Commodity Trading',
    department: 'Agribusiness',
    trainerName: 'Eng. Wanjiru Mwangi',
    modulesCount: 6,
    enrolledStudentsCount: 38,
    resources: [
      { name: 'Nairobi Coffee Exchange Auction Rules 2025.pdf', type: 'PDF', url: '#' },
      { name: 'Export Logistics & Phytosanitary Certification Quiz', type: 'Quiz', url: '#' }
    ]
  }
];

export const initialLibraryBooks: LibraryBook[] = [
  {
    id: 'lib-01',
    isbn: '978-0128132760',
    title: 'The Craft and Science of Coffee',
    author: 'Britta Folmer',
    category: 'Coffee Agronomy',
    totalCopies: 12,
    availableCopies: 8,
    rackLocation: 'Section A-03'
  },
  {
    id: 'lib-02',
    isbn: '978-0262035613',
    title: 'Agribusiness Management in Developing Economies',
    author: 'Prof. James K. Ngetich',
    category: 'Agribusiness & Finance',
    totalCopies: 10,
    availableCopies: 5,
    rackLocation: 'Section B-11'
  }
];

export const initialHostelRooms: HostelRoom[] = [
  {
    id: 'hst-101',
    block: 'Kibo Block (Coffee Tech Wing)',
    roomNumber: 'K-204',
    capacity: 4,
    occupied: 4,
    feePerSemester: 12000,
    status: 'Full'
  },
  {
    id: 'hst-102',
    block: 'Mawenzi Block (Agribusiness Wing)',
    roomNumber: 'M-108',
    capacity: 4,
    occupied: 2,
    feePerSemester: 12000,
    status: 'Available'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-01',
    userId: 'usr-3',
    userName: 'David Kiprop',
    role: 'Finance Officer',
    action: 'Processed M-Pesa STK Fee Payment KES 34,000 for Faith Mutua (Receipt: QK92831049)',
    module: 'Finance',
    timestamp: '2026-07-22 08:45 AM',
    ipAddress: '192.168.1.45'
  },
  {
    id: 'log-02',
    userId: 'usr-4',
    userName: 'Grace Ochieng',
    role: 'Lab Technician',
    action: 'Logged SCA Cupping Score 88.5 for Cherry Lot LOT-VBIT-2026-BATCH04',
    module: 'Coffee Technology',
    timestamp: '2026-07-21 02:15 PM',
    ipAddress: '192.168.1.88'
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'M-Pesa Payment Received',
    message: 'Faith Mutua cleared full fee balance (KES 34,000). Receipt: QK92831049',
    type: 'fee',
    timestamp: '10 mins ago',
    read: false
  },
  {
    id: 'notif-2',
    title: 'High SCA Cupping Score',
    message: 'Nyeri Hill Block A cherry batch scored 88.5 SCA points. Certified Specialty Grade.',
    type: 'cupping',
    timestamp: '1 hour ago',
    read: false
  },
  {
    id: 'notif-3',
    title: 'CBET Level 6 Exams Moderation',
    message: 'Practical Occupational Assessment results ready for HOD sign-off.',
    type: 'academic',
    timestamp: '3 hours ago',
    read: true
  }
];

export const initialInquiries = [
  {
    id: 'inq-1',
    prospectName: 'Phyllis Mwangi',
    phone: '+254 722 901 882',
    email: 'phyllis@gmail.com',
    interestedProgram: 'Diploma in Coffee Technology & Processing',
    message: 'Is there accommodation available for female diploma students during the Sept intake?',
    date: '2026-07-21',
    status: 'Contacted'
  },
  {
    id: 'inq-2',
    prospectName: 'George Omondi',
    phone: '+254 711 304 991',
    email: 'gomondi@yahoo.com',
    interestedProgram: 'Craft Certificate in Agribusiness',
    message: 'Can I pay fees via M-Pesa installments?',
    date: '2026-07-20',
    status: 'New'
  }
];

export const initialVBITCourses: VBITCourse[] = [
  {
    id: 'crs-1',
    code: 'BAR-101',
    title: 'Coffee Barista skills',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'Master espresso extraction, milk texturing, latte art, grinder calibration, and café customer service.',
    assignedTeachers: ['Eng. Wanjiru Mwangi', 'Q-Grader Grace Ochieng'],
    requirements: ['Two long sleeved shirts for Baristas (Branding in school)', 'One ream printing papers', 'One ream full scaps']
  },
  {
    id: 'crs-2',
    code: 'AGP-201',
    title: 'Agripreneurship',
    duration: '8 weeks',
    tuitionFee: 40000,
    materialsFee: 20000,
    totalFee: 60000,
    description: 'Business planning, market access, value chain optimization, financial management for agricultural enterprises.',
    assignedTeachers: ['Dr. Ephraim Njoroge', 'Agronomist Dennis Kibet'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream printing papers']
  },
  {
    id: 'crs-3',
    code: 'AGR-301',
    title: 'Coffee Agronomy',
    duration: '8 weeks',
    tuitionFee: 60000,
    materialsFee: 20000,
    totalFee: 80000,
    description: 'Soil science, seedling propagation, shade management, pest and disease control, and sustainable harvesting.',
    assignedTeachers: ['Agronomist Dennis Kibet', 'Eng. Wanjiru Mwangi'],
    requirements: ['Farm visits and Tours charges Kshs 5,000', 'One ream printing papers', 'One ream full scaps']
  },
  {
    id: 'crs-4',
    code: 'CUP-401',
    title: 'Coffee cupping and technology',
    duration: '12 weeks',
    tuitionFee: 90000,
    materialsFee: 40000,
    totalFee: 130000,
    description: 'SCA cupping protocols, sensory calibration, wet and dry milling technology, moisture analysis, defect grading.',
    assignedTeachers: ['Q-Grader Grace Ochieng', 'Eng. Wanjiru Mwangi'],
    requirements: ['One ream printing papers', 'One ream full scaps']
  },
  {
    id: 'crs-5',
    code: 'RST-501',
    title: 'Coffee Roasting',
    duration: '8 weeks',
    tuitionFee: 60000,
    materialsFee: 20000,
    totalFee: 80000,
    description: 'Roast profile development, drum roast physics, Maillard reaction control, airflow calibration, crop blend formulation.',
    assignedTeachers: ['Q-Grader Grace Ochieng'],
    requirements: ['One ream printing papers', 'One ream full scaps']
  },
  {
    id: 'crs-6',
    code: 'MIX-601',
    title: 'Mixology',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'Craft beverage formulation, cold brew infusions, mocktails, botanical syrups, bar sanitation and mixology flair.',
    assignedTeachers: ['Trainer Mary Njeri'],
    requirements: ['Black Apron for mixologists (Branding to be done in school)', 'One ream printing papers']
  },
  {
    id: 'crs-7',
    code: 'AIC-701',
    title: 'Certificate in Ai in coffee industry',
    duration: '12 weeks',
    tuitionFee: 50000,
    materialsFee: 10000,
    totalFee: 60000,
    description: 'AI computer vision for cherry sorting, machine learning yield predictions, automated roast profiling, smart irrigation IoT.',
    assignedTeachers: ['Eng. Wanjiru Mwangi', 'Dr. Ephraim Njoroge'],
    requirements: ['One ream printing papers', 'One ream full scaps']
  },
  {
    id: 'crs-8',
    code: 'COP-801',
    title: 'Certificate in Co-operative Management',
    duration: 'One year',
    tuitionFee: 45000,
    materialsFee: 0,
    totalFee: 135000,
    description: 'Sacco governance, farmer society auditing, cooperative law, cherry payout accounting, leadership in coffee societies.',
    assignedTeachers: ['Dr. Ephraim Njoroge', 'David Kiprop'],
    requirements: ['TVET CDACC Exam fees payable during booking', 'One ream printing papers']
  },
  {
    id: 'crs-9',
    code: 'COP-901',
    title: 'Diploma in Co-operative Management',
    duration: 'Two years',
    tuitionFee: 45000,
    materialsFee: 0,
    totalFee: 270000,
    description: 'Strategic cooperative management, international coffee export compliance, financial risk management and governance.',
    assignedTeachers: ['Dr. Ephraim Njoroge', 'David Kiprop'],
    requirements: ['TVET CDACC Exam fees payable during booking', 'One ream printing papers', 'One ream full scaps']
  }
];

export const initialTeachers: Teacher[] = [
  {
    id: 'tch-1',
    fullName: 'Eng. Wanjiru Mwangi',
    email: 'wanjiru.mwangi@vbit.ac.ke',
    phone: '+254 733 492 811',
    department: 'Coffee Technology & Agronomy',
    qualification: 'MSc Agricultural Engineering / Coffee Tech Specialist',
    assignedCourses: ['Coffee Barista skills', 'Coffee Agronomy', 'Coffee cupping and technology', 'Certificate in Ai in coffee industry'],
    status: 'Active',
    joinedDate: '2021-03-15'
  },
  {
    id: 'tch-2',
    fullName: 'Q-Grader Grace Ochieng',
    email: 'grace.ochieng@vbit.ac.ke',
    phone: '+254 720 994 122',
    department: 'Coffee Cupping & Quality Lab',
    qualification: 'Certified SCA Q-Grader & Master Roaster',
    assignedCourses: ['Coffee Barista skills', 'Coffee cupping and technology', 'Coffee Roasting'],
    status: 'Active',
    joinedDate: '2022-01-10'
  },
  {
    id: 'tch-3',
    fullName: 'Agronomist Dennis Kibet',
    email: 'dennis.kibet@vbit.ac.ke',
    phone: '+254 712 304 911',
    department: 'Agribusiness & Soil Science',
    qualification: 'BSc Agronomy & Sustainable Agriculture',
    assignedCourses: ['Agripreneurship', 'Coffee Agronomy'],
    status: 'Active',
    joinedDate: '2023-05-01'
  },
  {
    id: 'tch-4',
    fullName: 'Trainer Mary Njeri',
    email: 'mary.njeri@vbit.ac.ke',
    phone: '+254 725 110 933',
    department: 'Beverage & Hospitality',
    qualification: 'Higher Diploma Hospitality & Mixology Science',
    assignedCourses: ['Mixology', 'Coffee Barista skills'],
    status: 'Active',
    joinedDate: '2023-09-12'
  },
  {
    id: 'tch-5',
    fullName: 'Dr. Ephraim Njoroge',
    email: 'ephraim.njoroge@vbit.ac.ke',
    phone: '+254 722 102 938',
    department: 'Cooperative Governance & Exec Admin',
    qualification: 'PhD Agribusiness & Cooperative Economics',
    assignedCourses: ['Agripreneurship', 'Certificate in Co-operative Management', 'Diploma in Co-operative Management'],
    status: 'Active',
    joinedDate: '2019-01-01'
  }
];

export const initialCourseNotes: CourseNote[] = [
  {
    id: 'nte-1',
    courseTitle: 'Coffee cupping and technology',
    unitCode: 'CUP-401',
    title: 'SCA Cupping Protocol & Fragrance/Aroma Scoring Guide',
    moduleTopic: 'Sensory Calibration & Defects Identification',
    authorName: 'Q-Grader Grace Ochieng',
    authorEmail: 'grace.ochieng@vbit.ac.ke',
    content: 'Comprehensive guide to sample preparation (1:18.18 brew ratio), 8.25g coffee to 150ml water at 93°C, crust breaking, fragrance scoring, and identifying quakers or ferment defects.',
    attachmentUrl: 'https://vbit.ac.ke/docs/SCA_Cupping_Protocol_VBIT.pdf',
    fileType: 'PDF',
    createdDate: '2026-07-10'
  },
  {
    id: 'nte-2',
    courseTitle: 'Coffee Barista skills',
    unitCode: 'BAR-101',
    title: 'Espresso Grind Size Calibration & Pressure Profile Manual',
    moduleTopic: 'Machine Operation & Milk Microfoam',
    authorName: 'Eng. Wanjiru Mwangi',
    authorEmail: 'wanjiru.mwangi@vbit.ac.ke',
    content: 'Step-by-step procedure for setting 9 bar extraction pressure, achieving 25-30 seconds shot time for 18g double basket, and stretching milk to 60-65°C glossy microfoam.',
    attachmentUrl: 'https://vbit.ac.ke/docs/Espresso_Calibration_VBIT.pdf',
    fileType: 'PDF',
    createdDate: '2026-07-14'
  },
  {
    id: 'nte-3',
    courseTitle: 'Certificate in Ai in coffee industry',
    unitCode: 'AIC-701',
    title: 'Computer Vision Cherry Sorting & AI Roast Control Models',
    moduleTopic: 'AI in Smart Agriculture',
    authorName: 'Eng. Wanjiru Mwangi',
    authorEmail: 'wanjiru.mwangi@vbit.ac.ke',
    content: 'Introductory notes on training YOLOv8 neural net models to detect coffee leaf rust and classify cherry ripeness in real-time using mobile cameras.',
    attachmentUrl: 'https://vbit.ac.ke/docs/AI_Coffee_Sorting_VBIT.pdf',
    fileType: 'Slide Deck',
    createdDate: '2026-07-18'
  }
];

export const initialCourseAssessments: CourseAssessment[] = [
  {
    id: 'asm-1',
    courseTitle: 'Coffee cupping and technology',
    unitCode: 'CUP-401',
    title: 'CAT 1: Sensory Calibration & SCA Defects Test',
    type: 'CAT',
    totalScore: 30,
    dueDate: '2026-08-05',
    instructions: 'Complete all 3 questions on roast defect identification, SCA score calculations, and wet mill moisture threshold standards.',
    trainerName: 'Q-Grader Grace Ochieng',
    trainerEmail: 'grace.ochieng@vbit.ac.ke',
    createdDate: '2026-07-15',
    submissionsCount: 18,
    questions: [
      {
        id: 'q1',
        questionText: 'What is the maximum allowed parchment moisture percentage for export-grade coffee according to ICO and Coffee Directorate?',
        type: 'multiple-choice',
        options: ['8.0% - 9.0%', '10.5% - 11.5%', '13.0% - 14.5%', '15.0% - 16.0%'],
        correctAnswer: '10.5% - 11.5%',
        marks: 10
      },
      {
        id: 'q2',
        questionText: 'Explain the sensory impact of a primary sour defect cherry on the cup balance score.',
        type: 'short-answer',
        marks: 10
      },
      {
        id: 'q3',
        questionText: 'Calculate total SCA score for a sample with Fragrance 8.5, Flavor 8.75, Acidity 9.0, Body 8.5, Balance 8.5, Uniformity 10, Clean Cup 10, Sweetness 10, Overall 8.75.',
        type: 'short-answer',
        correctAnswer: '84.0',
        marks: 10
      }
    ]
  },
  {
    id: 'asm-2',
    courseTitle: 'Coffee Barista skills',
    unitCode: 'BAR-101',
    title: 'Practical Assessment: Espresso Extraction & Latte Art Speed Test',
    type: 'Practical Assessment',
    totalScore: 40,
    dueDate: '2026-08-10',
    instructions: 'Prepare two identical double espressos and two Rosetta milk pours within 4 minutes while keeping workspace sanitized.',
    trainerName: 'Eng. Wanjiru Mwangi',
    trainerEmail: 'wanjiru.mwangi@vbit.ac.ke',
    createdDate: '2026-07-19',
    submissionsCount: 12,
    questions: [
      {
        id: 'q1',
        questionText: 'Demonstrate grinder dose calibration for 18g double portafilter within +/- 0.2g variance.',
        type: 'practical',
        marks: 20
      },
      {
        id: 'q2',
        questionText: 'Pour a symmetrical 5-leaf Rosetta latte art pattern with zero visible large bubbles.',
        type: 'practical',
        marks: 20
      }
    ]
  }
];

