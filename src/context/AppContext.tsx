import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  User,
  Student,
  AdmissionApplication,
  CoffeeNurseryBatch,
  CoffeeProcessingRecord,
  AgriFarmRecord,
  FeeInvoice,
  PaymentTransaction,
  AttendanceRecord,
  ExamResult,
  AuditLog,
  NotificationItem,
  VBITCourse,
  Teacher,
  CourseNote,
  CourseAssessment
} from '../types';
import {
  initialUsers,
  initialStudents,
  initialAdmissions,
  initialCoffeeNurseryBatches,
  initialCoffeeCuppingRecords,
  initialAgriFarmRecords,
  initialFeeInvoices,
  initialTransactions,
  initialAttendance,
  initialExams,
  initialAuditLogs,
  initialNotifications,
  initialVBITCourses,
  initialTeachers,
  initialCourseNotes,
  initialCourseAssessments
} from '../data/mockData';

interface AppContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeUser: User;
  
  students: Student[];
  addStudent: (student: Student) => void;
  updateStudent: (student: Student) => void;
  
  admissions: AdmissionApplication[];
  addAdmission: (app: AdmissionApplication) => void;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status']) => void;
  
  nurseryBatches: CoffeeNurseryBatch[];
  addNurseryBatch: (batch: CoffeeNurseryBatch) => void;
  
  cuppingRecords: CoffeeProcessingRecord[];
  addCuppingRecord: (record: CoffeeProcessingRecord) => void;
  
  agriFarmRecords: AgriFarmRecord[];
  addAgriFarmRecord: (record: AgriFarmRecord) => void;
  
  feeInvoices: FeeInvoice[];
  addInvoice: (inv: FeeInvoice) => void;
  
  transactions: PaymentTransaction[];
  addTransaction: (tx: PaymentTransaction) => void;
  
  attendance: AttendanceRecord[];
  markAttendance: (rec: AttendanceRecord) => void;
  
  examResults: ExamResult[];
  addExamResult: (exam: ExamResult) => void;
  
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  
  auditLogs: AuditLog[];
  addAuditLog: (action: string, module: string) => void;
  
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  
  isNotificationDrawerOpen: boolean;
  setIsNotificationDrawerOpen: (open: boolean) => void;
  
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  
  // Auth & MongoDB Database State
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isLoggedIn: boolean;
  dbStatus: {
    connected: boolean;
    databaseName: string;
    storageType: string;
    uriConfigured: boolean;
    instructions: string;
  };
  syncStatus: string | null;
  loginUser: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  registerUser: (data: { email: string; pass: string; name: string; role: UserRole; phone?: string; department?: string; studentRegNo?: string }) => Promise<{ success: boolean; message: string }>;
  logoutUser: () => void;
  saveToMongoDB: () => Promise<{ success: boolean; message: string }>;
  checkDbStatus: () => Promise<void>;
  
  triggerMpesaPayment: (phone: string, amount: number, studentId: string, accountRef: string) => Promise<{ success: boolean; receipt?: string; message: string }>;

  // Courses & Teachers Management
  vbitCourses: VBITCourse[];
  addVBITCourse: (course: VBITCourse) => void;
  teachers: Teacher[];
  addTeacher: (teacher: Teacher) => void;
  updateTeacherCourses: (teacherId: string, assignedCourses: string[]) => void;
  courseNotes: CourseNote[];
  addCourseNote: (note: CourseNote) => void;
  courseAssessments: CourseAssessment[];
  addCourseAssessment: (assessment: CourseAssessment) => void;
  assignStudentCourse: (studentId: string, courseTitle: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRoleState] = useState<UserRole>('Principal');
  const [activeUser, setActiveUser] = useState<User>(initialUsers[0]);
  
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>(initialAdmissions);
  const [nurseryBatches, setNurseryBatches] = useState<CoffeeNurseryBatch[]>(initialCoffeeNurseryBatches);
  const [cuppingRecords, setCuppingRecords] = useState<CoffeeProcessingRecord[]>(initialCoffeeCuppingRecords);
  const [agriFarmRecords, setAgriFarmRecords] = useState<AgriFarmRecord[]>(initialAgriFarmRecords);
  const [feeInvoices, setFeeInvoices] = useState<FeeInvoice[]>(initialFeeInvoices);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(initialTransactions);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [examResults, setExamResults] = useState<ExamResult[]>(initialExams);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

  // VBIT Courses, Teachers, Notes, & Assessments
  const [vbitCourses, setVbitCourses] = useState<VBITCourse[]>(initialVBITCourses);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [courseNotes, setCourseNotes] = useState<CourseNote[]>(initialCourseNotes);
  const [courseAssessments, setCourseAssessments] = useState<CourseAssessment[]>(initialCourseAssessments);
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Auth & Database States
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    databaseName: string;
    storageType: string;
    uriConfigured: boolean;
    instructions: string;
  }>({
    connected: false,
    databaseName: 'vbit_tvet_db',
    storageType: 'Checking database status...',
    uriConfigured: false,
    instructions: 'Connecting to server database backend...'
  });
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const checkDbStatus = async () => {
    try {
      const res = await fetch('/api/db/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus({
          connected: data.connected,
          databaseName: data.databaseName,
          storageType: data.storageType,
          uriConfigured: data.uriConfigured,
          instructions: data.instructions
        });
      }
    } catch (e) {
      console.warn('DB Status check failed:', e);
    }
  };

  // Pull initial synced data from MongoDB if available
  useEffect(() => {
    checkDbStatus();

    fetch('/api/data/sync')
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          if (res.data.students?.length) setStudents(res.data.students);
          if (res.data.admissions?.length) setAdmissions(res.data.admissions);
          if (res.data.nurseryBatches?.length) setNurseryBatches(res.data.nurseryBatches);
          if (res.data.cuppingRecords?.length) setCuppingRecords(res.data.cuppingRecords);
          if (res.data.agriFarmRecords?.length) setAgriFarmRecords(res.data.agriFarmRecords);
          if (res.data.feeInvoices?.length) setFeeInvoices(res.data.feeInvoices);
          if (res.data.transactions?.length) setTransactions(res.data.transactions);
          if (res.data.attendance?.length) setAttendance(res.data.attendance);
          if (res.data.examResults?.length) setExamResults(res.data.examResults);
          if (res.data.auditLogs?.length) setAuditLogs(res.data.auditLogs);
        }
      })
      .catch(err => console.log('Data sync pull notice:', err));
  }, []);

  // Login handler
  const loginUser = async (email: string, pass: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setActiveUser(data.user);
        setActiveRoleState(data.user.role as UserRole);
        setIsLoggedIn(true);

        // Auto-ensure student profile exists in student registry
        if (data.user.role === 'Student') {
          setStudents(prev => {
            const exists = prev.some(
              s => (s.email && s.email.toLowerCase() === data.user.email?.toLowerCase()) ||
                   (data.user.studentRegNo && s.regNo === data.user.studentRegNo)
            );
            if (!exists) {
              const newStd = {
                id: `std-${Date.now()}`,
                regNo: data.user.studentRegNo || `VBIT/CFT/2026/${Math.floor(1000 + Math.random() * 9000)}`,
                fullName: data.user.name,
                gender: 'Female',
                nationalId: '38920194',
                phone: data.user.phone || '+254 745 612 003',
                email: data.user.email,
                dateOfBirth: '2003-05-14',
                cbetLevel: 'Level 6 (Diploma)' as const,
                program: 'Diploma in Coffee Technology & Processing',
                department: data.user.department || 'Coffee Technology & Agronomy',
                semester: 'Year 1 - Semester 1',
                status: 'Active' as const,
                totalFees: 68000,
                paidFees: 34000,
                feeBalance: 34000,
                gpa: 3.8,
                admissionDate: new Date().toISOString().slice(0, 10)
              };
              return [newStd, ...prev];
            }
            return prev;
          });
        }

        setAuthModalOpen(false);
        addAuditLog(`Logged in as ${data.user.name} (${data.user.role})`, 'Auth & Security');
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Login failed' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Server connection failed' };
    }
  };

  // Register handler
  const registerUser = async (regData: {
    email: string;
    pass: string;
    name: string;
    role: UserRole;
    phone?: string;
    department?: string;
    studentRegNo?: string;
  }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regData.email,
          password: regData.pass,
          name: regData.name,
          role: regData.role,
          phone: regData.phone,
          department: regData.department,
          studentRegNo: regData.studentRegNo
        })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setActiveUser(data.user);
        setActiveRoleState(data.user.role as UserRole);
        setIsLoggedIn(true);

        // Auto-create student profile if registering as Student
        if (data.user.role === 'Student') {
          setStudents(prev => {
            const exists = prev.some(
              s => (s.email && s.email.toLowerCase() === data.user.email?.toLowerCase()) ||
                   (data.user.studentRegNo && s.regNo === data.user.studentRegNo)
            );
            if (!exists) {
              const newStd = {
                id: `std-${Date.now()}`,
                regNo: data.user.studentRegNo || `VBIT/CFT/2026/${Math.floor(1000 + Math.random() * 9000)}`,
                fullName: data.user.name,
                gender: 'Female',
                nationalId: '38920194',
                phone: data.user.phone || '+254 745 612 003',
                email: data.user.email,
                dateOfBirth: '2003-05-14',
                cbetLevel: 'Level 6 (Diploma)' as const,
                program: 'Diploma in Coffee Technology & Processing',
                department: data.user.department || 'Coffee Technology & Agronomy',
                semester: 'Year 1 - Semester 1',
                status: 'Active' as const,
                totalFees: 68000,
                paidFees: 34000,
                feeBalance: 34000,
                gpa: 3.8,
                admissionDate: new Date().toISOString().slice(0, 10)
              };
              return [newStd, ...prev];
            }
            return prev;
          });
        }

        setAuthModalOpen(false);
        addAuditLog(`Registered new account for ${data.user.name} stored in ${data.dbType}`, 'Auth & Security');
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Server connection error' };
    }
  };

  // Logout handler
  const logoutUser = () => {
    setIsLoggedIn(false);
    addAuditLog(`User ${activeUser.name} logged out`, 'Auth & Security');
    setAuthModalOpen(true);
  };

  // Explicit Save / Push Data to MongoDB
  const saveToMongoDB = async () => {
    setSyncStatus('Saving data to MongoDB Atlas database...');
    try {
      const payload = {
        students,
        admissions,
        nurseryBatches,
        cuppingRecords,
        agriFarmRecords,
        feeInvoices,
        transactions,
        attendance,
        examResults,
        auditLogs
      };

      const res = await fetch('/api/data/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setSyncStatus(data.message);
        setTimeout(() => setSyncStatus(null), 4000);
        return { success: true, message: data.message };
      } else {
        setSyncStatus('Sync failed: ' + data.message);
        return { success: false, message: data.message };
      }
    } catch (err: any) {
      setSyncStatus('Error saving: ' + err.message);
      return { success: false, message: err.message };
    }
  };

  // Add VBIT Course
  const addVBITCourse = (course: VBITCourse) => {
    setVbitCourses(prev => [course, ...prev]);
    addAuditLog(`Created new course: ${course.title} (${course.code})`, 'Academics & Courses');
  };

  // Add Teacher
  const addTeacher = (teacher: Teacher) => {
    setTeachers(prev => [teacher, ...prev]);
    addAuditLog(`Registered new teacher: ${teacher.fullName} (${teacher.assignedCourses.length} assigned courses)`, 'HR & Faculty');
  };

  // Update Teacher Assigned Courses (A teacher can be assigned MORE THAN ONE course!)
  const updateTeacherCourses = (teacherId: string, assignedCourses: string[]) => {
    setTeachers(prev => prev.map(t => {
      if (t.id === teacherId) {
        return { ...t, assignedCourses };
      }
      return t;
    }));
    addAuditLog(`Updated assigned courses for teacher ID ${teacherId}`, 'HR & Faculty');
  };

  // Add Course Note
  const addCourseNote = (note: CourseNote) => {
    setCourseNotes(prev => [note, ...prev]);
    addAuditLog(`Teacher ${note.authorName} published notes for ${note.courseTitle}: "${note.title}"`, 'LMS & Notes');
  };

  // Add Course Assessment
  const addCourseAssessment = (assessment: CourseAssessment) => {
    setCourseAssessments(prev => [assessment, ...prev]);
    addAuditLog(`Teacher ${assessment.trainerName} created ${assessment.type} for ${assessment.courseTitle}: "${assessment.title}"`, 'LMS & Examinations');
  };

  // Assign Student Course
  const assignStudentCourse = (studentId: string, courseTitle: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const currentAssigned = s.assignedCourses || [];
        const updatedAssigned = currentAssigned.includes(courseTitle)
          ? currentAssigned
          : [...currentAssigned, courseTitle];
        return { ...s, assignedCourses: updatedAssigned };
      }
      return s;
    }));
    addAuditLog(`Assigned course "${courseTitle}" to student ID ${studentId}`, 'Student Registry');
  };

  // Sync user with active role
  const setActiveRole = (role: UserRole) => {
    // Guard: Logged-in students cannot switch role or dashboard
    if (isLoggedIn && activeUser.role === 'Student' && role !== 'Student') {
      addAuditLog(`Student ${activeUser.name} attempted role switch to ${role} (Blocked by policy)`, 'Auth & Security');
      return;
    }

    setActiveRoleState(role);
    const matched = initialUsers.find(u => u.role === role);
    if (matched) {
      setActiveUser(matched);
    } else {
      setActiveUser({
        id: `usr-gen-${Date.now()}`,
        name: `${role} User`,
        email: `${role.toLowerCase().replace(/[^a-z]/g, '')}@vbit.ac.ke`,
        role: role,
        phone: '+254 700 000 000',
        department: 'VBIT TVET Institution',
        status: 'Active'
      });
    }
    addAuditLog(`Switched active view role to ${role}`, 'Authentication');
  };

  const addAuditLog = (action: string, moduleName: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: activeUser.id,
      userName: activeUser.name,
      role: activeRole,
      action: action,
      module: moduleName,
      timestamp: new Date().toLocaleString(),
      ipAddress: '192.168.1.100'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addStudent = (s: Student) => {
    setStudents(prev => [s, ...prev]);
    addAuditLog(`Registered new student ${s.fullName} (${s.regNo})`, 'Student SIS');
  };

  const updateStudent = (s: Student) => {
    setStudents(prev => prev.map(item => item.id === s.id ? s : item));
    addAuditLog(`Updated record for student ${s.fullName}`, 'Student SIS');
  };

  const addAdmission = (app: AdmissionApplication) => {
    setAdmissions(prev => [app, ...prev]);
    addAuditLog(`Created admission application ${app.appNumber} for ${app.fullName}`, 'Admissions');
  };

  const updateAdmissionStatus = (id: string, status: AdmissionApplication['status']) => {
    setAdmissions(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    addAuditLog(`Updated admission application status for ${id} to ${status}`, 'Admissions');
  };

  const addNurseryBatch = (b: CoffeeNurseryBatch) => {
    setNurseryBatches(prev => [b, ...prev]);
    addAuditLog(`Logged coffee nursery batch ${b.batchCode} (${b.variety})`, 'Coffee Tech');
  };

  const addCuppingRecord = (r: CoffeeProcessingRecord) => {
    setCuppingRecords(prev => [r, ...prev]);
    addAuditLog(`Added SCA Coffee Cupping record ${r.lotNumber} (Score: ${r.scaTotalScore})`, 'Coffee Tech');
  };

  const addAgriFarmRecord = (r: AgriFarmRecord) => {
    setAgriFarmRecords(prev => [r, ...prev]);
    addAuditLog(`Logged Agribusiness farm record ${r.cropOrLivestock}`, 'Agribusiness');
  };

  const addInvoice = (inv: FeeInvoice) => {
    setFeeInvoices(prev => [inv, ...prev]);
    addAuditLog(`Generated fee invoice ${inv.invoiceNo} for ${inv.studentName}`, 'Finance');
  };

  const addTransaction = (tx: PaymentTransaction) => {
    setTransactions(prev => [tx, ...prev]);
    addAuditLog(`Recorded payment receipt ${tx.receiptNo} of KES ${tx.amount} via ${tx.paymentMethod}`, 'Finance');
  };

  const markAttendance = (rec: AttendanceRecord) => {
    setAttendance(prev => [rec, ...prev]);
    addAuditLog(`Marked attendance for ${rec.studentName} - ${rec.status}`, 'Attendance');
  };

  const addExamResult = (ex: ExamResult) => {
    setExamResults(prev => [ex, ...prev]);
    addAuditLog(`Entered exam result for ${ex.studentName} in ${ex.unitCode}`, 'Examinations');
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const triggerMpesaPayment = async (
    phoneNumber: string,
    amount: number,
    studentId: string,
    accountRef: string
  ) => {
    try {
      const response = await fetch('/api/payments/mpesa-stk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          amount,
          accountReference: accountRef,
          studentName: students.find(s => s.id === studentId)?.fullName || 'Student'
        })
      });

      const data = await response.json();

      if (data.success) {
        const receipt = data.simulatedReceipt || 'QK' + Math.floor(10000000 + Math.random() * 90000000);
        
        // Find matching student & update fee balance
        setStudents(prev => prev.map(st => {
          if (st.id === studentId) {
            const newPaid = st.paidFees + amount;
            const newBal = Math.max(0, st.totalFees - newPaid);
            return {
              ...st,
              paidFees: newPaid,
              feeBalance: newBal
            };
          }
          return st;
        }));

        // Add payment transaction
        const targetStudent = students.find(s => s.id === studentId);
        const newTx: PaymentTransaction = {
          id: `tx-${Date.now()}`,
          receiptNo: receipt,
          studentId: studentId,
          studentName: targetStudent?.fullName || 'Student',
          regNo: targetStudent?.regNo || accountRef,
          amount: amount,
          paymentMethod: 'M-Pesa STK',
          transactionRef: receipt,
          phoneNumber: phoneNumber,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          status: 'Completed'
        };
        setTransactions(prev => [newTx, ...prev]);

        // Add notification
        setNotifications(prev => [
          {
            id: `notif-${Date.now()}`,
            title: 'M-Pesa STK Payment Confirmed',
            message: `Payment of KES ${amount.toLocaleString()} received via M-Pesa. Receipt: ${receipt}`,
            type: 'fee',
            timestamp: 'Just now',
            read: false
          },
          ...prev
        ]);

        addAuditLog(`M-Pesa STK payment processed KES ${amount} for ${targetStudent?.fullName}. Receipt: ${receipt}`, 'Finance');

        return {
          success: true,
          receipt: receipt,
          message: data.CustomerMessage || `STK push accepted for ${phoneNumber}`
        };
      } else {
        return { success: false, message: data.error || 'STK Push Request Failed' };
      }
    } catch (err: any) {
      console.error('M-Pesa API error:', err);
      return { success: false, message: 'Server error during M-Pesa transaction' };
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeUser,
        students,
        addStudent,
        updateStudent,
        admissions,
        addAdmission,
        updateAdmissionStatus,
        nurseryBatches,
        addNurseryBatch,
        cuppingRecords,
        addCuppingRecord,
        agriFarmRecords,
        addAgriFarmRecord,
        feeInvoices,
        addInvoice,
        transactions,
        addTransaction,
        attendance,
        markAttendance,
        examResults,
        addExamResult,
        notifications,
        markNotificationRead,
        auditLogs,
        addAuditLog,
        activeTab,
        setActiveTab,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isNotificationDrawerOpen,
        setIsNotificationDrawerOpen,
        darkMode,
        setDarkMode,
        authModalOpen,
        setAuthModalOpen,
        isLoggedIn,
        dbStatus,
        syncStatus,
        loginUser,
        registerUser,
        logoutUser,
        saveToMongoDB,
        checkDbStatus,
        triggerMpesaPayment,
        vbitCourses,
        addVBITCourse,
        teachers,
        addTeacher,
        updateTeacherCourses,
        courseNotes,
        addCourseNote,
        courseAssessments,
        addCourseAssessment,
        assignStudentCourse
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
