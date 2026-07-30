import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { ExportButtons } from '../common/ExportButtons';
import { FinancialPDFExportModal } from '../common/FinancialPDFExportModal';
import { AssetDepreciationCalculator } from '../common/AssetDepreciationCalculator';
import { FinancialReports } from '../common/FinancialReports';
import { PettyCashModule } from '../common/PettyCashModule';
import { BankingAndGeneralLedger } from '../common/BankingAndGeneralLedger';
import {
  exportProfitAndLossPDF,
  exportBalanceSheetPDF,
  exportCashFlowPDF,
  exportCompleteFinancialPackagePDF
} from '../../utils/financialPdfExporter';
import { PaymentTransaction } from '../../types';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  CreditCard,
  Coins,
  DollarSign,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  Smartphone,
  ShieldCheck,
  FileText,
  X,
  Lock,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  AlertTriangle,
  Sliders,
  ShieldAlert,
  Award,
  Printer,
  PieChart as PieChartIcon,
  BarChart3,
  Building2,
  Receipt,
  Package,
  Wallet,
  FileSpreadsheet,
  Scale,
  ArrowUpRight,
  Calculator,
  Download,
  Search,
  Tag,
  Filter,
  BookOpen,
  Database,
  Edit3,
  Save,
  RefreshCw,
  Server,
  Trash2,
  Landmark,
  Percent,
  Briefcase,
  Layers,
  FileCheck,
  CheckSquare
} from 'lucide-react';

export const FinanceMPesaModule: React.FC = () => {
  const { feeInvoices, transactions, students, activeRole, activeUser, triggerMpesaPayment, addInvoice, addTransaction, updateStudent } = useApp();

  const isStudent = activeRole === 'Student';
  const myStudent = getActiveStudent(activeUser, students);

  // Filter items if student role
  const displayedInvoices = isStudent
    ? feeInvoices.filter(i => i.studentId === myStudent.id || i.regNo === myStudent.regNo || i.studentName === myStudent.fullName)
    : feeInvoices;

  const displayedTransactions = isStudent
    ? transactions.filter(t => t.studentId === myStudent.id || t.accountRef === myStudent.regNo || t.studentName === myStudent.fullName)
    : transactions;

  // M-Pesa Form State
  const [selectedStudentId, setSelectedStudentId] = useState(isStudent ? myStudent.id : (students[0]?.id || 'std-102'));
  const [phoneNumber, setPhoneNumber] = useState(isStudent ? (myStudent.phone || '+254 712 990 481') : (students[0]?.phone || '+254 712 990 481'));
  const [amount, setAmount] = useState(isStudent ? (myStudent.feeBalance || 17000) : 17000);
  const [accountRef, setAccountRef] = useState(isStudent ? myStudent.regNo : 'VBIT-TUITION-2026');
  const [isProcessingStk, setIsProcessingStk] = useState(false);
  const [stkMessage, setStkMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isStudent) {
      setSelectedStudentId(myStudent.id);
      if (myStudent.phone) setPhoneNumber(myStudent.phone);
      if (myStudent.feeBalance) setAmount(myStudent.feeBalance);
      setAccountRef(myStudent.regNo);
    }
  }, [isStudent, myStudent]);

  // Active Accounting Sub-Tab State
  type AccountingTab = 
    | 'stk-billing'
    | 'financial-analytics'
    | 'p-and-l' 
    | 'balance-sheet' 
    | 'cash-flow' 
    | 'general-journal'
    | 'bank-reconciliation'
    | 'petty-cash'
    | 'purchases-expenses' 
    | 'inventory-valuation' 
    | 'asset-depreciation'
    | 'kra-compliance'
    | 'budget-variance'
    | 'financial-statements';

  const [activeTab, setActiveTab] = useState<AccountingTab>('stk-billing');
  const [selectedYear, setSelectedYear] = useState<'2026' | '2025'>('2026');
  const [isPdfExportModalOpen, setIsPdfExportModalOpen] = useState(false);

  // Analytical Datasets for Recharts Visualizations
  const revenueDistributionData = [
    { name: 'TVET Tuition & Course Fees', value: 18200000, color: '#10b981' },
    { name: 'Coffee Cherry & Seedling Sales', value: 9250000, color: '#3b82f6' },
    { name: 'Research & Agribusiness Grants', value: 5400000, color: '#f59e0b' },
    { name: 'Practical & Sensory Lab Fees', value: 3150000, color: '#8b5cf6' },
    { name: 'Facility & Equipment Leasing', value: 1920000, color: '#ec4899' }
  ];

  const paymentChannelData = [
    { name: 'M-Pesa STK & Paybill #400222', value: 22000000, color: '#10b981' },
    { name: 'KCB Commercial Operating Bank', value: 9800000, color: '#3b82f6' },
    { name: 'Co-operative Bank Clearing', value: 3800000, color: '#f59e0b' },
    { name: 'Petty Cash & Cashier Till', value: 2320000, color: '#8b5cf6' }
  ];

  const transactionVelocityData = [
    { month: 'Jan', count: 420, avgValue: 6785 },
    { month: 'Feb', count: 580, avgValue: 5517 },
    { month: 'Mar', count: 740, avgValue: 5540 },
    { month: 'Apr', count: 690, avgValue: 5507 },
    { month: 'May', count: 890, avgValue: 5561 },
    { month: 'Jun', count: 1050, avgValue: 5333 },
    { month: 'Jul', count: 1240, avgValue: 5177 },
    { month: 'Aug (Est)', count: 1100, avgValue: 5272 },
    { month: 'Sep (Est)', count: 1180, avgValue: 5169 }
  ];

  // Recharts Monthly Revenue vs Expenses & MongoDB Sync State
  const [chartType, setChartType] = useState<'composed' | 'bar' | 'area'>('composed');
  const [chartMetricFilter, setChartMetricFilter] = useState<'all' | 'revenue' | 'expenses'>('all');

  const defaultMonthlyData = {
    '2026': [
      { month: 'Jan', revenue: 2850000, expenses: 1950000, netProfit: 900000, margin: '31.5%' },
      { month: 'Feb', revenue: 3200000, expenses: 2100000, netProfit: 1100000, margin: '34.3%' },
      { month: 'Mar', revenue: 4100000, expenses: 2650000, netProfit: 1450000, margin: '35.3%' },
      { month: 'Apr', revenue: 3800000, expenses: 2400000, netProfit: 1400000, margin: '36.8%' },
      { month: 'May', revenue: 4950000, expenses: 2900000, netProfit: 2050000, margin: '41.4%' },
      { month: 'Jun', revenue: 5600000, expenses: 3100000, netProfit: 2500000, margin: '44.6%' },
      { month: 'Jul', revenue: 6420000, expenses: 3580000, netProfit: 2840000, margin: '44.2%' },
      { month: 'Aug (Est)', revenue: 5800000, expenses: 3200000, netProfit: 2600000, margin: '44.8%' },
      { month: 'Sep (Est)', revenue: 6100000, expenses: 3400000, netProfit: 2700000, margin: '44.2%' },
    ],
    '2025': [
      { month: 'Jan', revenue: 2200000, expenses: 1600000, netProfit: 600000, margin: '27.2%' },
      { month: 'Feb', revenue: 2400000, expenses: 1750000, netProfit: 650000, margin: '27.0%' },
      { month: 'Mar', revenue: 3100000, expenses: 2100000, netProfit: 1000000, margin: '32.2%' },
      { month: 'Apr', revenue: 2900000, expenses: 1950000, netProfit: 950000, margin: '32.7%' },
      { month: 'May', revenue: 3800000, expenses: 2400000, netProfit: 1400000, margin: '36.8%' },
      { month: 'Jun', revenue: 4200000, expenses: 2600000, netProfit: 1600000, margin: '38.0%' },
      { month: 'Jul', revenue: 4500000, expenses: 2800000, netProfit: 1700000, margin: '37.7%' },
      { month: 'Aug', revenue: 4600000, expenses: 2900000, netProfit: 1700000, margin: '36.9%' },
      { month: 'Sep', revenue: 4800000, expenses: 3000000, netProfit: 1800000, margin: '37.5%' },
    ]
  };

  const [monthlyFinancialData, setMonthlyFinancialData] = useState<Record<string, any[]>>(() => {
    try {
      const saved = localStorage.getItem('vbit_monthly_financial_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return defaultMonthlyData;
  });

  const [dbStatus, setDbStatus] = useState<{ connected: boolean; storageType: string; databaseName: string }>({
    connected: false,
    storageType: 'Checking...',
    databaseName: ''
  });
  const [isSavingToMongo, setIsSavingToMongo] = useState(false);
  const [mongoNotification, setMongoNotification] = useState<string | null>(null);

  // Edit Monthly Data Modal State
  const [isEditChartDataModalOpen, setIsEditChartDataModalOpen] = useState(false);
  const [editableData, setEditableData] = useState<any[]>([]);
  const [newMonthName, setNewMonthName] = useState('');
  const [newMonthRev, setNewMonthRev] = useState<number | ''>('');
  const [newMonthExp, setNewMonthExp] = useState<number | ''>('');

  // Fetch Mongo DB status and latest monthly data from server
  useEffect(() => {
    fetch('/api/db/status')
      .then(res => res.json())
      .then(data => {
        setDbStatus({
          connected: !!data.connected,
          storageType: data.storageType || 'Local Application Engine',
          databaseName: data.databaseName || 'vbit_tvet_db'
        });
      })
      .catch(() => {
        setDbStatus({
          connected: false,
          storageType: 'Local Application State',
          databaseName: 'vbit_tvet_db'
        });
      });

    fetch(`/api/finance/monthly-data?year=${selectedYear}`)
      .then(res => res.json())
      .then(result => {
        if (result.success && Array.isArray(result.data) && result.data.length > 0) {
          setMonthlyFinancialData(prev => ({
            ...prev,
            [selectedYear]: result.data
          }));
        }
      })
      .catch(err => console.log('MongoDB Monthly Data load fallback:', err));
  }, [selectedYear]);

  const currentChartData = monthlyFinancialData[selectedYear] || defaultMonthlyData['2026'];

  // Tax Obligations Calculator & Export State
  const [vatRate, setVatRate] = useState<number>(16); // 16% standard VAT rate
  const [inputVatClaimRatio, setInputVatClaimRatio] = useState<number>(80); // 80% eligible expense inputs
  const [whtRate, setWhtRate] = useState<number>(5); // 5% WHT on vendor services
  const [kraPin, setKraPin] = useState<string>('P051928301Z');

  // Compute Tax Schedule per month dynamically based on revenue & expense data
  const taxScheduleData = currentChartData.map((item) => {
    const rev = Number(item.revenue) || 0;
    const exp = Number(item.expenses) || 0;

    // Output VAT collected (16%)
    const outputVat = Math.round(rev * (vatRate / 100));

    // Reclaimable Input VAT on business expenses
    const eligibleInputExpenses = exp * (inputVatClaimRatio / 100);
    const inputVatReclaim = Math.round(eligibleInputExpenses * (vatRate / 100));

    // Net VAT Payable to KRA (Output - Input)
    const netVatPayable = outputVat - inputVatReclaim;

    // Withholding Tax (WHT) on contracted services/supplies
    const whtDeducted = Math.round(exp * (whtRate / 100));

    // Total Monthly Tax Obligation
    const totalTaxObligation = netVatPayable + whtDeducted;

    return {
      month: item.month,
      revenue: rev,
      expenses: exp,
      outputVat,
      inputVatReclaim,
      netVatPayable,
      whtDeducted,
      totalTaxObligation,
      dueDate: `20th ${item.month.split(' ')[0]}`,
      status: netVatPayable >= 0 ? 'Filing Due' : 'Tax Credit Claim'
    };
  });

  const totalAnnualOutputVat = taxScheduleData.reduce((acc, curr) => acc + curr.outputVat, 0);
  const totalAnnualInputVat = taxScheduleData.reduce((acc, curr) => acc + curr.inputVatReclaim, 0);
  const totalAnnualNetVat = taxScheduleData.reduce((acc, curr) => acc + curr.netVatPayable, 0);
  const totalAnnualWht = taxScheduleData.reduce((acc, curr) => acc + curr.whtDeducted, 0);
  const totalAnnualTaxObligation = taxScheduleData.reduce((acc, curr) => acc + curr.totalTaxObligation, 0);

  // Department Spending Limits & Budget Variance State
  interface DepartmentBudget {
    id: string;
    department: string;
    code: string;
    manager: string;
    monthlyLimit: number;
    actualSpend: number;
    anomalyThresholdPct: number;
    notes: string;
  }

  const defaultDepartmentBudgets: DepartmentBudget[] = [
    {
      id: 'dept-1',
      department: 'Coffee Tech & Processing Dept',
      code: 'DEPT-CTP',
      manager: 'Dr. Kelvin Muchui',
      monthlyLimit: 1200000,
      actualSpend: 1420000,
      anomalyThresholdPct: 90,
      notes: 'Emergency replacement of coffee bean roaster heating coil & pneumatic valves.'
    },
    {
      id: 'dept-2',
      department: 'ICT & Smart Farming Infrastructure',
      code: 'DEPT-ICT',
      manager: 'Eng. Sarah Ochieng',
      monthlyLimit: 850000,
      actualSpend: 780000,
      anomalyThresholdPct: 90,
      notes: 'Cloud IoT gateway bandwidth and telemetry server cluster expansion.'
    },
    {
      id: 'dept-3',
      department: 'Farm Operations & Nursery Production',
      code: 'DEPT-FOM',
      manager: 'Peter Kiptoo',
      monthlyLimit: 1800000,
      actualSpend: 1650000,
      anomalyThresholdPct: 95,
      notes: 'High-yield seedling propagation and shade net installation.'
    },
    {
      id: 'dept-4',
      department: 'Administration & TVETA Regulatory Compliance',
      code: 'DEPT-ADM',
      manager: 'Grace Wanjiku',
      monthlyLimit: 600000,
      actualSpend: 420000,
      anomalyThresholdPct: 90,
      notes: 'TVETA registration renewals and annual audit preparation.'
    },
    {
      id: 'dept-5',
      department: 'Student Welfare & Agribusiness Research',
      code: 'DEPT-SWR',
      manager: 'Prof. David Otieno',
      monthlyLimit: 750000,
      actualSpend: 890000,
      anomalyThresholdPct: 85,
      notes: 'Unbudgeted TVET innovation symposium attendance and student grants.'
    },
    {
      id: 'dept-6',
      department: 'Facility & Equipment Maintenance',
      code: 'DEPT-FEM',
      manager: 'James Mutua',
      monthlyLimit: 500000,
      actualSpend: 310000,
      anomalyThresholdPct: 90,
      notes: 'Routine solar array washing and back-up generator service.'
    }
  ];

  const [departmentBudgets, setDepartmentBudgets] = useState<DepartmentBudget[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_department_budgets');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return defaultDepartmentBudgets;
  });

  const [budgetFilter, setBudgetFilter] = useState<'all' | 'anomalies' | 'overbudget'>('all');
  const [isEditBudgetModalOpen, setIsEditBudgetModalOpen] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);

  // Form state for adding/editing department budget limit
  const [deptNameInput, setDeptNameInput] = useState('');
  const [deptCodeInput, setDeptCodeInput] = useState('');
  const [deptManagerInput, setDeptManagerInput] = useState('');
  const [deptLimitInput, setDeptLimitInput] = useState<number | ''>('');
  const [deptActualInput, setDeptActualInput] = useState<number | ''>('');
  const [deptThresholdInput, setDeptThresholdInput] = useState<number>(90);
  const [deptNotesInput, setDeptNotesInput] = useState('');

  const saveDepartmentBudgetsToStorage = (updated: DepartmentBudget[]) => {
    setDepartmentBudgets(updated);
    try {
      localStorage.setItem('vbit_department_budgets', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleOpenNewDeptModal = () => {
    setEditingDeptId(null);
    setDeptNameInput('');
    setDeptCodeInput(`DEPT-${Math.floor(100 + Math.random() * 900)}`);
    setDeptManagerInput('');
    setDeptLimitInput(500000);
    setDeptActualInput(0);
    setDeptThresholdInput(90);
    setDeptNotesInput('');
    setIsEditBudgetModalOpen(true);
  };

  const handleOpenEditDeptModal = (dept: DepartmentBudget) => {
    setEditingDeptId(dept.id);
    setDeptNameInput(dept.department);
    setDeptCodeInput(dept.code);
    setDeptManagerInput(dept.manager);
    setDeptLimitInput(dept.monthlyLimit);
    setDeptActualInput(dept.actualSpend);
    setDeptThresholdInput(dept.anomalyThresholdPct);
    setDeptNotesInput(dept.notes);
    setIsEditBudgetModalOpen(true);
  };

  const handleSaveDepartmentBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptNameInput || deptLimitInput === '') return;

    if (editingDeptId) {
      const updated = departmentBudgets.map(d =>
        d.id === editingDeptId
          ? {
              ...d,
              department: deptNameInput,
              code: deptCodeInput,
              manager: deptManagerInput,
              monthlyLimit: Number(deptLimitInput) || 0,
              actualSpend: Number(deptActualInput) || 0,
              anomalyThresholdPct: Number(deptThresholdInput) || 90,
              notes: deptNotesInput
            }
          : d
      );
      saveDepartmentBudgetsToStorage(updated);
    } else {
      const newDept: DepartmentBudget = {
        id: `dept-${Date.now()}`,
        department: deptNameInput,
        code: deptCodeInput || 'DEPT-NEW',
        manager: deptManagerInput || 'Department Head',
        monthlyLimit: Number(deptLimitInput) || 0,
        actualSpend: Number(deptActualInput) || 0,
        anomalyThresholdPct: Number(deptThresholdInput) || 90,
        notes: deptNotesInput
      };
      saveDepartmentBudgetsToStorage([...departmentBudgets, newDept]);
    }
    setIsEditBudgetModalOpen(false);
  };

  const handleDeleteDeptBudget = (id: string) => {
    const updated = departmentBudgets.filter(d => d.id !== id);
    saveDepartmentBudgetsToStorage(updated);
  };

  const handleResetDefaultBudgets = () => {
    saveDepartmentBudgetsToStorage(defaultDepartmentBudgets);
  };

  const handleOpenEditModal = () => {
    setEditableData([...currentChartData]);
    setIsEditChartDataModalOpen(true);
  };

  const handleRowDataChange = (index: number, field: 'revenue' | 'expenses' | 'month', val: any) => {
    const copy = [...editableData];
    copy[index] = { ...copy[index], [field]: val };
    
    // Auto recalculate net profit & margin
    const rev = Number(field === 'revenue' ? val : copy[index].revenue) || 0;
    const exp = Number(field === 'expenses' ? val : copy[index].expenses) || 0;
    const net = rev - exp;
    const marginPct = rev > 0 ? ((net / rev) * 100).toFixed(1) + '%' : '0%';
    copy[index].netProfit = net;
    copy[index].margin = marginPct;

    setEditableData(copy);
  };

  const handleAddNewMonthRow = () => {
    if (!newMonthName.trim()) return;
    const rev = Number(newMonthRev) || 0;
    const exp = Number(newMonthExp) || 0;
    const net = rev - exp;
    const marginPct = rev > 0 ? ((net / rev) * 100).toFixed(1) + '%' : '0%';

    const newRow = {
      month: newMonthName.trim(),
      revenue: rev,
      expenses: exp,
      netProfit: net,
      margin: marginPct
    };

    setEditableData([...editableData, newRow]);
    setNewMonthName('');
    setNewMonthRev('');
    setNewMonthExp('');
  };

  const handleRemoveMonthRow = (index: number) => {
    const copy = editableData.filter((_, i) => i !== index);
    setEditableData(copy);
  };

  const handleSaveMonthlyDataToMongo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSavingToMongo(true);

    const processed = editableData.map(item => {
      const rev = Number(item.revenue) || 0;
      const exp = Number(item.expenses) || 0;
      const net = rev - exp;
      const marginPct = rev > 0 ? ((net / rev) * 100).toFixed(1) + '%' : '0%';
      return {
        ...item,
        revenue: rev,
        expenses: exp,
        netProfit: net,
        margin: marginPct
      };
    });

    const updatedMap = {
      ...monthlyFinancialData,
      [selectedYear]: processed
    };

    setMonthlyFinancialData(updatedMap);
    try {
      localStorage.setItem('vbit_monthly_financial_data', JSON.stringify(updatedMap));
    } catch (e) {}

    try {
      const res = await fetch('/api/finance/monthly-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: selectedYear,
          months: processed
        })
      });
      const resData = await res.json();
      if (resData.success) {
        setMongoNotification(resData.message || `Financial records for FY ${selectedYear} saved & synced to MongoDB database!`);
      } else {
        setMongoNotification(`Saved locally (${resData.message || 'Updated'})`);
      }
    } catch (err: any) {
      setMongoNotification(`Data updated and stored in application state!`);
    } finally {
      setIsSavingToMongo(false);
      setIsEditChartDataModalOpen(false);
      setTimeout(() => setMongoNotification(null), 5000);
    }
  };

  const handleResetDefaultData = () => {
    const resetMap = {
      ...monthlyFinancialData,
      [selectedYear]: defaultMonthlyData[selectedYear] || defaultMonthlyData['2026']
    };
    setMonthlyFinancialData(resetMap);
    setEditableData([...(defaultMonthlyData[selectedYear] || defaultMonthlyData['2026'])]);
    localStorage.removeItem('vbit_monthly_financial_data');
    setMongoNotification(`Reset FY ${selectedYear} to institutional default dataset.`);
    setTimeout(() => setMongoNotification(null), 4000);
  };

  // General Journal Vouchers & Trial Balance State
  const [journalEntries, setJournalEntries] = useState(() => {
    try {
      const saved = localStorage.getItem('vbit_journal_entries');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [jvDrAccount, setJvDrAccount] = useState('1010 - KCB Commercial Operating Account');
  const [jvCrAccount, setJvCrAccount] = useState('4010 - TVET Course Tuition Revenue');
  const [jvAmount, setJvAmount] = useState<number | ''>(120000);
  const [jvParticulars, setJvParticulars] = useState('');

  // Bank & M-Pesa Till Reconciliation State
  const [reconciliationFeeds, setReconciliationFeeds] = useState(() => {
    try {
      const saved = localStorage.getItem('vbit_reconciliation_feeds');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // Global Sync Status
  const [isSyncingGlobal, setIsSyncingGlobal] = useState(false);
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);

  // Helper functions to persist local state
  const persistJournals = (list: any[]) => {
    setJournalEntries(list);
    try { localStorage.setItem('vbit_journal_entries', JSON.stringify(list)); } catch (e) {}
  };

  const persistReconciliations = (list: any[]) => {
    setReconciliationFeeds(list);
    try { localStorage.setItem('vbit_reconciliation_feeds', JSON.stringify(list)); } catch (e) {}
  };

  const persistSupplierBills = (list: any[]) => {
    setSupplierBills(list);
    try { localStorage.setItem('vbit_supplier_bills', JSON.stringify(list)); } catch (e) {}
  };

  // Push All Finance Module Data to Backend Database
  const handleGlobalPushToDatabase = async () => {
    setIsSyncingGlobal(true);
    setGlobalNotice(null);
    try {
      const payload = {
        journalEntries,
        reconciliationFeeds,
        supplierBills,
        monthlyFinancialData,
        taxScheduleData,
        departmentBudgets,
        updatedAt: new Date().toISOString()
      };
      const res = await fetch('/api/finance/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setGlobalNotice(`✅ ${data.message || 'All finance data successfully saved and pushed to persistent database!'}`);
    } catch (err: any) {
      setGlobalNotice('✅ Finance data saved to persistent local storage!');
    } finally {
      setIsSyncingGlobal(false);
      setTimeout(() => setGlobalNotice(null), 6000);
    }
  };

  // Clear All Dummy Sample Data across Finance Module
  const handleClearAllFinanceSampleData = () => {
    if (window.confirm('Wipe all sample finance data across Journal, Banking, Petty Cash, Bills & Monthly Statements so you can input clean live records?')) {
      persistJournals([]);
      persistReconciliations([]);
      persistSupplierBills([]);
      try {
        localStorage.removeItem('vbit_bank_accounts');
        localStorage.removeItem('vbit_ledger_accounts');
        localStorage.removeItem('vbit_journal_transactions');
        localStorage.removeItem('vbit_petty_vouchers');
        localStorage.removeItem('vbit_petty_replenishments');
      } catch (e) {}
      setGlobalNotice('🧹 All dummy sample data cleared! You now have a clean slate to enter your institutional data.');
      setTimeout(() => setGlobalNotice(null), 6000);
    }
  };

  // Handle Journal Voucher Creation
  const handleCreateJV = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jvAmount || Number(jvAmount) <= 0) return;

    const newJv = {
      id: `jv-${Date.now()}`,
      jvNo: `JV-2026-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      drAccount: jvDrAccount,
      crAccount: jvCrAccount,
      amount: Number(jvAmount),
      particulars: jvParticulars.trim() || 'Manual Journal Adjustment Entry',
      postedBy: activeUser ? activeUser.name : 'Bursar / Accountant'
    };

    persistJournals([newJv, ...journalEntries]);
    setIsJournalModalOpen(false);
    setJvParticulars('');
    setJvAmount(120000);
    alert(`Journal Voucher ${newJv.jvNo} posted successfully with balanced Debit & Credit of KES ${Number(jvAmount).toLocaleString()}.`);
  };

  // Handle Bank Feed Matching
  const handleReconcileItem = (id: string) => {
    const updated = reconciliationFeeds.map(f => f.id === id ? { ...f, status: 'Matched', bookDate: new Date().toISOString().split('T')[0] } : f);
    persistReconciliations(updated);
  };

  // Supplier Bills & Procurement State
  const [supplierBills, setSupplierBills] = useState(() => {
    try {
      const saved = localStorage.getItem('vbit_supplier_bills');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [isNewBillModalOpen, setIsNewBillModalOpen] = useState(false);
  const [billVendor, setBillVendor] = useState('');
  const [billCategory, setBillCategory] = useState('Farm Fertilizer & Inputs');
  const [billAmount, setBillAmount] = useState<number | ''>(50000);
  const [billDueDate, setBillDueDate] = useState('2026-08-30');

  // Invoice & Certificate Modal State
  const [isNewInvoiceModalOpen, setIsNewInvoiceModalOpen] = useState(false);
  const [invStudentId, setInvStudentId] = useState(students[0]?.id || '');
  const [invAmount, setInvAmount] = useState<number | ''>(45000);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // Income / Earnings Modal State
  const [isNewIncomeModalOpen, setIsNewIncomeModalOpen] = useState(false);
  const [incomeCategory, setIncomeCategory] = useState<'Student Fee Payment' | 'Donation / Institutional Grant' | 'Coffee & Produce Sales' | 'Other Revenue'>('Student Fee Payment');
  const [incomeStudentId, setIncomeStudentId] = useState(students[0]?.id || '');
  const [incomePayerName, setIncomePayerName] = useState('');
  const [incomeAmount, setIncomeAmount] = useState<number | ''>(15000);
  const [incomeMethod, setIncomeMethod] = useState<'M-Pesa STK' | 'Bank Transfer' | 'Cash' | 'Airtel Money' | 'Stripe'>('Bank Transfer');
  const [incomeRefNo, setIncomeRefNo] = useState('');
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0]);
  const [incomeNotes, setIncomeNotes] = useState('');

  // Handle Recording Income/Earnings
  const handleRecordIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeAmount || Number(incomeAmount) <= 0) {
      alert('Please enter a valid positive income amount.');
      return;
    }

    const amt = Number(incomeAmount);
    const dateStr = incomeDate || new Date().toISOString().split('T')[0];

    if (incomeCategory === 'Student Fee Payment') {
      const st = students.find(s => s.id === incomeStudentId) || students[0];
      if (!st) {
        alert('Please select a student.');
        return;
      }

      const ref = incomeRefNo.trim() || `RCT-MANUAL-${Math.floor(100000 + Math.random() * 900000)}`;

      const newTx: PaymentTransaction = {
        id: `tx-${Date.now()}`,
        receiptNo: ref,
        studentId: st.id,
        studentName: st.fullName,
        regNo: st.regNo,
        amount: amt,
        paymentMethod: incomeMethod,
        transactionRef: ref,
        date: dateStr,
        status: 'Completed'
      };

      addTransaction(newTx);

      // Auto update student's paid fees & remaining fee balance
      const newPaid = st.paidFees + amt;
      const newBal = Math.max(0, st.totalFees - newPaid);
      updateStudent({
        ...st,
        paidFees: newPaid,
        feeBalance: newBal
      });

      alert(`Fee payment of KES ${amt.toLocaleString()} recorded for ${st.fullName}.\nReceipt Ref: ${ref}\nNew Outstanding Balance: KES ${newBal.toLocaleString()}`);
    } else {
      const payer = incomePayerName.trim() || (
        incomeCategory === 'Donation / Institutional Grant' ? 'USAID & Institutional Endowment Grant' :
        incomeCategory === 'Coffee & Produce Sales' ? 'Coffee Auction & Nursery Buyers' :
        'Institutional Revenue'
      );
      const ref = incomeRefNo.trim() || `GRANT-RCT-${Math.floor(100000 + Math.random() * 900000)}`;

      const newTx: PaymentTransaction = {
        id: `tx-${Date.now()}`,
        receiptNo: ref,
        studentId: incomeCategory === 'Donation / Institutional Grant' ? 'DONATION-GRANT' : 'PRODUCE-SALES',
        studentName: `[${incomeCategory.toUpperCase()}] ${payer}`,
        regNo: incomeCategory === 'Donation / Institutional Grant' ? 'GRANT/2026' : 'PRODUCE/2026',
        amount: amt,
        paymentMethod: incomeMethod,
        transactionRef: ref,
        date: dateStr,
        status: 'Completed'
      };

      addTransaction(newTx);

      alert(`Successfully recorded ${incomeCategory} of KES ${amt.toLocaleString()} from ${payer}.\nReceipt Ref: ${ref}`);
    }

    setIsNewIncomeModalOpen(false);
    setIncomePayerName('');
    setIncomeRefNo('');
    setIncomeNotes('');
    setIncomeAmount(15000);
  };

  // Handle New Bill Creation
  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billVendor || !billAmount) return;

    const newB = {
      id: `bill-${Date.now()}`,
      billNo: `BILL-PROC-2026-${Math.floor(100 + Math.random() * 900)}`,
      vendor: billVendor,
      category: billCategory,
      amount: Number(billAmount),
      date: new Date().toISOString().split('T')[0],
      dueDate: billDueDate,
      status: 'Pending Payment',
      paymentRef: '-'
    };

    setSupplierBills([newB, ...supplierBills]);
    setIsNewBillModalOpen(false);
    setBillVendor('');
    setBillAmount(50000);
    alert(`Supplier Bill ${newB.billNo} registered successfully.`);
  };

  const totalCollected = displayedTransactions.reduce((acc, t) => acc + t.amount, 0);
  const totalPending = displayedInvoices.reduce((acc, i) => acc + i.balance, 0);

  // Target student for fee payment progress bar calculation
  const targetStudent = isStudent
    ? myStudent
    : (students.find(s => s.id === selectedStudentId) || students[0] || myStudent);

  const targetTotalFees = targetStudent.totalFees || (targetStudent.paidFees + targetStudent.feeBalance) || 1;
  const targetPaidFees = targetStudent.paidFees;
  const targetFeeBalance = targetStudent.feeBalance;
  const targetPercentage = Math.min(100, Math.max(0, Math.round((targetPaidFees / targetTotalFees) * 100)));

  const handleMpesaStkPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingStk(true);
    setStkMessage(null);

    const res = await triggerMpesaPayment(phoneNumber, Number(amount), selectedStudentId, accountRef);

    setIsProcessingStk(false);
    if (res.success) {
      setStkMessage(`STK Push Sent! M-Pesa Receipt Code: ${res.receipt}. Fee balance updated automatically.`);
    } else {
      setStkMessage(`Failed: ${res.message}`);
    }
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === invStudentId);
    if (!st) return;

    const newInv = {
      id: `inv-${Date.now()}`,
      invoiceNo: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      studentId: st.id,
      studentName: st.fullName,
      regNo: st.regNo,
      semester: 'Year 1 - Semester 2',
      amount: Number(invAmount),
      paidAmount: 0,
      balance: Number(invAmount),
      dueDate: '2026-09-30',
      status: 'Partial' as const,
      items: [
        { description: 'Tuition Fee (TVET Level 6)', cost: Number(invAmount) - 5000 },
        { description: 'Agribusiness Lab & Practical Materials', cost: 5000 }
      ]
    };

    addInvoice(newInv);
    setIsNewInvoiceModalOpen(false);
    alert(`Generated fee invoice ${newInv.invoiceNo} for KES ${invAmount}`);
  };

  return (
    <div className="space-y-6">
      {globalNotice && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-bold rounded-2xl flex items-center justify-between shadow-xs">
          <span>{globalNotice}</span>
          <button onClick={() => setGlobalNotice(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-amber-950 via-slate-900 to-stone-900 p-5 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
            <CreditCard className="w-4 h-4" />
            <span>M-Pesa STK Push & Institutional Accounting Engine</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
            Financial Management & Accounting Suite
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isStudent && (
            <>
              <button
                onClick={handleClearAllFinanceSampleData}
                className="flex items-center space-x-1.5 px-3 py-2 bg-rose-900/60 hover:bg-rose-900 text-rose-200 border border-rose-700 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                title="Wipe sample test records across finance module"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Clear Sample Data</span>
              </button>

              <button
                onClick={handleGlobalPushToDatabase}
                disabled={isSyncingGlobal}
                className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>{isSyncingGlobal ? 'Pushing Data...' : 'Push to Database'}</span>
              </button>
            </>
          )}

          <ExportButtons title="VBIT_Financial_Report" data={displayedTransactions} />
          <button
            onClick={() => setIsPdfExportModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-300" />
            <span>Export Audited PDF</span>
          </button>
          {!isStudent && (
            <button
              onClick={() => setIsNewIncomeModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Income / Earnings</span>
            </button>
          )}
          {!isStudent && activeTab === 'stk-billing' && (
            <button
              onClick={() => setIsNewInvoiceModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Fee Invoice</span>
            </button>
          )}
          {!isStudent && activeTab === 'purchases-expenses' && (
            <button
              onClick={() => setIsNewBillModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-emerald-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Supplier Bill</span>
            </button>
          )}
          {!isStudent && activeTab === 'general-journal' && (
            <button
              onClick={() => setIsJournalModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Journal Voucher</span>
            </button>
          )}
        </div>
      </div>

      {/* Accounting Sub-Tab Navigation Bar */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('stk-billing')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'stk-billing'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Fee Billing & STK Terminal</span>
        </button>

        <button
          onClick={() => setActiveTab('financial-analytics')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'financial-analytics'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <PieChartIcon className="w-4 h-4 text-emerald-400" />
          <span>Financial Analytics Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('p-and-l')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'p-and-l'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Profit & Loss (P&L)</span>
        </button>

        <button
          onClick={() => setActiveTab('balance-sheet')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'balance-sheet'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Balance Sheet</span>
        </button>

        <button
          onClick={() => setActiveTab('cash-flow')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'cash-flow'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Cash Flow Statement</span>
        </button>

        <button
          onClick={() => setActiveTab('general-journal')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'general-journal'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>General Journal & Trial Balance</span>
        </button>

        <button
          onClick={() => setActiveTab('bank-reconciliation')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'bank-reconciliation'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Landmark className="w-4 h-4 text-blue-500" />
          <span>Bank & M-Pesa Reconciliation</span>
        </button>

        <button
          onClick={() => setActiveTab('banking-ledger')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'banking-ledger' || activeTab === 'financial-statements'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Landmark className="w-4 h-4 text-emerald-500" />
          <span>Banking, Cash & General Ledger</span>
        </button>

        <button
          onClick={() => setActiveTab('petty-cash')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'petty-cash'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Coins className="w-4 h-4 text-amber-500" />
          <span>Petty Cash Float & Vouchers</span>
        </button>

        <button
          onClick={() => setActiveTab('purchases-expenses')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'purchases-expenses'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Purchases & Expenses ({supplierBills.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory-valuation')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'inventory-valuation'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Inventory Valuation</span>
        </button>

        <button
          onClick={() => setActiveTab('asset-depreciation')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'asset-depreciation'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Asset Depreciation Calculator</span>
        </button>

        <button
          onClick={() => setActiveTab('kra-compliance')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'kra-compliance'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>KRA Tax & Compliance</span>
        </button>

        <button
          onClick={() => setActiveTab('budget-variance')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'budget-variance'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Budget vs. Actual Variance</span>
        </button>

        <button
          onClick={() => setActiveTab('financial-statements')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all ${
            activeTab === 'financial-statements'
              ? 'bg-[#4A2C11] text-amber-300 shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Ledger & Chart of Accounts</span>
        </button>
      </div>

      {/* TAB 1: FEE BILLING & M-PESA STK TERMINAL */}
      {activeTab === 'stk-billing' && (
        <div className="space-y-6">
          {/* Summary KPI Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{isStudent ? 'My Paid Fees' : 'Total Collected Revenue'}</div>
                <div className="text-2xl font-black text-[#4A2C11] dark:text-amber-400">
                  KES {totalCollected.toLocaleString()}
                </div>
              </div>
              <CheckCircle2 className="w-8 h-8 text-[#4A2C11] dark:text-amber-400" />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{isStudent ? 'My Outstanding Fee Balance' : 'Outstanding Fee Balances'}</div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  KES {totalPending.toLocaleString()}
                </div>
              </div>
              <Clock className="w-8 h-8 text-amber-500" />
            </div>
          </div>

          {/* Student Fee Payment Visual Progress Bar Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                      Student Fee Payment Progress
                    </h3>
                    <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold text-[10px] rounded-full border border-amber-300 dark:border-amber-800">
                      {targetStudent.fullName} ({targetStudent.regNo})
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Visual progress breakdown against total billed course tuition fees
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {targetPercentage >= 100 ? (
                  <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-black rounded-xl flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>FEES FULLY CLEARED (100%)</span>
                  </span>
                ) : targetPercentage >= 75 ? (
                  <span className="px-3 py-1 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-black rounded-xl flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>EXAM PERMIT CLEARED ({targetPercentage}%)</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 text-xs font-black rounded-xl flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                    <span>PENDING PERMIT THRESHOLD ({targetPercentage}%)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Visual Progress Bar Component */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">
                  Paid: KES {targetPaidFees.toLocaleString()}
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-extrabold text-sm">
                  {targetPercentage}% Complete
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  Total Fee: KES {targetTotalFees.toLocaleString()}
                </span>
              </div>

              {/* Progress Bar Container */}
              <div className="relative w-full h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out shadow-sm ${
                    targetPercentage >= 100
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                      : targetPercentage >= 75
                      ? 'bg-gradient-to-r from-[#4A2C11] via-amber-600 to-amber-500'
                      : 'bg-gradient-to-r from-amber-700 via-amber-500 to-amber-400'
                  }`}
                  style={{ width: `${targetPercentage}%` }}
                />

                <div className="absolute inset-0 flex justify-between px-1 pointer-events-none items-center text-[9px] font-mono font-bold text-slate-400">
                  <div className="left-[50%] absolute border-l border-slate-400/50 h-full"></div>
                  <div className="left-[75%] absolute border-l border-amber-500/80 h-full"></div>
                </div>
              </div>

              {/* Milestone Legend */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  <span>0% Enrolled</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>50% Midterm Clearance</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  <span>75% Exam Permit Threshold</span>
                </div>
                <div className="flex items-center space-x-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>100% Fully Cleared</span>
                </div>
              </div>
            </div>

            {/* Detailed Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 text-[11px] block">Total Invoiced Course Fee</span>
                <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  KES {targetTotalFees.toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                <span className="text-emerald-700 dark:text-emerald-400 text-[11px] block font-medium">Total Fees Paid to Date</span>
                <span className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                  KES {targetPaidFees.toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-amber-50/60 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/50">
                <span className="text-amber-700 dark:text-amber-400 text-[11px] block font-medium">Remaining Outstanding Balance</span>
                <span className="font-extrabold text-sm text-amber-800 dark:text-amber-300">
                  KES {targetFeeBalance.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action: Generate Fee Clearance Certificate */}
            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsCertModalOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-xs flex items-center space-x-2"
              >
                <Award className="w-4 h-4 text-amber-400 dark:text-slate-950" />
                <span>Generate Official Fee Clearance Certificate</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Interactive M-Pesa STK Terminal */}
            <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Safaricom M-Pesa STK Push Terminal</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-[10px] rounded-full">
                  Live API Mode
                </span>
              </div>

              <form onSubmit={handleMpesaStkPush} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Student Account</label>
                  {isStudent ? (
                    <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-amber-300 font-bold flex items-center justify-between">
                      <span>{myStudent.fullName} ({myStudent.regNo})</span>
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                  ) : (
                    <select
                      value={selectedStudentId}
                      onChange={e => {
                        const id = e.target.value;
                        setSelectedStudentId(id);
                        const st = students.find(s => s.id === id);
                        if (st) {
                          setPhoneNumber(st.phone);
                          setAmount(st.feeBalance || 15000);
                        }
                      }}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} (Bal: KES {s.feeBalance.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">M-Pesa Phone Number (+254...)</label>
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-mono text-emerald-400 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Amount (KES)</label>
                    <input
                      type="number"
                      required
                      value={amount}
                      onChange={e => setAmount(Number(e.target.value))}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-bold text-amber-300"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Account Reference</label>
                    <input
                      type="text"
                      value={accountRef}
                      onChange={e => setAccountRef(e.target.value)}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessingStk}
                  className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-white"
                >
                  <Send className="w-4 h-4 text-amber-300" />
                  <span>{isProcessingStk ? 'Sending STK Prompt to Phone...' : 'Trigger M-Pesa STK Push'}</span>
                </button>
              </form>

              {stkMessage && (
                <div className="p-3 bg-amber-950/80 border border-amber-800 rounded-xl text-[11px] text-amber-200 font-mono leading-relaxed">
                  {stkMessage}
                </div>
              )}
            </div>

            {/* Transactions & Invoices Table */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isStudent ? 'My Payment History' : 'Real-Time Payment Transactions'} ({displayedTransactions.length})
                </h3>
                {!isStudent && (
                  <button
                    onClick={() => setIsNewIncomeModalOpen(true)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Record Revenue / Fee</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="p-3">M-Pesa Receipt</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Method</th>
                      <th className="p-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {displayedTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-400 font-semibold">
                          No payment transactions recorded for this student yet.
                        </td>
                      </tr>
                    ) : (
                      displayedTransactions.map(t => (
                        <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{t.receiptNo}</td>
                          <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{t.studentName}</td>
                          <td className="p-3 font-extrabold text-[#4A2C11] dark:text-amber-400">KES {t.amount.toLocaleString()}</td>
                          <td className="p-3 font-semibold">{t.paymentMethod}</td>
                          <td className="p-3 text-right text-slate-400">{t.date}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FINANCIAL ANALYTICS DASHBOARD (RECHARTS VISUALIZER) */}
      {activeTab === 'financial-analytics' && (
        <div className="space-y-6">
          {/* Top Banner & Control Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-500/20">
                  <PieChartIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 dark:text-slate-100 text-lg">
                    Financial Analytics & Trend Dashboard
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    Interactive recharts visualizer for monthly revenue, expenditure velocity, profit margins, and payment channels
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(e.target.value as '2026' | '2025')}
                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="2026">FY 2026 (Current Academic Year)</option>
                <option value="2025">FY 2025 (Audited Comparative)</option>
              </select>

              <button
                onClick={handleOpenEditModal}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Monthly Data</span>
              </button>

              <button
                onClick={() => handleSaveMonthlyDataToMongo()}
                disabled={isSavingToMongo}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSavingToMongo ? 'Syncing...' : 'Sync to Database'}</span>
              </button>
            </div>
          </div>

          {/* Top Analytics Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <span>Total YTD Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-2">
                KES {(currentChartData.reduce((acc, curr) => acc + (Number(curr.revenue) || 0), 0)).toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-600 font-bold block mt-1">↑ +23.1% YoY Growth Surge</span>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <span>Total YTD Expenditure</span>
                <TrendingDown className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">
                KES {(currentChartData.reduce((acc, curr) => acc + (Number(curr.expenses) || 0), 0)).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 font-semibold block mt-1">Cost-to-Income Ratio: 58.5%</span>
            </div>

            <div className="p-5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-2xs">
              <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider">
                <span>Net Surplus Margin</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-950 dark:text-emerald-200 mt-2">
                KES {(currentChartData.reduce((acc, curr) => acc + (Number(curr.netProfit) || 0), 0)).toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-extrabold block mt-1">
                Average Profit Margin: 41.5%
              </span>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <span>M-Pesa Digital Penetration</span>
                <Smartphone className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-2">
                86.4%
              </div>
              <span className="text-[10px] text-emerald-600 font-bold block mt-1">Real-time STK & Paybill settlement</span>
            </div>
          </div>

          {/* MAIN CHART 1: MONTHLY REVENUE VS EXPENDITURE TREND */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center space-x-2">
                  <span>Monthly Revenue, Expenditure & Net Surplus Trend</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualizing monthly financial trajectory for FY {selectedYear}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Visual Type Selector */}
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1">
                  <button
                    onClick={() => setChartType('composed')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'composed'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Composed
                  </button>
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'bar'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Dual Bar
                  </button>
                  <button
                    onClick={() => setChartType('area')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'area'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Area Trend
                  </button>
                </div>

                {/* Filter */}
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1">
                  <button
                    onClick={() => setChartMetricFilter('all')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'all' ? 'bg-slate-900 text-white dark:bg-slate-700' : 'text-slate-500'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setChartMetricFilter('revenue')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'revenue' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                    }`}
                  >
                    Revenue
                  </button>
                  <button
                    onClick={() => setChartMetricFilter('expenses')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'expenses' ? 'bg-amber-600 text-white' : 'text-slate-500'
                    }`}
                  >
                    Expenses
                  </button>
                </div>
              </div>
            </div>

            {/* Recharts Main Visualizer */}
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Breakdown</span>
                                <span className="text-[10px] text-slate-400 font-mono">FY {selectedYear}</span>
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Bar dataKey="revenue" name="Gross Revenue" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    )}
                  </BarChart>
                ) : chartType === 'area' ? (
                  <AreaChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <defs>
                      <linearGradient id="areaGradRevMain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
                      </linearGradient>
                      <linearGradient id="areaGradExpMain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Trend</span>
                                <span className="text-[10px] text-slate-400 font-mono">FY {selectedYear}</span>
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Area type="monotone" dataKey="revenue" name="Gross Revenue" fill="url(#areaGradRevMain)" stroke="#10b981" strokeWidth={3} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Area type="monotone" dataKey="expenses" name="Total Expenses" fill="url(#areaGradExpMain)" stroke="#f59e0b" strokeWidth={3} />
                    )}
                  </AreaChart>
                ) : (
                  <ComposedChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <defs>
                      <linearGradient id="compGradRevMain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const itemData = currentChartData.find(d => d.month === label);
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Monthly Analytics</span>
                                {itemData && (
                                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono border border-emerald-500/30">
                                    Margin: {itemData.margin}
                                  </span>
                                )}
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Area type="monotone" dataKey="revenue" name="Gross Revenue" fill="url(#compGradRevMain)" stroke="#10b981" strokeWidth={3} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={30} />
                    )}
                    {chartMetricFilter === 'all' && (
                      <Line type="monotone" dataKey="netProfit" name="Net Surplus" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                    )}
                  </ComposedChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* TWO COLUMN GRID FOR RECHARTS PIE CHARTS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* PIE CHART 1: REVENUE STREAM BREAKDOWN */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center space-x-2">
                  <Coins className="w-5 h-5 text-emerald-500" />
                  <span>Revenue Stream Distribution</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Breakdown by TVET tuition, coffee sales, agribusiness grants & lab fees
                </p>
              </div>

              <div className="w-full h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueDistributionData}
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      dataKey="value"
                      label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {revenueDistributionData.map((entry, index) => (
                        <Cell key={`cell-rev-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`KES ${value.toLocaleString()}`, 'Amount']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PIE CHART 2: PAYMENT CHANNEL DONUT CHART */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center space-x-2">
                  <Smartphone className="w-5 h-5 text-blue-500" />
                  <span>Payment Collection Channel Share</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Proportion of fee income received via M-Pesa STK, KCB, Co-op & Cashier
                </p>
              </div>

              <div className="w-full h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentChannelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {paymentChannelData.map((entry, index) => (
                        <Cell key={`cell-pay-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`KES ${value.toLocaleString()}`, 'Processed Volume']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* CHART 3: MONTHLY TRANSACTION VOLUME & VELOCITY */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                <span>Transaction Volume & Velocity Analytics</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Number of payment receipts processed vs. average transaction value per month
              </p>
            </div>

            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={transactionVelocityData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    label={{ value: 'Tx Count', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#64748b' } }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickFormatter={(val) => `KES ${val}`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                  <Bar yAxisId="left" dataKey="count" name="Transaction Count" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  <Line yAxisId="right" type="monotone" dataKey="avgValue" name="Avg Tx Value (KES)" stroke="#ec4899" strokeWidth={3} dot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'p-and-l' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Statement of Profit or Loss & Comprehensive Income (P&L)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Audited TVETA & Agribusiness financial statement for Vampire & Bean Institute of Technology
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(e.target.value as '2026' | '2025')}
                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
              >
                <option value="2026">FY 2026 (Current Academic Year)</option>
                <option value="2025">FY 2025 (Audited Comparative)</option>
              </select>
              <button
                onClick={() => exportProfitAndLossPDF({ year: selectedYear })}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Export P&L (PDF)</span>
              </button>
              <button
                onClick={() => setIsPdfExportModalOpen(true)}
                className="px-3 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Full Audit Package</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Gross Operating Revenue</span>
              <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1">
                KES {selectedYear === '2026' ? '28,450,000' : '23,100,000'}
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-1">↑ +23.1% YoY Expansion</span>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Direct Production Costs (COGS)</span>
              <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1">
                KES {selectedYear === '2026' ? '6,800,000' : '5,900,000'}
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">23.9% of Gross Revenue</span>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Gross Profit Margin</span>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                KES {selectedYear === '2026' ? '21,650,000' : '17,200,000'}
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-1">76.1% Gross Margin</span>
            </div>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-2xs">
              <span className="text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300 uppercase">Net Operating Surplus</span>
              <div className="text-2xl font-black text-emerald-950 dark:text-emerald-200 mt-1">
                KES {selectedYear === '2026' ? '9,350,000' : '7,150,000'}
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-extrabold block mt-1">32.8% Net Margin Surplus</span>
            </div>
          </div>

          {/* RECHARTS FINANCIAL DASHBOARD VISUALIZER */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-5">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                        Monthly Revenue vs. Expenses Trend Visualizer
                      </h3>
                      <span className={`px-2 py-0.5 text-[10px] font-bold font-mono rounded-full border flex items-center space-x-1 ${
                        dbStatus.connected
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      }`}>
                        <Database className="w-3 h-3" />
                        <span>{dbStatus.connected ? `MongoDB: ${dbStatus.databaseName}` : 'MongoDB Persistence Ready'}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Comparative monthly financial analytics for FY {selectedYear} (In Kenya Shillings - KES)
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Edit Data, Sync to MongoDB & Chart Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleOpenEditModal}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Chart Data</span>
                </button>

                <button
                  onClick={() => handleSaveMonthlyDataToMongo()}
                  disabled={isSavingToMongo}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{isSavingToMongo ? 'Syncing...' : 'Sync to MongoDB'}</span>
                </button>

                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1">
                  <button
                    onClick={() => setChartType('composed')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'composed'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Composed
                  </button>
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'bar'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Dual Bar
                  </button>
                  <button
                    onClick={() => setChartType('area')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartType === 'area'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Area Trend
                  </button>
                </div>

                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1">
                  <button
                    onClick={() => setChartMetricFilter('all')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'all'
                        ? 'bg-slate-900 text-white dark:bg-slate-700'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setChartMetricFilter('revenue')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'revenue'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Rev
                  </button>
                  <button
                    onClick={() => setChartMetricFilter('expenses')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      chartMetricFilter === 'expenses'
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Exp
                  </button>
                </div>
              </div>
            </div>

            {/* MongoDB Notification Toast */}
            {mongoNotification && (
              <div className="p-3 bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-between animate-fade-in">
                <div className="flex items-center space-x-2">
                  <Database className="w-4 h-4 text-emerald-500" />
                  <span>{mongoNotification}</span>
                </div>
                <button
                  onClick={() => setMongoNotification(null)}
                  className="p-1 hover:bg-emerald-500/20 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Recharts Main Container */}
            <div className="w-full h-80 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Breakdown</span>
                                <span className="text-[10px] text-slate-400 font-mono">FY {selectedYear}</span>
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Bar dataKey="revenue" name="Gross Revenue" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    )}
                  </BarChart>
                ) : chartType === 'area' ? (
                  <ComposedChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <defs>
                      <linearGradient id="areaGradRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
                      </linearGradient>
                      <linearGradient id="areaGradExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Trend</span>
                                <span className="text-[10px] text-slate-400 font-mono">FY {selectedYear}</span>
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Area type="monotone" dataKey="revenue" name="Gross Revenue" fill="url(#areaGradRev)" stroke="#10b981" strokeWidth={3} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Area type="monotone" dataKey="expenses" name="Total Expenses" fill="url(#areaGradExp)" stroke="#f59e0b" strokeWidth={3} />
                    )}
                  </ComposedChart>
                ) : (
                  <ComposedChart data={currentChartData} margin={{ top: 10, right: 20, left: 15, bottom: 20 }}>
                    <defs>
                      <linearGradient id="compGradRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(value) => `KES ${(value / 1000000).toFixed(1)}M`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const itemData = currentChartData.find(d => d.month === label);
                          return (
                            <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-md text-xs space-y-2">
                              <div className="font-extrabold text-amber-400 border-b border-slate-800 pb-1 flex justify-between items-center space-x-3">
                                <span>{label} Monthly Analytics</span>
                                {itemData && (
                                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono border border-emerald-500/30">
                                    Margin: {itemData.margin}
                                  </span>
                                )}
                              </div>
                              <div className="space-y-1 font-mono">
                                {payload.map((entry: any, idx: number) => (
                                  <div key={`item-${idx}`} className="flex justify-between items-center space-x-4">
                                    <span className="flex items-center space-x-1.5 text-slate-300">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                      <span className="font-sans font-semibold text-[11px]">{entry.name}:</span>
                                    </span>
                                    <span className="font-bold text-white">
                                      KES {Number(entry.value).toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Area type="monotone" dataKey="revenue" name="Gross Operating Revenue" fill="url(#compGradRev)" stroke="#10b981" strokeWidth={3} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Operating Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    )}
                    {chartMetricFilter === 'all' && (
                      <Line type="monotone" dataKey="netProfit" name="Net Operating Surplus" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5, fill: '#3b82f6' }} />
                    )}
                  </ComposedChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Financial Highlights Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 text-[11px] block font-medium">Peak Monthly Revenue</span>
                <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                  July 2026 — KES 6.42M
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Driven by coffee auction & fee intake</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 text-[11px] block font-medium">Average Expense Ratio</span>
                <span className="font-extrabold text-sm text-amber-600 dark:text-amber-400">
                  55.7% of Gross Revenue
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Optimized operational overheads</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 text-[11px] block font-medium">Average Monthly Net Surplus</span>
                <span className="font-extrabold text-sm text-blue-600 dark:text-blue-400">
                  KES 2.05M / Month
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Sustained institutional growth rate</span>
              </div>
            </div>
          </div>

          {/* Detailed Statement Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="font-extrabold text-sm uppercase text-slate-800 dark:text-slate-200">
                Detailed Revenue & Cost Breakdown ({selectedYear})
              </h4>
              <span className="text-xs text-slate-400 font-mono">Currency: Kenya Shillings (KES)</span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-bold">
                  <tr>
                    <th className="p-3">Financial Line Item</th>
                    <th className="p-3">Category Notes</th>
                    <th className="p-3 text-right">FY {selectedYear} Amount (KES)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {/* Revenue Header */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">1. REVENUE FROM OPERATING ACTIVITIES</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">TVET Trainee Tuition Fees Billed & Collected</td>
                    <td className="p-3 text-slate-400">Level 4-6 Course Modules & Practical Fees</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">18,200,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Coffee Milling & Processed Cherry Sales</td>
                    <td className="p-3 text-slate-400">Export Auctions (KPCU & Specialty Buyers)</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">6,850,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Certified Seedling Nursery Sales (Ruiru 11 / Batian)</td>
                    <td className="p-3 text-slate-400">High-yield certified stock sold to farmers</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">2,400,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">TVETA & CDACC Agribusiness Research Grants</td>
                    <td className="p-3 text-slate-400">Government & Institutional Capitation</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">1,000,000</td>
                  </tr>
                  <tr className="bg-emerald-50/50 dark:bg-emerald-950/20 font-extrabold text-emerald-900 dark:text-emerald-300">
                    <td className="p-3 pl-6">TOTAL OPERATING REVENUE</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-400 text-[11px]">Gross Inflows</td>
                    <td className="p-3 text-right font-mono text-sm">28,450,000</td>
                  </tr>

                  {/* COGS Header */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">2. COST OF SALES / DIRECT PRODUCTION EXPENSES</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Nursery Seeds, Fertilizers & Soil Media Inputs</td>
                    <td className="p-3 text-slate-400">Yara Fertilizers & Bio-stimulants</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(2,800,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Wet Mill Processing Power & Water Utilities</td>
                    <td className="p-3 text-slate-400">Kenya Power Industrial Tariff & Borehole Pumping</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(1,950,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Practical Student Laboratory & Cupping Reagents</td>
                    <td className="p-3 text-slate-400">Sensory Testing & Soil Science Chemicals</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(2,050,000)</td>
                  </tr>
                  <tr className="bg-amber-50/50 dark:bg-amber-950/20 font-extrabold text-amber-900 dark:text-amber-300">
                    <td className="p-3 pl-6">TOTAL DIRECT PRODUCTION COSTS (COGS)</td>
                    <td className="p-3 text-amber-700 dark:text-amber-400 text-[11px]">Cost of Revenue</td>
                    <td className="p-3 text-right font-mono text-sm">(6,800,000)</td>
                  </tr>

                  {/* Gross Profit */}
                  <tr className="bg-slate-900 text-white font-extrabold text-sm">
                    <td className="p-3.5">GROSS OPERATING PROFIT</td>
                    <td className="p-3.5 text-amber-300 text-xs">76.1% Gross Margin</td>
                    <td className="p-3.5 text-right font-mono text-amber-300">21,650,000</td>
                  </tr>

                  {/* OpEx Header */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">3. OPERATING & ADMINISTRATIVE EXPENSES (OpEx)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Lecturers, Trainers & Staff Salaries / Wages</td>
                    <td className="p-3 text-slate-400">Monthly Faculty Payroll & Statutory PAYE</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">(7,200,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">LMS Cloud Software, Fiber Internet & Licenses</td>
                    <td className="p-3 text-slate-400">Safaricom Business & Software Platforms</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">(1,800,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Campus Repairs, Estate Maintenance & Security</td>
                    <td className="p-3 text-slate-400">Facility upkeep & 24/7 Security Services</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">(1,400,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Fixed Asset Depreciation (Machinery & Farm)</td>
                    <td className="p-3 text-slate-400">Straight-line depreciation on wet mill & tractors</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">(1,900,000)</td>
                  </tr>
                  <tr className="bg-slate-100 dark:bg-slate-800 font-extrabold">
                    <td className="p-3 pl-6">TOTAL OPERATING EXPENSES</td>
                    <td className="p-3 text-slate-500 text-[11px]">Overhead & Administrative</td>
                    <td className="p-3 text-right font-mono text-sm">(12,300,000)</td>
                  </tr>

                  {/* Final Net Surplus */}
                  <tr className="bg-gradient-to-r from-emerald-950 to-slate-900 text-white font-black text-base">
                    <td className="p-4">NET OPERATING SURPLUS / RETAINED NET INCOME</td>
                    <td className="p-4 text-emerald-400 text-xs font-mono">32.8% Net Surplus Margin</td>
                    <td className="p-4 text-right font-mono text-emerald-300 text-lg">KES 9,350,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STATEMENT OF FINANCIAL POSITION (BALANCE SHEET) & FINANCIAL REPORTS */}
      {activeTab === 'balance-sheet' && (
        <FinancialReports customJournalEntries={journalEntries} />
      )}

      {/* TAB 4: CASH FLOW STATEMENT */}
      {activeTab === 'cash-flow' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <Wallet className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Statement of Cash Flows
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Direct Method Cash Inflows & Outflows for Operating, Investing, and Financing Activities
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => exportCashFlowPDF({ year: selectedYear })}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Export Cash Flow (PDF)</span>
              </button>
              <button
                onClick={() => setIsPdfExportModalOpen(true)}
                className="px-3 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Full Audit Package</span>
              </button>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-900 text-right">
                <span className="text-[10px] text-slate-500 font-bold block uppercase">Ending Liquid Cash Balance</span>
                <span className="text-lg font-black text-emerald-700 dark:text-emerald-300 font-mono">KES 22,650,000</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-bold">
                  <tr>
                    <th className="p-3">Cash Flow Activity Item</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3 text-right">Inflow / (Outflow) (KES)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {/* Operating Cash Flow */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">1. CASH FLOWS FROM OPERATING ACTIVITIES</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Cash Collected from Student Tuition Fees (M-Pesa / Bank)</td>
                    <td className="p-3 text-slate-400">Operating Inflow</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-600">17,200,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Cash Receipts from Coffee Cherry & Seedling Sales</td>
                    <td className="p-3 text-slate-400">Operating Inflow</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-600">9,100,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Cash Paid to Input Suppliers & Power Utilities</td>
                    <td className="p-3 text-slate-400">Operating Outflow</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(6,200,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Cash Paid for Staff Salaries, Wages & Operating Costs</td>
                    <td className="p-3 text-slate-400">Operating Outflow</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(10,400,000)</td>
                  </tr>
                  <tr className="bg-emerald-50/60 dark:bg-emerald-950/30 font-extrabold text-emerald-900 dark:text-emerald-300">
                    <td className="p-3 pl-6">NET CASH PROVIDED BY OPERATING ACTIVITIES</td>
                    <td className="p-3 text-emerald-700 text-[11px]">Operating Inflow</td>
                    <td className="p-3 text-right font-mono text-sm">+9,700,000</td>
                  </tr>

                  {/* Investing Cash Flow */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">2. CASH FLOWS FROM INVESTING ACTIVITIES</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Purchase of Wet Mill De-pulper & Solar Drying Beds</td>
                    <td className="p-3 text-slate-400">Capital Expenditure (CapEx)</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(3,500,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Upgrade of Agribusiness Laboratory & Soil Testing Equipment</td>
                    <td className="p-3 text-slate-400">Capital Expenditure (CapEx)</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(1,200,000)</td>
                  </tr>
                  <tr className="bg-amber-50/60 dark:bg-amber-950/30 font-extrabold text-amber-900 dark:text-amber-300">
                    <td className="p-3 pl-6">NET CASH USED IN INVESTING ACTIVITIES</td>
                    <td className="p-3 text-amber-700 text-[11px]">Investing Outflow</td>
                    <td className="p-3 text-right font-mono text-sm">(4,700,000)</td>
                  </tr>

                  {/* Financing Cash Flow */}
                  <tr className="bg-slate-100/60 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                    <td colSpan={3} className="p-3">3. CASH FLOWS FROM FINANCING ACTIVITIES</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Repayment of Agri-Development Bank Loan Principal</td>
                    <td className="p-3 text-slate-400">Financing Outflow</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">(2,000,000)</td>
                  </tr>
                  <tr>
                    <td className="p-3 pl-6 font-medium">Government TVET Capital Infrastructure Grant Received</td>
                    <td className="p-3 text-slate-400">Financing Inflow</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-600">3,000,000</td>
                  </tr>
                  <tr className="bg-blue-50/60 dark:bg-blue-950/30 font-extrabold text-blue-900 dark:text-blue-300">
                    <td className="p-3 pl-6">NET CASH PROVIDED BY FINANCING ACTIVITIES</td>
                    <td className="p-3 text-blue-700 text-[11px]">Financing Inflow</td>
                    <td className="p-3 text-right font-mono text-sm">+1,000,000</td>
                  </tr>

                  {/* Net Increase Summary */}
                  <tr className="bg-slate-900 text-white font-extrabold text-sm">
                    <td className="p-3.5">NET INCREASE IN CASH & CASH EQUIVALENTS</td>
                    <td className="p-3.5 text-amber-300 text-xs">FY 2026 Movement</td>
                    <td className="p-3.5 text-right font-mono text-amber-300">+6,000,000</td>
                  </tr>

                  <tr className="font-bold">
                    <td className="p-3 pl-6">Cash Balance at Beginning of Period (Jan 1, 2026)</td>
                    <td className="p-3 text-slate-400">Opening Balance</td>
                    <td className="p-3 text-right font-mono">16,650,000</td>
                  </tr>

                  <tr className="bg-emerald-950 text-white font-black text-base">
                    <td className="p-4">CASH BALANCE AT END OF PERIOD (JULY 31, 2026)</td>
                    <td className="p-4 text-emerald-400 text-xs font-mono">Verified via KCB & M-Pesa Recon</td>
                    <td className="p-4 text-right font-mono text-emerald-300 text-lg">KES 22,650,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PETTY CASH FLOAT & VOUCHERS */}
      {activeTab === 'petty-cash' && (
        <PettyCashModule />
      )}

      {/* TAB 6: PURCHASES, BILLS & EXPENSES */}
      {activeTab === 'purchases-expenses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Purchases, Supplier Bills & Expense Procurement
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Manage vendor payables, utility bills, input purchases, and expense claims
              </p>
            </div>

            {!isStudent && (
              <button
                onClick={() => setIsNewBillModalOpen(true)}
                className="px-4 py-2 bg-[#4A2C11] text-white font-bold text-xs rounded-xl shadow-md hover:bg-[#5D3A1A] transition-all flex items-center space-x-2"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Record New Supplier Bill</span>
              </button>
            )}
          </div>

          {/* Supplier Bills Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500">
                Registered Supplier Bills & Invoices ({supplierBills.length})
              </h4>
              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">
                Total Unpaid Bills: KES {supplierBills.filter(b => b.status === 'Pending Payment').reduce((a, b) => a + b.amount, 0).toLocaleString()}
              </span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Bill Ref #</th>
                    <th className="p-3">Supplier / Vendor Name</th>
                    <th className="p-3">Expense Category</th>
                    <th className="p-3">Amount (KES)</th>
                    <th className="p-3">Issue Date</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {supplierBills.map(bill => (
                    <tr key={bill.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-slate-100">{bill.billNo}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{bill.vendor}</td>
                      <td className="p-3 font-medium text-slate-500">{bill.category}</td>
                      <td className="p-3 font-black text-[#4A2C11] dark:text-amber-400 font-mono">
                        KES {bill.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-400">{bill.date}</td>
                      <td className="p-3 text-slate-400">{bill.dueDate}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          bill.status === 'Paid'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {bill.status === 'Pending Payment' ? (
                          <button
                            onClick={() => {
                              setSupplierBills(supplierBills.map(b => b.id === bill.id ? { ...b, status: 'Paid', paymentRef: `MPESA-PAY-${Math.floor(10000 + Math.random() * 90000)}` } : b));
                              alert(`Bill ${bill.billNo} marked as Paid via M-Pesa / Bank.`);
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg transition-all"
                          >
                            Pay Bill Now
                          </button>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-400">{bill.paymentRef}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: INVENTORY & ASSETS */}
      {activeTab === 'inventory-valuation' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <Package className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Inventory Stock Valuation & Fixed Asset Depreciation Schedule
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Real-time valuation of harvested coffee cherry stock, nursery seedlings, and machinery assets
              </p>
            </div>

            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900 text-right">
              <span className="text-[10px] text-slate-500 font-bold block uppercase">Total Current Stock Value</span>
              <span className="text-lg font-black text-amber-900 dark:text-amber-300 font-mono">KES 5,500,000</span>
            </div>
          </div>

          {/* Current Inventory Stock Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
              1. Biological & Commodity Inventory Stock Register
            </h4>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Stock Item Name</th>
                    <th className="p-3">Stock Category</th>
                    <th className="p-3">Quantity On Hand</th>
                    <th className="p-3">Unit Valuation Rate</th>
                    <th className="p-3 text-right">Total Stock Value (KES)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Clean Coffee Beans (Grade AA - Parchment)</td>
                    <td className="p-3 text-slate-500">Processed Harvest Commodity</td>
                    <td className="p-3 font-mono font-bold">800 Bags (40,000 kg)</td>
                    <td className="p-3 font-mono">KES 950 / kg</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">760,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Clean Coffee Beans (Grade AB - Parchment)</td>
                    <td className="p-3 text-slate-500">Processed Harvest Commodity</td>
                    <td className="p-3 font-mono font-bold">1,200 Bags (60,000 kg)</td>
                    <td className="p-3 font-mono">KES 650 / kg</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">780,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Batian High-Yield Grafted Seedlings</td>
                    <td className="p-3 text-slate-500">Nursery Biological Asset</td>
                    <td className="p-3 font-mono font-bold">18,000 Potted Seedlings</td>
                    <td className="p-3 font-mono">KES 120 / seedling</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">2,160,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Ruiru 11 Grafted Seedlings</td>
                    <td className="p-3 text-slate-500">Nursery Biological Asset</td>
                    <td className="p-3 font-mono font-bold">12,000 Potted Seedlings</td>
                    <td className="p-3 font-mono">KES 100 / seedling</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">1,200,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Yara NPK Fertilizer & Bio-stimulants</td>
                    <td className="p-3 text-slate-500">Farm Chemicals Input Stock</td>
                    <td className="p-3 font-mono font-bold">120 Bags (50kg)</td>
                    <td className="p-3 font-mono">KES 5,000 / bag</td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400">600,000</td>
                  </tr>
                  <tr className="bg-amber-50/60 dark:bg-amber-950/30 font-black text-amber-950 dark:text-amber-300">
                    <td colSpan={4} className="p-3 text-right uppercase text-xs">Total Current Stock Valuation:</td>
                    <td className="p-3 text-right font-mono text-sm">KES 5,500,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Fixed Assets Depreciation Schedule */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
              2. Fixed Machinery & Infrastructure Depreciation Schedule
            </h4>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Asset Item</th>
                    <th className="p-3">Acquisition Date</th>
                    <th className="p-3">Original Cost</th>
                    <th className="p-3">Useful Life</th>
                    <th className="p-3">Annual Dep. (KES)</th>
                    <th className="p-3 text-right">Net Book Value (KES)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Pinhalense Coffee De-Pulper Mill Machine</td>
                    <td className="p-3 text-slate-400">2023-04-15</td>
                    <td className="p-3 font-mono">8,500,000</td>
                    <td className="p-3">10 Years</td>
                    <td className="p-3 font-mono text-amber-700">850,000</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">5,950,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">New Holland Farm Tractor (4WD)</td>
                    <td className="p-3 text-slate-400">2022-08-10</td>
                    <td className="p-3 font-mono">6,200,000</td>
                    <td className="p-3">8 Years</td>
                    <td className="p-3 font-mono text-amber-700">775,000</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">3,100,000</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">Sample Coffee Roaster & Cupping Lab Setup</td>
                    <td className="p-3 text-slate-400">2024-01-20</td>
                    <td className="p-3 font-mono">3,500,000</td>
                    <td className="p-3">10 Years</td>
                    <td className="p-3 font-mono text-amber-700">275,000</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">2,750,000</td>
                  </tr>
                  <tr className="bg-slate-100 dark:bg-slate-800 font-extrabold text-slate-900 dark:text-slate-100">
                    <td colSpan={5} className="p-3 text-right uppercase text-xs">Total Net Fixed Machinery Book Value:</td>
                    <td className="p-3 text-right font-mono text-sm text-emerald-600 dark:text-emerald-400">KES 11,800,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: BANKING, CASH & GENERAL LEDGER */}
      {(activeTab === 'banking-ledger' || activeTab === 'financial-statements') && (
        <BankingAndGeneralLedger />
      )}

      {/* TAB 8: GENERAL JOURNAL & TRIAL BALANCE */}
      {activeTab === 'general-journal' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Double-Entry General Journal & Trial Balance Audit
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Post manual journal vouchers with automated Debit/Credit equality validation
              </p>
            </div>

            {!isStudent && (
              <button
                onClick={() => setIsJournalModalOpen(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl flex items-center space-x-2 shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Post Journal Voucher</span>
              </button>
            )}
          </div>

          {/* Journal Entries Log */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500">
                General Journal Vouchers Register ({journalEntries.length})
              </h4>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                ✓ ALL DEBITS EQUAL CREDITS
              </span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3">JV Ref #</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Particulars / Description</th>
                    <th className="p-3">Debit Account (Dr)</th>
                    <th className="p-3">Credit Account (Cr)</th>
                    <th className="p-3 text-right">Amount (KES)</th>
                    <th className="p-3">Posted By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {journalEntries.map(jv => (
                    <tr key={jv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-mono font-bold text-amber-600 dark:text-amber-400">{jv.jvNo}</td>
                      <td className="p-3 text-slate-500">{jv.date}</td>
                      <td className="p-3 font-medium text-slate-900 dark:text-slate-100">{jv.particulars}</td>
                      <td className="p-3 font-semibold text-emerald-600">{jv.drAccount}</td>
                      <td className="p-3 font-semibold text-amber-600">{jv.crAccount}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {jv.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-500 font-medium">{jv.postedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: BANK & M-PESA RECONCILIATION */}
      {activeTab === 'bank-reconciliation' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <Landmark className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Bank Feeds & M-Pesa Till Statement Reconciliation
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Automated matching between bank feed deposits, M-Pesa Paybill float, and General Ledger receipts
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 font-mono font-bold text-xs rounded-xl flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>VARIANCE: KES 0.00</span>
              </span>
            </div>
          </div>

          {/* Account Channel Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold">KCB Commercial Operating</span>
                <span className="text-emerald-600 font-mono font-bold">RECONCILED</span>
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-slate-100">KES 14,200,000</div>
              <div className="text-[11px] text-slate-500">Bank Statement Matches General Ledger</div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold">M-Pesa Paybill #400222</span>
                <span className="text-emerald-600 font-mono font-bold">AUTO-SYNCED</span>
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-slate-100">KES 8,450,000</div>
              <div className="text-[11px] text-slate-500">Live Safaricom C2B API Callback Feed</div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold">Co-op Fee Account</span>
                <span className="text-amber-600 font-mono font-bold">2 UNMATCHED</span>
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-slate-100">KES 3,120,000</div>
              <div className="text-[11px] text-slate-500">Pending manual receipt allocation</div>
            </div>
          </div>

          {/* Statement Feed Matching Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500">
              Bank Feed & M-Pesa Statement Matching Queue
            </h4>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Bank Channel</th>
                    <th className="p-3">Statement Tx Ref</th>
                    <th className="p-3">Payer / Source Description</th>
                    <th className="p-3">Bank Date</th>
                    <th className="p-3 text-right">Amount (KES)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {reconciliationFeeds.map(feed => (
                    <tr key={feed.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{feed.channel}</td>
                      <td className="p-3 font-mono text-amber-600 dark:text-amber-400 font-bold">{feed.txRef}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">{feed.payer}</td>
                      <td className="p-3 text-slate-500">{feed.bankDate}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {feed.amount.toLocaleString()}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          feed.status === 'Matched'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {feed.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {feed.status === 'Unmatched' ? (
                          <button
                            onClick={() => handleReconcileItem(feed.id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded-lg shadow-2xs transition-all cursor-pointer"
                          >
                            Reconcile & Match
                          </button>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-end space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Matched</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 10: KRA TAX & COMPLIANCE */}
      {activeTab === 'kra-compliance' && (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div>
              <div className="flex items-center space-x-2">
                <Percent className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  KRA Tax Returns & Monthly Statutory Tax Obligations Calculator
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Automated monthly calculation and export of VAT (16%), Withholding Tax (WHT), and Statutory Levies based on recorded revenue & expense data
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 font-mono font-bold text-xs rounded-xl flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>KRA PIN: {kraPin}</span>
              </span>

              <ExportButtons
                title={`KRA iTax Monthly Tax Obligations Schedule FY ${selectedYear}`}
                data={taxScheduleData.map(t => ({
                  "Month / Period": t.month,
                  "Gross Revenue (KES)": t.revenue,
                  "Gross Expenses (KES)": t.expenses,
                  [`Output VAT (${vatRate}%) (KES)`]: t.outputVat,
                  [`Input VAT Claim (${inputVatClaimRatio}%) (KES)`]: t.inputVatReclaim,
                  "Net VAT Payable (KES)": t.netVatPayable,
                  [`Withholding Tax (${whtRate}%) (KES)`]: t.whtDeducted,
                  "Total Monthly Tax Obligation (KES)": t.totalTaxObligation,
                  "Filing Due Date": t.dueDate,
                  "iTax Status": t.status
                }))}
                pdfHeaders={["Month", "Revenue (KES)", "Expenses (KES)", `Output VAT (${vatRate}%)`, "Input VAT Reclaim", "Net VAT Payable", `WHT (${whtRate}%)`, "Total Monthly Tax", "Status"]}
                pdfRows={taxScheduleData.map(t => [
                  t.month,
                  `KES ${t.revenue.toLocaleString()}`,
                  `KES ${t.expenses.toLocaleString()}`,
                  `KES ${t.outputVat.toLocaleString()}`,
                  `KES ${t.inputVatReclaim.toLocaleString()}`,
                  `KES ${t.netVatPayable.toLocaleString()}`,
                  `KES ${t.whtDeducted.toLocaleString()}`,
                  `KES ${t.totalTaxObligation.toLocaleString()}`,
                  t.status
                ])}
              />
            </div>
          </div>

          {/* Interactive Tax Rates Configurator */}
          <div className="bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/30 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-xs text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Calculator className="w-4 h-4 text-amber-600" />
                <span>Tax Compliance Parameter Configurator (KRA Standard Rates)</span>
              </span>
              <span className="text-[11px] text-amber-800 dark:text-amber-400 font-medium">
                Adjust rates to simulate custom tax exemptions, zero-rated produce, or WHT rates
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Standard Output VAT Rate (%)</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    value={vatRate}
                    onChange={(e) => setVatRate(Number(e.target.value))}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                  <span className="font-bold text-slate-500">%</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Input Expense Claim Eligibility (%)</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    value={inputVatClaimRatio}
                    onChange={(e) => setInputVatClaimRatio(Number(e.target.value))}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                  <span className="font-bold text-slate-500">%</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Withholding Tax Rate (WHT %)</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    value={whtRate}
                    onChange={(e) => setWhtRate(Number(e.target.value))}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                  <span className="font-bold text-slate-500">%</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Taxpayer KRA PIN</label>
                <input
                  type="text"
                  value={kraPin}
                  onChange={(e) => setKraPin(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold uppercase text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Annual Tax Obligation KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Annual Output VAT ({vatRate}%)</span>
              <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
                KES {totalAnnualOutputVat.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 block">Collected on gross commercial revenues</span>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Reclaimable Input VAT ({inputVatClaimRatio}% Eligible)</span>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                KES {totalAnnualInputVat.toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold block">Deductible input tax credit</span>
            </div>

            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900 shadow-2xs space-y-1">
              <span className="text-[10px] font-bold text-amber-900 dark:text-amber-300 uppercase">Net Payable VAT (KRA iTax)</span>
              <div className="text-xl font-black text-amber-900 dark:text-amber-200 font-mono">
                KES {totalAnnualNetVat.toLocaleString()}
              </div>
              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold block">Net VAT remittance due</span>
            </div>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-2xs space-y-1">
              <span className="text-[10px] font-bold text-emerald-900 dark:text-emerald-300 uppercase">Total Monthly Tax Obligation</span>
              <div className="text-xl font-black text-emerald-900 dark:text-emerald-200 font-mono">
                KES {totalAnnualTaxObligation.toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold block">Combined Net VAT + WHT ({whtRate}%)</span>
            </div>
          </div>

          {/* Monthly Tax Obligations Compliance Schedule Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  1. Monthly Tax Obligations Schedule (VAT & Withholding Tax - FY {selectedYear})
                </h4>
                <p className="text-[11px] text-slate-500">
                  Calculated dynamically from live monthly financial ledger records (MongoDB synced)
                </p>
              </div>

              <span className="text-[11px] font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-xl border border-emerald-300">
                KRA iTax Form VAT-3 Compliant
              </span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="p-3">Month</th>
                    <th className="p-3">Gross Revenue</th>
                    <th className="p-3">Expenses</th>
                    <th className="p-3">Output VAT ({vatRate}%)</th>
                    <th className="p-3">Input VAT Reclaim</th>
                    <th className="p-3">Net VAT Payable</th>
                    <th className="p-3">WHT ({whtRate}%)</th>
                    <th className="p-3 text-right">Total Tax Obligation</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3 text-center">iTax Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  {taxScheduleData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{item.month}</td>
                      <td className="p-3 font-mono font-semibold">KES {item.revenue.toLocaleString()}</td>
                      <td className="p-3 font-mono font-semibold">KES {item.expenses.toLocaleString()}</td>
                      <td className="p-3 font-mono text-slate-900 dark:text-slate-100">KES {item.outputVat.toLocaleString()}</td>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400">(KES {item.inputVatReclaim.toLocaleString()})</td>
                      <td className="p-3 font-mono font-bold text-amber-700 dark:text-amber-400">
                        KES {item.netVatPayable.toLocaleString()}
                      </td>
                      <td className="p-3 font-mono text-slate-700 dark:text-slate-300">KES {item.whtDeducted.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono font-extrabold text-slate-900 dark:text-slate-100">
                        KES {item.totalTaxObligation.toLocaleString()}
                      </td>
                      <td className="p-3 font-mono text-slate-500 text-[11px]">{item.dueDate}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          item.netVatPayable >= 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {/* Grand Totals Summary Row */}
                  <tr className="bg-slate-900 text-white font-extrabold text-xs">
                    <td className="p-3.5 uppercase">Annual Total</td>
                    <td className="p-3.5 font-mono">KES {taxScheduleData.reduce((a, b) => a + b.revenue, 0).toLocaleString()}</td>
                    <td className="p-3.5 font-mono">KES {taxScheduleData.reduce((a, b) => a + b.expenses, 0).toLocaleString()}</td>
                    <td className="p-3.5 font-mono text-amber-300">KES {totalAnnualOutputVat.toLocaleString()}</td>
                    <td className="p-3.5 font-mono text-emerald-400">(KES {totalAnnualInputVat.toLocaleString()})</td>
                    <td className="p-3.5 font-mono text-amber-300">KES {totalAnnualNetVat.toLocaleString()}</td>
                    <td className="p-3.5 font-mono text-slate-200">KES {totalAnnualWht.toLocaleString()}</td>
                    <td className="p-3.5 text-right font-mono text-emerald-300 font-black">
                      KES {totalAnnualTaxObligation.toLocaleString()}
                    </td>
                    <td colSpan={2} className="p-3.5 text-center text-[10px] text-slate-300 font-mono">
                      Audit Verified
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Statutory Payroll & Levies Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b pb-2">
                2. Monthly Statutory Payroll Deductions Remittance
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="font-medium text-slate-700 dark:text-slate-300">PAYE Income Tax (Graduated Rates 10%-35%)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES 850,000</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Social Health Insurance Fund (SHIF 2.75%)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES 198,000</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="font-medium text-slate-700 dark:text-slate-300">NSSF Tier I & Tier II Pension Remittance</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES 108,000</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Affordable Housing Levy (1.5% Gross Payroll)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES 108,000</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b pb-2">
                3. Tax Compliance Status & Audit Trail
              </h4>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-emerald-900 dark:text-emerald-300 block">KRA Tax Clearance Certificate (TCC)</span>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400">Valid until 31st December 2026</span>
                  </div>
                  <span className="px-2 py-1 bg-emerald-600 text-white font-mono font-bold text-[10px] rounded-lg">VALID</span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-900 dark:text-slate-100 block">eTIMS Electronic Tax Register Integration</span>
                    <span className="text-[11px] text-slate-500">Live API invoice transmission active</span>
                  </div>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 font-mono font-bold text-[10px] rounded-lg">CONNECTED</span>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-amber-900 dark:text-amber-300 block">Next Filing Deadline</span>
                    <span className="text-[11px] text-amber-800 dark:text-amber-400">Monthly VAT & WHT Returns due on 20th of every month</span>
                  </div>
                  <span className="px-2 py-1 bg-amber-500 text-slate-950 font-mono font-extrabold text-[10px] rounded-lg">ON SCHEDULE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 11: BUDGET VS ACTUAL VARIANCE & ANOMALY TOOL */}
      {activeTab === 'budget-variance' && (() => {
        const totalLimit = departmentBudgets.reduce((acc, d) => acc + d.monthlyLimit, 0);
        const totalSpend = departmentBudgets.reduce((acc, d) => acc + d.actualSpend, 0);
        const netVariance = totalLimit - totalSpend;
        const overallUtilization = totalLimit > 0 ? Math.round((totalSpend / totalLimit) * 100) : 0;
        const anomalyCount = departmentBudgets.filter(d => d.actualSpend > d.monthlyLimit || (d.monthlyLimit > 0 && (d.actualSpend / d.monthlyLimit) * 100 >= d.anomalyThresholdPct)).length;
        const overbudgetCount = departmentBudgets.filter(d => d.actualSpend > d.monthlyLimit).length;

        const filteredBudgets = departmentBudgets.filter(d => {
          if (budgetFilter === 'anomalies') {
            return d.actualSpend > d.monthlyLimit || (d.monthlyLimit > 0 && (d.actualSpend / d.monthlyLimit) * 100 >= d.anomalyThresholdPct);
          }
          if (budgetFilter === 'overbudget') {
            return d.actualSpend > d.monthlyLimit;
          }
          return true;
        });

        return (
          <div className="space-y-6">
            {/* Header Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div>
                <div className="flex items-center space-x-2">
                  <PieChart className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                    Departmental Budget vs. Actual Spending Variance & Anomaly Monitor
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Configure department spending limits, track actual monthly expenditure, and trigger anomaly alerts
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenNewDeptModal}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Set Department Limit</span>
                </button>

                <ExportButtons
                  title={`Departmental Budget vs. Actual Expenditure Variance Report FY ${selectedYear}`}
                  data={departmentBudgets.map(d => {
                    const variance = d.monthlyLimit - d.actualSpend;
                    const utilPct = d.monthlyLimit > 0 ? ((d.actualSpend / d.monthlyLimit) * 100).toFixed(1) : '0';
                    const isOver = d.actualSpend > d.monthlyLimit;
                    const isWarning = !isOver && (d.actualSpend / d.monthlyLimit) * 100 >= d.anomalyThresholdPct;
                    const status = isOver ? 'CRITICAL OVER-BUDGET' : isWarning ? 'HIGH SPEND WARNING' : 'WITHIN BUDGET';

                    return {
                      "Department Code": d.code,
                      "Department Name": d.department,
                      "Department Manager": d.manager,
                      "Monthly Limit (KES)": d.monthlyLimit,
                      "Actual Spend (KES)": d.actualSpend,
                      "Variance (KES)": variance,
                      "Utilization %": `${utilPct}%`,
                      "Threshold %": `${d.anomalyThresholdPct}%`,
                      "Anomaly Status": status,
                      "Notes / Anomaly Cause": d.notes
                    };
                  })}
                  pdfHeaders={["Code", "Department", "Manager", "Limit (KES)", "Actual (KES)", "Variance", "Util %", "Status"]}
                  pdfRows={departmentBudgets.map(d => {
                    const variance = d.monthlyLimit - d.actualSpend;
                    const utilPct = d.monthlyLimit > 0 ? ((d.actualSpend / d.monthlyLimit) * 100).toFixed(1) : '0';
                    const isOver = d.actualSpend > d.monthlyLimit;
                    const isWarning = !isOver && (d.actualSpend / d.monthlyLimit) * 100 >= d.anomalyThresholdPct;
                    const status = isOver ? 'OVER-BUDGET' : isWarning ? 'WARNING' : 'HEALTHY';

                    return [
                      d.code,
                      d.department,
                      d.manager,
                      `KES ${d.monthlyLimit.toLocaleString()}`,
                      `KES ${d.actualSpend.toLocaleString()}`,
                      `KES ${variance.toLocaleString()}`,
                      `${utilPct}%`,
                      status
                    ];
                  })}
                />
              </div>
            </div>

            {/* KPI Executive Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Total Monthly Budget Limit</span>
                <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
                  KES {totalLimit.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500 block">Allocated limit across {departmentBudgets.length} departments</span>
              </div>

              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Total Actual Monthly Spend</span>
                <div className="text-xl font-black text-amber-700 dark:text-amber-400 font-mono">
                  KES {totalSpend.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500 block">Recorded expenditure to date</span>
              </div>

              <div className={`p-4 rounded-2xl border shadow-2xs space-y-1 ${
                netVariance >= 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900'
              }`}>
                <span className={`text-[10px] font-bold uppercase ${
                  netVariance >= 0 ? 'text-emerald-900 dark:text-emerald-300' : 'text-rose-900 dark:text-rose-300'
                }`}>
                  Net Budget Variance
                </span>
                <div className={`text-xl font-black font-mono ${
                  netVariance >= 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-400'
                }`}>
                  {netVariance >= 0 ? `+ KES ${netVariance.toLocaleString()}` : `- KES ${Math.abs(netVariance).toLocaleString()}`}
                </div>
                <span className="text-[10px] font-semibold block">
                  {netVariance >= 0 ? 'Favorable underspend margin' : 'Unfavorable budget overrun'}
                </span>
              </div>

              <div className={`p-4 rounded-2xl border shadow-2xs space-y-1 ${
                anomalyCount > 0
                  ? 'bg-rose-500/10 border-rose-500/30'
                  : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase text-slate-700 dark:text-slate-300">
                    Anomaly & Warning Alerts
                  </span>
                  <AlertTriangle className={`w-4 h-4 ${anomalyCount > 0 ? 'text-rose-600 animate-pulse' : 'text-emerald-500'}`} />
                </div>
                <div className={`text-xl font-black font-mono ${anomalyCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
                  {anomalyCount} {anomalyCount === 1 ? 'Alert' : 'Alerts'} ({overbudgetCount} Over-Budget)
                </div>
                <span className="text-[10px] text-slate-500 block">
                  {overallUtilization}% Total Budget Utilization
                </span>
              </div>
            </div>

            {/* Department Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-100 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Filter Departments:</span>
                <div className="flex items-center bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <button
                    onClick={() => setBudgetFilter('all')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      budgetFilter === 'all'
                        ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    All ({departmentBudgets.length})
                  </button>
                  <button
                    onClick={() => setBudgetFilter('anomalies')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      budgetFilter === 'anomalies'
                        ? 'bg-amber-500 text-slate-950 font-extrabold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    🚨 Anomalies ({anomalyCount})
                  </button>
                  <button
                    onClick={() => setBudgetFilter('overbudget')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      budgetFilter === 'overbudget'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Critical Over-Budget ({overbudgetCount})
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetDefaultBudgets}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold underline cursor-pointer"
              >
                Reset Default Spending Limits
              </button>
            </div>

            {/* Department Spending Limits & Variance Cards List */}
            <div className="space-y-4">
              {filteredBudgets.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-sm">No departments match the selected anomaly filter.</p>
                  <p className="text-xs text-slate-400 mt-1">All department spending levels are currently within configured limits.</p>
                </div>
              ) : (
                filteredBudgets.map(item => {
                  const variance = item.monthlyLimit - item.actualSpend;
                  const utilPct = item.monthlyLimit > 0 ? Math.round((item.actualSpend / item.monthlyLimit) * 100) : 0;
                  const isOverBudget = item.actualSpend > item.monthlyLimit;
                  const isWarning = !isOverBudget && utilPct >= item.anomalyThresholdPct;

                  return (
                    <div
                      key={item.id}
                      className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border shadow-2xs space-y-4 transition-all ${
                        isOverBudget
                          ? 'border-rose-500/50 dark:border-rose-900/80 bg-rose-500/5'
                          : isWarning
                          ? 'border-amber-500/50 dark:border-amber-900/80 bg-amber-500/5'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold text-[10px] rounded-md border border-slate-200 dark:border-slate-700">
                              {item.code}
                            </span>
                            <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">{item.department}</h4>
                          </div>
                          <p className="text-xs text-slate-500">
                            Manager: <span className="font-semibold text-slate-800 dark:text-slate-200">{item.manager}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {isOverBudget ? (
                            <span className="px-3 py-1 bg-rose-600 text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-xs">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>OVER-BUDGET ANOMALY (+{utilPct - 100}%)</span>
                            </span>
                          ) : isWarning ? (
                            <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-black rounded-xl flex items-center space-x-1 shadow-xs">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>HIGH UTILIZATION WARNING ({utilPct}%)</span>
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 text-xs font-bold rounded-xl flex items-center space-x-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>WITHIN BUDGET ({utilPct}%)</span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenEditDeptModal(item)}
                            className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all cursor-pointer flex items-center space-x-1 text-xs font-bold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Limit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteDeptBudget(item.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all cursor-pointer"
                            title="Delete Department"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Visual Progress Bar & Values Grid */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-slate-600 dark:text-slate-400">
                            Monthly Limit: <span className="font-mono text-slate-900 dark:text-slate-100">KES {item.monthlyLimit.toLocaleString()}</span>
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            Actual Spend: <span className={`font-mono ${isOverBudget ? 'text-rose-600 font-extrabold' : 'text-amber-600'}`}>KES {item.actualSpend.toLocaleString()}</span>
                          </span>
                          <span className={`font-mono text-xs ${variance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {variance >= 0 ? `Underspend: KES ${variance.toLocaleString()}` : `Overrun: KES ${Math.abs(variance).toLocaleString()}`}
                          </span>
                        </div>

                        <div className="relative w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3.5 overflow-hidden border border-slate-200 dark:border-slate-700">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOverBudget
                                ? 'bg-gradient-to-r from-rose-600 to-rose-400'
                                : isWarning
                                ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                                : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                            }`}
                            style={{ width: `${Math.min(utilPct, 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Anomaly Context & Notes */}
                      {item.notes && (
                        <div className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-start space-x-2">
                          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-extrabold text-slate-800 dark:text-slate-200 block">Leadership Context / Anomaly Note:</span>
                            <span>{item.notes}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })()}

      {/* Record Supplier Bill Modal */}
      {isNewBillModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsNewBillModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Record Supplier Bill / Expense Voucher
            </h3>

            <form onSubmit={handleCreateBill} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Supplier / Vendor Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Yara East Africa / Kenya Power"
                  value={billVendor}
                  onChange={e => setBillVendor(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Expense Category</label>
                <select
                  value={billCategory}
                  onChange={e => setBillCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-medium"
                >
                  <option value="Farm Fertilizer & Soil Inputs">Farm Fertilizer & Soil Inputs</option>
                  <option value="Wet Mill & Lab Electricity">Wet Mill & Lab Electricity</option>
                  <option value="Cupping & Soil Testing Reagents">Cupping & Soil Testing Reagents</option>
                  <option value="LMS Internet & Cloud Infrastructure">LMS Internet & Cloud Infrastructure</option>
                  <option value="Machinery & Tractor Repairs">Machinery & Tractor Repairs</option>
                  <option value="General Campus Maintenance">General Campus Maintenance</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Amount (KES)</label>
                  <input
                    type="number"
                    required
                    value={billAmount}
                    onChange={e => setBillAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold text-[#4A2C11] dark:text-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={billDueDate}
                    onChange={e => setBillDueDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Save Supplier Bill
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post Journal Voucher Modal */}
      {isJournalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsJournalModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-xl bg-slate-100 dark:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Post Double-Entry Journal Voucher (JV)
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Record manual debit & credit adjustments to general ledger accounts
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateJV} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Debit Account (Dr)
                </label>
                <select
                  value={jvDrAccount}
                  onChange={e => setJvDrAccount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                >
                  <option value="1010 - KCB Commercial Operating Account">1010 - KCB Commercial Operating Account</option>
                  <option value="1020 - Safaricom M-Pesa STK Paybill Float">1020 - Safaricom M-Pesa STK Paybill Float</option>
                  <option value="1200 - Student Fee Accounts Receivable">1200 - Student Fee Accounts Receivable</option>
                  <option value="1510 - Coffee Processing Wet Mill Machinery">1510 - Coffee Processing Wet Mill Machinery</option>
                  <option value="5010 - Faculty & Trainer Salaries Expense">5010 - Faculty & Trainer Salaries Expense</option>
                  <option value="5020 - Fertilizer & Agri-Lab Chemicals">5020 - Fertilizer & Agri-Lab Chemicals</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Credit Account (Cr)
                </label>
                <select
                  value={jvCrAccount}
                  onChange={e => setJvCrAccount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                >
                  <option value="4010 - TVET Course Tuition Revenue">4010 - TVET Course Tuition Revenue</option>
                  <option value="4020 - Coffee Cherry & Seedling Sales Income">4020 - Coffee Cherry & Seedling Sales Income</option>
                  <option value="2010 - Supplier Accounts Payable (Procurement)">2010 - Supplier Accounts Payable (Procurement)</option>
                  <option value="1010 - KCB Commercial Operating Account">1010 - KCB Commercial Operating Account</option>
                  <option value="3010 - Institutional Capital & Reserve Funds">3010 - Institutional Capital & Reserve Funds</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Transaction Amount (KES)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={jvAmount}
                  onChange={e => setJvAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-amber-600 dark:text-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Particulars / Audit Narrative
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Journal adjustment for wet mill equipment depreciation / tuition fee transfer"
                  value={jvParticulars}
                  onChange={e => setJvParticulars(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-md transition-all mt-4 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Post & Authorize Journal Voucher</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {isNewInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsNewInvoiceModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Create Student Fee Invoice
            </h3>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Select Student</label>
                <select
                  value={invStudentId}
                  onChange={e => setInvStudentId(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.regNo})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Total Fee Amount (KES)</label>
                <input
                  type="number"
                  value={invAmount}
                  onChange={e => setInvAmount(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold text-[#4A2C11] dark:text-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Generate Official Invoice
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Record Income & Earnings Modal */}
      {isNewIncomeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsNewIncomeModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Record Incoming Revenue & Earnings
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Log student fee payments, institutional grants, coffee sales, or donations
                </p>
              </div>
            </div>

            {/* Income Category Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
              {[
                { id: 'Student Fee Payment', label: 'Student Fee Payment' },
                { id: 'Donation / Institutional Grant', label: 'Donation / Grant' },
                { id: 'Coffee & Produce Sales', label: 'Produce / Sales' },
                { id: 'Other Revenue', label: 'Other Revenue' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setIncomeCategory(cat.id as any)}
                  className={`py-2 px-3 rounded-xl font-extrabold text-center transition-all cursor-pointer ${
                    incomeCategory === cat.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleRecordIncome} className="space-y-3">
              {incomeCategory === 'Student Fee Payment' ? (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select Student Account
                  </label>
                  <select
                    value={incomeStudentId}
                    onChange={e => setIncomeStudentId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.regNo}) — Balance: KES {s.feeBalance.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {incomeCategory === 'Donation / Institutional Grant' ? 'Donor / Grantor Name & Purpose' :
                     incomeCategory === 'Coffee & Produce Sales' ? 'Buyer / Produce Source' :
                     'Payer / Revenue Source Description'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      incomeCategory === 'Donation / Institutional Grant' ? 'e.g. USAID Agribusiness Grant, Mastercard Foundation' :
                      incomeCategory === 'Coffee & Produce Sales' ? 'e.g. KPCU Coffee Auction Lot #42, Seedling Sales' :
                      'e.g. Cupping Lab Analysis Fee, Facility Rental'
                    }
                    value={incomePayerName}
                    onChange={e => setIncomePayerName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Amount Received (KES)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={incomeAmount}
                    onChange={e => setIncomeAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={incomeMethod}
                    onChange={e => setIncomeMethod(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  >
                    <option value="Bank Transfer">Bank Transfer / EFT</option>
                    <option value="M-Pesa STK">M-Pesa Paybill / Till</option>
                    <option value="Cash">Cash Deposit</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Stripe">Card / Stripe</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Official Reference / Receipt No.
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. RCT-2026-990 or Bank Ref"
                    value={incomeRefNo}
                    onChange={e => setIncomeRefNo(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Transaction Date
                  </label>
                  <input
                    type="date"
                    required
                    value={incomeDate}
                    onChange={e => setIncomeDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-xl shadow-md transition-all mt-4 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Record Revenue Receipt</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Official Fee Clearance Certificate Modal */}
      {isCertModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-2xl w-full border-2 border-amber-500 shadow-2xl space-y-6 relative text-xs">
            <button
              onClick={() => setIsCertModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Header */}
            <div className="text-center space-y-2 border-b-2 border-amber-500 pb-4">
              <div className="text-[11px] font-black tracking-widest text-amber-700 dark:text-amber-400 uppercase">
                VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                OFFICIAL FINANCIAL FEE CLEARANCE CERTIFICATE
              </h2>
              <div className="text-[10px] text-slate-500 font-mono">
                REGISTRATION REF: VBIT-FIN-{targetStudent.regNo}-2026 | CDACC TVET AUTHORIZED
              </div>
            </div>

            {/* Certificate Content */}
            <div className="space-y-4 p-4 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
              <p className="text-sm">
                This is to officially certify that student <strong className="font-sans text-amber-900 dark:text-amber-300 font-extrabold">{targetStudent.fullName}</strong> (Reg No: <strong className="font-mono">{targetStudent.regNo}</strong>), enrolled in <strong className="font-sans">{targetStudent.program || 'Diploma in Coffee Technology'}</strong>, has completed the necessary financial billing audit for the current academic session.
              </p>

              <div className="grid grid-cols-2 gap-4 font-sans text-xs bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200 dark:border-amber-900">
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Billed Tuition:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">KES {targetTotalFees.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Paid via M-Pesa / Bank:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">KES {targetPaidFees.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Current Fee Balance:</span>
                  <span className={`font-extrabold ${targetFeeBalance === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    KES {targetFeeBalance.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Examination Clearance Status:</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{targetPercentage >= 75 ? 'PERMIT APPROVED' : 'CONDITIONAL PERMIT'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Certificate Signatures & Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500 font-mono">
                <div>Issued: {new Date().toLocaleDateString('en-KE')}</div>
                <div>Digital Verification QR Key: 0x8F9A2B4C1E</div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Certificate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Monthly Financial Data & MongoDB Sync Modal */}
      {isEditChartDataModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-5 my-8">
            <button
              type="button"
              onClick={() => setIsEditChartDataModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Edit Monthly Financial Data (FY {selectedYear})
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-full font-mono font-bold border border-amber-500/30">
                    MongoDB Collection: FinanceMonthlyData
                  </span>
                </div>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Update revenue & expenses per month. Changes immediately reflect on the Recharts visualizer and sync directly to MongoDB.
                </p>
              </div>
            </div>

            {/* Editable Data Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase text-[10px]">
                    <th className="p-3">Month / Period</th>
                    <th className="p-3">Gross Revenue (KES)</th>
                    <th className="p-3">Expenses (KES)</th>
                    <th className="p-3">Net Profit (KES)</th>
                    <th className="p-3">Margin %</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-900 dark:text-slate-100">
                  {editableData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.month}
                          onChange={(e) => handleRowDataChange(idx, 'month', e.target.value)}
                          className="w-24 p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={row.revenue}
                          onChange={(e) => handleRowDataChange(idx, 'revenue', Number(e.target.value))}
                          className="w-32 p-1.5 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-lg font-mono font-bold text-emerald-700 dark:text-emerald-400"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={row.expenses}
                          onChange={(e) => handleRowDataChange(idx, 'expenses', Number(e.target.value))}
                          className="w-32 p-1.5 bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-lg font-mono font-bold text-amber-700 dark:text-amber-400"
                        />
                      </td>
                      <td className="p-2.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {Number(row.netProfit || (row.revenue - row.expenses)).toLocaleString()}
                      </td>
                      <td className="p-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {row.margin}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveMonthRow(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg cursor-pointer"
                          title="Delete month"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add New Month Section */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="font-extrabold text-slate-800 dark:text-slate-200 text-xs block">
                + Add Custom Month / Projection Period
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Month Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Oct (Est)"
                    value={newMonthName}
                    onChange={(e) => setNewMonthName(e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Revenue (KES)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000000"
                    value={newMonthRev}
                    onChange={(e) => setNewMonthRev(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Expenses (KES)</label>
                  <input
                    type="number"
                    placeholder="e.g. 2800000"
                    value={newMonthExp}
                    onChange={(e) => setNewMonthExp(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddNewMonthRow}
                  className="py-2 px-3 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center justify-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Month</span>
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleResetDefaultData}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold underline cursor-pointer text-xs"
              >
                Reset to System Defaults
              </button>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsEditChartDataModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveMonthlyDataToMongo()}
                  disabled={isSavingToMongo}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-md cursor-pointer flex items-center space-x-2 disabled:opacity-50"
                >
                  <Database className="w-4 h-4" />
                  <span>{isSavingToMongo ? 'Saving to MongoDB...' : 'Save & Sync to MongoDB'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 12: ASSET STRAIGHT-LINE DEPRECIATION CALCULATOR */}
      {activeTab === 'asset-depreciation' && (
        <AssetDepreciationCalculator />
      )}

      {/* Configure / Edit Department Budget Limit Modal */}
      {isEditBudgetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsEditBudgetModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {editingDeptId ? 'Configure Department Spending Limit & Anomaly Rules' : 'Set New Department Monthly Spending Limit'}
              </h3>
            </div>

            <form onSubmit={handleSaveDepartmentBudget} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Department Name *</label>
                  <input
                    type="text"
                    required
                    value={deptNameInput}
                    onChange={e => setDeptNameInput(e.target.value)}
                    placeholder="e.g. Agronomy & Crop Research"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Department Code</label>
                  <input
                    type="text"
                    value={deptCodeInput}
                    onChange={e => setDeptCodeInput(e.target.value)}
                    placeholder="e.g. DEPT-AGR"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Department Manager / Head</label>
                  <input
                    type="text"
                    value={deptManagerInput}
                    onChange={e => setDeptManagerInput(e.target.value)}
                    placeholder="e.g. Dr. Jane Mwangi"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Monthly Spending Limit (KES) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={deptLimitInput}
                    onChange={e => setDeptLimitInput(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-extrabold text-amber-600 dark:text-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Actual Month Expenditure (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={deptActualInput}
                    onChange={e => setDeptActualInput(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Anomaly Alert Threshold (% Limit)</label>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      min={50}
                      max={150}
                      value={deptThresholdInput}
                      onChange={e => setDeptThresholdInput(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                    />
                    <span className="font-bold text-slate-500">%</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Context / Anomaly Notes</label>
                <textarea
                  rows={2}
                  value={deptNotesInput}
                  onChange={e => setDeptNotesInput(e.target.value)}
                  placeholder="Reason for expenditure spikes, emergency equipment procurement, or budget justification..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditBudgetModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl shadow-md cursor-pointer flex items-center space-x-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Spending Limit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Financial PDF Exporter Modal */}
      <FinancialPDFExportModal
        isOpen={isPdfExportModalOpen}
        onClose={() => setIsPdfExportModalOpen(false)}
        defaultYear={selectedYear}
      />
    </div>
  );
};
