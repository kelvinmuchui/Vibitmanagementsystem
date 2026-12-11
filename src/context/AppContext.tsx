import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
  CourseAssessment,
  LibraryBook,
  HostelRoom,
} from '../types';
import { apiFetch, setAuthToken } from '../utils/apiClient';
import { ModuleId, PermissionAction, ROLE_PERMISSION_MATRIX } from '../utils/rbacAbacMatrix';

export interface FinanceOverviewPayload {
  asOfDate: string;
  fiscalYear: string;
  bankAccounts: any[];
  chartOfAccounts: any[];
  journalEntries: any[];
  trialBalance: {
    rows: any[];
    totalDebits: number;
    totalCredits: number;
    isBalanced: boolean;
  };
  incomeStatement: {
    revenueLines: any[];
    expenseLines: any[];
    totalRevenue: number;
    totalExpenses: number;
    netSurplus: number;
    marginPercent: number;
  };
  balanceSheet: {
    nonCurrentAssets: any[];
    currentAssets: any[];
    totalNonCurrentAssets: number;
    totalCurrentAssets: number;
    totalAssets: number;
    currentLiabilities: any[];
    nonCurrentLiabilities: any[];
    totalCurrentLiabilities: number;
    totalNonCurrentLiabilities: number;
    totalLiabilities: number;
    equityRows: any[];
    totalEquity: number;
    totalLiabilitiesAndEquity: number;
    isBalanced: boolean;
    discrepancy: number;
  };
  cashFlow: {
    operatingInflows: number;
    operatingOutflows: number;
    netOperatingCash: number;
    netInvestingCash: number;
    netFinancingCash: number;
    netIncreaseInCash: number;
    openingCashBalance: number;
    endingCashBalance: number;
  };
  monthlyData: any[];
  ratios: {
    currentRatio: number;
    quickRatio: number;
    debtToEquityRatio: number;
    workingCapital: number;
    netSurplusMargin: number;
  };
  pettyCash: {
    vouchers: any[];
    replenishments: any[];
    floatBalance: number;
  };
  supplierBills: any[];
  fixedAssets: any[];
  inventoryValuation: {
    items: any[];
    totalValue: number;
  };
  budgets: any[];
  taxCompliance: {
    vatPayable: number;
    supplierInputVat: number;
    withholdingTaxPayable: number;
    payePayable: number;
    shifPayable: number;
    nssfPayable: number;
    housingLevyPayable: number;
  };
  reconciliations: any[];
  receivablesSummary: {
    totalBilled: number;
    totalCollected: number;
    outstandingReceivables: number;
  };
}

interface AppContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeUser: User;
  hasPermission: (moduleId: ModuleId, action: PermissionAction) => boolean;

  students: Student[];
  addStudent: (student: Student) => Promise<{ success: boolean; message?: string; student?: Student }>;
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;

  admissions: AdmissionApplication[];
  addAdmission: (app: AdmissionApplication) => Promise<{ success: boolean; message?: string }>;
  updateAdmission: (app: Partial<AdmissionApplication> & { id: string }) => Promise<void>;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status']) => Promise<void>;
  deleteAdmission: (id: string) => Promise<void>;

  nurseryBatches: CoffeeNurseryBatch[];
  addNurseryBatch: (batch: CoffeeNurseryBatch) => Promise<void>;
  updateNurseryBatch: (batch: Partial<CoffeeNurseryBatch> & { id: string }) => Promise<void>;
  deleteNurseryBatch: (id: string) => Promise<void>;

  cuppingRecords: CoffeeProcessingRecord[];
  addCuppingRecord: (record: CoffeeProcessingRecord) => Promise<void>;
  deleteCuppingRecord: (id: string) => Promise<void>;

  agriFarmRecords: AgriFarmRecord[];
  addAgriFarmRecord: (record: AgriFarmRecord) => Promise<void>;
  updateAgriFarmRecord: (record: Partial<AgriFarmRecord> & { id: string }) => Promise<void>;
  deleteAgriFarmRecord: (id: string) => Promise<void>;

  feeInvoices: FeeInvoice[];
  addInvoice: (inv: FeeInvoice) => Promise<void>;

  transactions: PaymentTransaction[];
  addTransaction: (tx: PaymentTransaction) => Promise<void>;

  attendance: AttendanceRecord[];
  markAttendance: (rec: AttendanceRecord) => Promise<void>;
  deleteAttendanceRecord: (id: string) => Promise<void>;

  examResults: ExamResult[];
  addExamResult: (exam: ExamResult) => Promise<void>;
  updateExamResult: (exam: Partial<ExamResult> & { id: string }) => Promise<void>;
  deleteExamResult: (id: string) => Promise<void>;

  notifications: NotificationItem[];
  markNotificationRead: (id: string) => Promise<void>;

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

  // Auth & Database State
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isLoggedIn: boolean;
  isLoadingData: boolean;
  dbStatus: {
    connected: boolean;
    databaseName: string;
    storageType: string;
    uriConfigured: boolean;
    instructions: string;
  };
  syncStatus: string | null;
  loginUser: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  registerUser: (data: {
    email: string;
    pass: string;
    name: string;
    role: UserRole;
    phone?: string;
    department?: string;
    studentRegNo?: string;
  }) => Promise<{ success: boolean; message: string }>;
  logoutUser: () => Promise<void>;
  saveToMongoDB: () => Promise<{ success: boolean; message: string }>;
  pullFromDatabase: () => Promise<{ success: boolean; message: string }>;
  seedDatabase: () => Promise<{ success: boolean; message: string }>;
  clearAllData: () => Promise<{ success: boolean; message: string }>;
  checkDbStatus: () => Promise<void>;

  triggerMpesaPayment: (
    phone: string,
    amount: number,
    studentId: string,
    accountRef: string
  ) => Promise<{ success: boolean; receipt?: string; checkoutRequestId?: string; message: string }>;
  confirmSandboxMpesa: (checkoutRequestId: string, outcome?: 'success' | 'failed' | 'cancelled') => Promise<{ success: boolean; message: string }>;

  // Centralized Live Finance State
  financeOverview: FinanceOverviewPayload | null;
  refreshFinanceOverview: (asOfDate?: string, year?: string) => Promise<void>;

  // Courses, Teachers, LMS
  vbitCourses: VBITCourse[];
  addVBITCourse: (course: VBITCourse) => Promise<void>;
  updateVBITCourse: (course: Partial<VBITCourse> & { id: string }) => Promise<void>;
  deleteVBITCourse: (id: string) => Promise<void>;
  teachers: Teacher[];
  addTeacher: (teacher: Teacher) => Promise<void>;
  updateTeacher: (teacher: Partial<Teacher> & { id: string }) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;
  updateTeacherCourses: (teacherId: string, assignedCourses: string[]) => Promise<void>;
  courseNotes: CourseNote[];
  addCourseNote: (note: CourseNote) => Promise<void>;
  deleteCourseNote: (id: string) => Promise<void>;
  courseAssessments: CourseAssessment[];
  addCourseAssessment: (assessment: CourseAssessment) => Promise<void>;
  deleteCourseAssessment: (id: string) => Promise<void>;
  assignStudentCourse: (studentId: string, courseTitle: string) => Promise<void>;

  // HR, Library, Hostels, Inventory
  staffMembers: any[];
  libraryBooks: LibraryBook[];
  hostelRooms: HostelRoom[];
  inventoryItems: any[];
  uploadDocumentFile: (dataUrl: string, originalName: string, category: 'student-photo' | 'lms-note' | 'receipt' | 'general') => Promise<string>;
}

const GUEST_USER: User = {
  id: 'usr-guest',
  name: 'Guest Visitor',
  email: 'guest@vatc.ac.ke',
  role: 'Guest',
  phone: '+254 700 000 000',
  department: 'Public Portal',
  status: 'Active',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRoleState] = useState<UserRole>('Guest');
  const [activeUser, setActiveUser] = useState<User>(GUEST_USER);
  const [roleMatrix, setRoleMatrix] = useState<Record<string, any>>(ROLE_PERMISSION_MATRIX);

  const [students, setStudents] = useState<Student[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [nurseryBatches, setNurseryBatches] = useState<CoffeeNurseryBatch[]>([]);
  const [cuppingRecords, setCuppingRecords] = useState<CoffeeProcessingRecord[]>([]);
  const [agriFarmRecords, setAgriFarmRecords] = useState<AgriFarmRecord[]>([]);
  const [feeInvoices, setFeeInvoices] = useState<FeeInvoice[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [vbitCourses, setVbitCourses] = useState<VBITCourse[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courseNotes, setCourseNotes] = useState<CourseNote[]>([]);
  const [courseAssessments, setCourseAssessments] = useState<CourseAssessment[]>([]);
  const [staffMembers, setStaffMembers] = useState<any[]>([]);
  const [libraryBooks, setLibraryBooks] = useState<LibraryBook[]>([]);
  const [hostelRooms, setHostelRooms] = useState<HostelRoom[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [financeOverview, setFinanceOverview] = useState<FinanceOverviewPayload | null>(null);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState<boolean>(false);
  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vatc_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const setDarkMode = (dark: boolean) => {
    setDarkModeState(dark);
    try {
      localStorage.setItem('vatc_dark_mode', String(dark));
    } catch {
      // ignore
    }
  };

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState({
    connected: false,
    databaseName: 'vatc_erp',
    storageType: 'Checking database status...',
    uriConfigured: false,
    instructions: 'Connecting to VATC server backend...',
  });

  const checkDbStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/db/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus({
          connected: Boolean(data.connected),
          databaseName: data.databaseName || 'vatc_erp',
          storageType: data.storageType || 'Local Persistent Collections Engine',
          uriConfigured: Boolean(data.uriConfigured),
          instructions: data.instructions || '',
        });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    checkDbStatus();
  }, [checkDbStatus]);

  const hydrateFromBootstrap = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const res = await apiFetch('/api/bootstrap');
      if (res.success && res.data) {
        setStudents(res.data.students || []);
        setAdmissions(res.data.admissions || []);
        setNurseryBatches(res.data.nurseryBatches || []);
        setCuppingRecords(res.data.cuppingRecords || []);
        setAgriFarmRecords(res.data.agriFarmRecords || []);
        setFeeInvoices(res.data.feeInvoices || []);
        setTransactions(res.data.transactions || []);
        setAttendance(res.data.attendance || []);
        setExamResults(res.data.examResults || []);
        setAuditLogs(res.data.auditLogs || []);
        setVbitCourses(res.data.vbitCourses || []);
        setTeachers(res.data.teachers || []);
        setCourseNotes(res.data.courseNotes || []);
        setCourseAssessments(res.data.courseAssessments || []);
        setNotifications(res.data.notifications || []);
        setStaffMembers(res.data.staffMembers || []);
        setLibraryBooks(res.data.libraryBooks || []);
        setHostelRooms(res.data.hostelRooms || []);
        setInventoryItems(res.data.inventoryItems || []);
        if (res.data.financeOverview) setFinanceOverview(res.data.financeOverview);
      }
    } catch (err) {
      console.warn('Bootstrap hydrate failed:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  const refreshFinanceOverview = useCallback(async (asOfDate?: string, year?: string) => {
    try {
      const params = new URLSearchParams();
      if (asOfDate) params.set('asOfDate', asOfDate);
      if (year) params.set('year', year);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiFetch(`/api/finance/overview${qs}`);
      if (res.success) {
        if (res.studentScoped) {
          setFeeInvoices(res.invoices || []);
          setTransactions(res.transactions || []);
        } else {
          setFinanceOverview(res);
          if (res.receivablesSummary) {
            // keep invoice/transaction lists in sync as well
            const [invRes, txRes] = await Promise.all([
              apiFetch('/api/finance/invoices').catch(() => null),
              apiFetch('/api/payments/transactions').catch(() => null),
            ]);
            if (invRes?.invoices) setFeeInvoices(invRes.invoices);
            if (txRes?.transactions) setTransactions(txRes.transactions);
          }
        }
      }
    } catch {
      // ignore if user lacks finance permission
    }
  }, []);

  const hasPermission = useCallback(
    (moduleId: ModuleId, action: PermissionAction): boolean => {
      const matrix = roleMatrix[activeRole] || ROLE_PERMISSION_MATRIX[activeRole] || ROLE_PERMISSION_MATRIX['Guest'];
      return Boolean(matrix?.[moduleId]?.[action]);
    },
    [activeRole, roleMatrix]
  );

  const loginUser = async (email: string, pass: string) => {
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      });
      if (data.success && data.user && data.token) {
        setAuthToken(data.token);
        setActiveUser(data.user);
        setActiveRoleState(data.user.role as UserRole);
        if (data.permissions) {
          setRoleMatrix((prev) => ({ ...prev, [data.user.role]: data.permissions }));
        }
        setIsLoggedIn(true);
        setAuthModalOpen(false);
        setActiveTab('dashboard');
        await hydrateFromBootstrap();
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Login failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Login failed' };
    }
  };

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
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: regData.email,
          password: regData.pass,
          name: regData.name,
          role: regData.role,
          phone: regData.phone,
          department: regData.department,
          studentRegNo: regData.studentRegNo,
          consentGiven: true,
        }),
      });
      if (data.success && data.user && data.token) {
        setAuthToken(data.token);
        setActiveUser(data.user);
        setActiveRoleState(data.user.role as UserRole);
        if (data.permissions) {
          setRoleMatrix((prev) => ({ ...prev, [data.user.role]: data.permissions }));
        }
        setIsLoggedIn(true);
        setAuthModalOpen(false);
        setActiveTab('dashboard');
        await hydrateFromBootstrap();
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Registration failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const logoutUser = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setIsLoggedIn(false);
    setActiveUser(GUEST_USER);
    setActiveRoleState('Guest');
    setStudents([]);
    setAdmissions([]);
    setFeeInvoices([]);
    setTransactions([]);
    setFinanceOverview(null);
    setAuditLogs([]);
    setActiveTab('dashboard');
    setAuthModalOpen(true);
  };

  // Only an authenticated Super Admin can preview another perspective in the UI.
  // Backend authorization continues to validate the actual authenticated token.
  const setActiveRole = (role: UserRole) => {
    if (!isLoggedIn || activeUser.role !== 'Super Admin') {
      return;
    }
    setActiveRoleState(role);
    setActiveTab('dashboard');
  };

  const pullFromDatabase = async () => {
    if (!isLoggedIn) return { success: false, message: 'Sign in required to fetch institutional records.' };
    setSyncStatus('Refreshing live records from database...');
    await hydrateFromBootstrap();
    const msg = 'Live records refreshed from normalized database.';
    setSyncStatus(msg);
    setTimeout(() => setSyncStatus(null), 3500);
    return { success: true, message: msg };
  };

  const saveToMongoDB = async () => {
    if (!isLoggedIn) return { success: false, message: 'Sign in required.' };
    setSyncStatus('Verifying database persistence...');
    await hydrateFromBootstrap();
    const msg = 'All records are persisted atomically via REST endpoints.';
    setSyncStatus(msg);
    setTimeout(() => setSyncStatus(null), 3500);
    return { success: true, message: msg };
  };

  const seedDatabase = async () => {
    try {
      const res = await apiFetch('/api/seed', { method: 'POST' });
      await hydrateFromBootstrap();
      return { success: true, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const clearAllData = async () => {
    try {
      const res = await apiFetch('/api/clear-all-data', {
        method: 'POST',
        body: JSON.stringify({ confirmReset: 'CLEAR_VATC_OPERATIONAL_DATA' }),
      });
      await hydrateFromBootstrap();
      return { success: true, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const addAuditLog = (action: string, moduleName: string) => {
    const entry: AuditLog = {
      id: `log-${Date.now()}`,
      userId: activeUser.id,
      userName: activeUser.name,
      role: activeRole,
      action,
      module: moduleName,
      timestamp: new Date().toISOString(),
      ipAddress: 'session',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const addStudent = async (s: Student) => {
    try {
      const res = await apiFetch('/api/students', {
        method: 'POST',
        body: JSON.stringify(s),
      });
      if (res.student) {
        setStudents((prev) => [res.student, ...prev]);
        await refreshFinanceOverview();
      }
      return { success: true, message: res.message, student: res.student };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const updateStudent = async (s: Student) => {
    const res = await apiFetch(`/api/students/${s.id}`, {
      method: 'PUT',
      body: JSON.stringify(s),
    });
    if (res.student) {
      setStudents((prev) => prev.map((item) => (item.id === s.id ? res.student : item)));
      await refreshFinanceOverview();
    }
  };

  const deleteStudent = async (id: string) => {
    await apiFetch(`/api/students/${id}`, { method: 'DELETE' });
    setStudents((prev) => prev.filter((item) => item.id !== id));
    await hydrateFromBootstrap();
  };

  const assignStudentCourse = async (studentId: string, courseTitle: string) => {
    const res = await apiFetch(`/api/students/${studentId}/assign-course`, {
      method: 'POST',
      body: JSON.stringify({ courseTitle }),
    });
    if (res.student) {
      setStudents((prev) => prev.map((s) => (s.id === studentId ? res.student : s)));
    }
  };

  const addAdmission = async (app: AdmissionApplication) => {
    try {
      const res = await apiFetch('/api/admissions', {
        method: 'POST',
        body: JSON.stringify(app),
      });
      if (res.admission) {
        setAdmissions((prev) => [res.admission, ...prev]);
      }
      return { success: true, message: 'Admission application submitted.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const updateAdmission = async (app: Partial<AdmissionApplication> & { id: string }) => {
    const res = await apiFetch(`/api/admissions/${app.id}`, {
      method: 'PUT',
      body: JSON.stringify(app),
    });
    if (res.admission) {
      setAdmissions((prev) => prev.map((a) => (a.id === app.id ? res.admission : a)));
    }
  };

  const updateAdmissionStatus = async (id: string, status: AdmissionApplication['status']) => {
    const res = await apiFetch(`/api/admissions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.admission) {
      setAdmissions((prev) => prev.map((a) => (a.id === id ? res.admission : a)));
    }
    if (res.enrolledStudent) {
      setStudents((prev) => {
        const exists = prev.some((s) => s.id === res.enrolledStudent.id);
        return exists ? prev : [res.enrolledStudent, ...prev];
      });
      await refreshFinanceOverview();
    }
  };

  const deleteAdmission = async (id: string) => {
    await apiFetch(`/api/admissions/${id}`, { method: 'DELETE' });
    setAdmissions((prev) => prev.filter((a) => a.id !== id));
  };

  const addNurseryBatch = async (b: CoffeeNurseryBatch) => {
    const res = await apiFetch('/api/operations/coffee-agri/nursery', {
      method: 'POST',
      body: JSON.stringify(b),
    });
    if (res.batch) setNurseryBatches((prev) => [res.batch, ...prev]);
  };

  const updateNurseryBatch = async (b: Partial<CoffeeNurseryBatch> & { id: string }) => {
    const res = await apiFetch(`/api/operations/coffee-agri/nursery/${b.id}`, {
      method: 'PUT',
      body: JSON.stringify(b),
    });
    if (res.batch) setNurseryBatches((prev) => prev.map((item) => (item.id === b.id ? res.batch : item)));
  };

  const deleteNurseryBatch = async (id: string) => {
    await apiFetch(`/api/operations/coffee-agri/nursery/${id}`, { method: 'DELETE' });
    setNurseryBatches((prev) => prev.filter((item) => item.id !== id));
  };

  const addCuppingRecord = async (r: CoffeeProcessingRecord) => {
    const res = await apiFetch('/api/operations/coffee-agri/cupping', {
      method: 'POST',
      body: JSON.stringify(r),
    });
    if (res.record) setCuppingRecords((prev) => [res.record, ...prev]);
  };

  const deleteCuppingRecord = async (id: string) => {
    await apiFetch(`/api/operations/coffee-agri/cupping/${id}`, { method: 'DELETE' });
    setCuppingRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const addAgriFarmRecord = async (r: AgriFarmRecord) => {
    const res = await apiFetch('/api/operations/coffee-agri/farm', {
      method: 'POST',
      body: JSON.stringify(r),
    });
    if (res.record) setAgriFarmRecords((prev) => [res.record, ...prev]);
  };

  const updateAgriFarmRecord = async (r: Partial<AgriFarmRecord> & { id: string }) => {
    const res = await apiFetch(`/api/operations/coffee-agri/farm/${r.id}`, {
      method: 'PUT',
      body: JSON.stringify(r),
    });
    if (res.record) setAgriFarmRecords((prev) => prev.map((item) => (item.id === r.id ? res.record : item)));
  };

  const deleteAgriFarmRecord = async (id: string) => {
    await apiFetch(`/api/operations/coffee-agri/farm/${id}`, { method: 'DELETE' });
    setAgriFarmRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const addInvoice = async (inv: FeeInvoice) => {
    const res = await apiFetch('/api/finance/invoices', {
      method: 'POST',
      body: JSON.stringify({
        studentId: inv.studentId,
        semester: inv.semester,
        dueDate: inv.dueDate,
        items: inv.items && inv.items.length > 0 ? inv.items : [{ description: 'Tuition Fees', cost: inv.amount }],
      }),
    });
    if (res.invoice) {
      setFeeInvoices((prev) => [res.invoice, ...prev]);
      await hydrateFromBootstrap();
    }
  };

  const addTransaction = async (tx: PaymentTransaction) => {
    const res = await apiFetch('/api/finance/payments/manual', {
      method: 'POST',
      body: JSON.stringify({
        studentId: tx.studentId,
        amount: tx.amount,
        paymentMethod: tx.paymentMethod === 'M-Pesa STK' ? 'Bank Transfer' : tx.paymentMethod,
        transactionRef: tx.transactionRef || tx.receiptNo,
        depositAccountGlCode: tx.paymentMethod === 'Cash' ? '1100' : '1120',
      }),
    });
    if (res.transaction) {
      setTransactions((prev) => [res.transaction, ...prev]);
      await hydrateFromBootstrap();
    }
  };

  const markAttendance = async (rec: AttendanceRecord) => {
    const res = await apiFetch('/api/academics/attendance', {
      method: 'POST',
      body: JSON.stringify(rec),
    });
    if (res.record) setAttendance((prev) => [res.record, ...prev]);
  };

  const deleteAttendanceRecord = async (id: string) => {
    await apiFetch(`/api/academics/attendance/${id}`, { method: 'DELETE' });
    setAttendance((prev) => prev.filter((item) => item.id !== id));
  };

  const addExamResult = async (ex: ExamResult) => {
    const res = await apiFetch('/api/academics/examinations', {
      method: 'POST',
      body: JSON.stringify(ex),
    });
    if (res.examResult) {
      setExamResults((prev) => [res.examResult, ...prev]);
      await hydrateFromBootstrap();
    }
  };

  const updateExamResult = async (ex: Partial<ExamResult> & { id: string }) => {
    const res = await apiFetch(`/api/academics/examinations/${ex.id}`, {
      method: 'PUT',
      body: JSON.stringify(ex),
    });
    if (res.examResult) {
      setExamResults((prev) => prev.map((item) => (item.id === ex.id ? res.examResult : item)));
      await hydrateFromBootstrap();
    }
  };

  const deleteExamResult = async (id: string) => {
    await apiFetch(`/api/academics/examinations/${id}`, { method: 'DELETE' });
    setExamResults((prev) => prev.filter((item) => item.id !== id));
    await hydrateFromBootstrap();
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await apiFetch(`/api/operations/notifications/${id}/read`, { method: 'PATCH' });
    } catch {
      // ignore
    }
  };

  const triggerMpesaPayment = async (
    phoneNumber: string,
    amount: number,
    studentId: string,
    accountRef: string
  ) => {
    try {
      const targetStudent = students.find((s) => s.id === studentId);
      const data = await apiFetch('/api/payments/mpesa-stk', {
        method: 'POST',
        body: JSON.stringify({
          phoneNumber,
          amount,
          accountReference: accountRef,
          studentId,
          studentName: targetStudent?.fullName || 'Student',
        }),
      });

      if (data.success && data.transaction) {
        setTransactions((prev) => [data.transaction, ...prev]);
        return {
          success: true,
          checkoutRequestId: data.CheckoutRequestID,
          message: data.CustomerMessage,
        };
      }
      return { success: false, message: data.error || 'STK Push failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'M-Pesa request failed' };
    }
  };

  const confirmSandboxMpesa = async (
    checkoutRequestId: string,
    outcome: 'success' | 'failed' | 'cancelled' = 'success'
  ) => {
    try {
      const data = await apiFetch(`/api/payments/mpesa-sandbox-confirm/${checkoutRequestId}`, {
        method: 'POST',
        body: JSON.stringify({ outcome }),
      });
      await hydrateFromBootstrap();
      return {
        success: true,
        message:
          data.transaction?.status === 'Completed'
            ? `M-Pesa Callback Confirmed! Receipt: ${data.transaction.receiptNo}`
            : `M-Pesa Transaction Status: ${data.transaction?.status}`,
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Callback simulation failed' };
    }
  };

  const addVBITCourse = async (course: VBITCourse) => {
    const res = await apiFetch('/api/academics/courses', {
      method: 'POST',
      body: JSON.stringify(course),
    });
    if (res.course) setVbitCourses((prev) => [res.course, ...prev]);
  };

  const updateVBITCourse = async (course: Partial<VBITCourse> & { id: string }) => {
    const res = await apiFetch(`/api/academics/courses/${course.id}`, {
      method: 'PUT',
      body: JSON.stringify(course),
    });
    if (res.course) {
      setVbitCourses((prev) => prev.map((c) => (c.id === course.id ? res.course : c)));
    }
  };

  const deleteVBITCourse = async (id: string) => {
    await apiFetch(`/api/academics/courses/${id}`, { method: 'DELETE' });
    setVbitCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const addTeacher = async (teacher: Teacher) => {
    const res = await apiFetch('/api/academics/teachers', {
      method: 'POST',
      body: JSON.stringify(teacher),
    });
    if (res.teacher) {
      setTeachers((prev) => {
        const exists = prev.some((t) => t.id === res.teacher.id || t.email === res.teacher.email);
        return exists
          ? prev.map((t) => (t.id === res.teacher.id || t.email === res.teacher.email ? res.teacher : t))
          : [res.teacher, ...prev];
      });
    }
  };

  const updateTeacher = async (teacher: Partial<Teacher> & { id: string }) => {
    const res = await apiFetch(`/api/academics/teachers/${teacher.id}`, {
      method: 'PUT',
      body: JSON.stringify(teacher),
    });
    if (res.teacher) {
      setTeachers((prev) => prev.map((t) => (t.id === teacher.id ? res.teacher : t)));
    }
  };

  const deleteTeacher = async (id: string) => {
    await apiFetch(`/api/academics/teachers/${id}`, { method: 'DELETE' });
    setTeachers((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTeacherCourses = async (teacherId: string, assignedCourses: string[]) => {
    const res = await apiFetch(`/api/academics/teachers/${teacherId}/courses`, {
      method: 'PUT',
      body: JSON.stringify({ assignedCourses }),
    });
    if (res.teacher) {
      setTeachers((prev) => prev.map((t) => (t.id === teacherId ? res.teacher : t)));
    }
  };

  const addCourseNote = async (note: CourseNote) => {
    const res = await apiFetch('/api/academics/lms/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    });
    if (res.note) setCourseNotes((prev) => [res.note, ...prev]);
  };

  const deleteCourseNote = async (id: string) => {
    await apiFetch(`/api/academics/lms/notes/${id}`, { method: 'DELETE' });
    setCourseNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const addCourseAssessment = async (assessment: CourseAssessment) => {
    const res = await apiFetch('/api/academics/lms/assessments', {
      method: 'POST',
      body: JSON.stringify(assessment),
    });
    if (res.assessment) setCourseAssessments((prev) => [res.assessment, ...prev]);
  };

  const deleteCourseAssessment = async (id: string) => {
    await apiFetch(`/api/academics/lms/assessments/${id}`, { method: 'DELETE' });
    setCourseAssessments((prev) => prev.filter((a) => a.id !== id));
  };

  const uploadDocumentFile = async (
    dataUrl: string,
    originalName: string,
    category: 'student-photo' | 'lms-note' | 'receipt' | 'general'
  ): Promise<string> => {
    const res = await apiFetch('/api/operations/documents/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, originalName, category }),
    });
    return res.document.publicUrl;
  };

  return (
    <AppContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeUser,
        hasPermission,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        admissions,
        addAdmission,
        updateAdmission,
        updateAdmissionStatus,
        deleteAdmission,
        nurseryBatches,
        addNurseryBatch,
        updateNurseryBatch,
        deleteNurseryBatch,
        cuppingRecords,
        addCuppingRecord,
        deleteCuppingRecord,
        agriFarmRecords,
        addAgriFarmRecord,
        updateAgriFarmRecord,
        deleteAgriFarmRecord,
        feeInvoices,
        addInvoice,
        transactions,
        addTransaction,
        attendance,
        markAttendance,
        deleteAttendanceRecord,
        examResults,
        addExamResult,
        updateExamResult,
        deleteExamResult,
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
        isLoadingData,
        dbStatus,
        syncStatus,
        loginUser,
        registerUser,
        logoutUser,
        saveToMongoDB,
        pullFromDatabase,
        seedDatabase,
        clearAllData,
        checkDbStatus,
        triggerMpesaPayment,
        confirmSandboxMpesa,
        financeOverview,
        refreshFinanceOverview,
        vbitCourses,
        addVBITCourse,
        updateVBITCourse,
        deleteVBITCourse,
        teachers,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        updateTeacherCourses,
        courseNotes,
        addCourseNote,
        deleteCourseNote,
        courseAssessments,
        addCourseAssessment,
        deleteCourseAssessment,
        assignStudentCourse,
        staffMembers,
        libraryBooks,
        hostelRooms,
        inventoryItems,
        uploadDocumentFile,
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
