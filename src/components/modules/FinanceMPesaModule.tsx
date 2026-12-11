import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { apiFetch } from '../../utils/apiClient';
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
} from '../../utils/financialPdfExporter';
import { PaymentTransaction } from '../../types';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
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
  Award,
  Printer,
  PieChart as PieChartIcon,
  BarChart3,
  Receipt,
  Package,
  Wallet,
  FileSpreadsheet,
  Scale,
  Calculator,
  Download,
  BookOpen,
  RefreshCw,
  Landmark,
  Percent,
  RotateCcw,
  Trash2,
  CheckSquare,
  Edit3,
} from 'lucide-react';

type AccountingTab =
  | 'stk-billing'
  | 'financial-analytics'
  | 'p-and-l'
  | 'balance-sheet'
  | 'cash-flow'
  | 'general-journal'
  | 'bank-reconciliation'
  | 'banking-ledger'
  | 'petty-cash'
  | 'purchases-expenses'
  | 'inventory-valuation'
  | 'asset-depreciation'
  | 'kra-compliance'
  | 'budget-variance'
  | 'financial-statements';

const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

export const FinanceMPesaModule: React.FC = () => {
  const {
    feeInvoices,
    transactions,
    students,
    activeRole,
    activeUser,
    hasPermission,
    financeOverview,
    refreshFinanceOverview,
    pullFromDatabase,
    triggerMpesaPayment,
    confirmSandboxMpesa,
    addInvoice,
    addTransaction,
  } = useApp();

  const isStudent = activeRole === 'Student';
  const canEdit = hasPermission('finance', 'canEdit');
  const canApprove = hasPermission('finance', 'canApprove');
  const canDelete = hasPermission('finance', 'canDelete');
  const myStudent = getActiveStudent(activeUser, students);

  const [activeTab, setActiveTab] = useState<AccountingTab>('stk-billing');
  const [selectedYear, setSelectedYear] = useState<'2026' | '2025' | '2024'>('2026');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPdfExportModalOpen, setIsPdfExportModalOpen] = useState(false);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 6000);
  };

  // Student-scoped invoices & transactions
  const displayedInvoices = useMemo(
    () =>
      isStudent
        ? feeInvoices.filter(
            (i) => i.studentId === myStudent.id || i.regNo === myStudent.regNo || i.studentName === myStudent.fullName
          )
        : feeInvoices,
    [isStudent, feeInvoices, myStudent]
  );

  const displayedTransactions = useMemo(
    () =>
      isStudent
        ? transactions.filter(
            (t) =>
              t.studentId === myStudent.id ||
              t.regNo === myStudent.regNo ||
              t.accountRef === myStudent.regNo ||
              t.studentName === myStudent.fullName
          )
        : transactions,
    [isStudent, transactions, myStudent]
  );

  // M-Pesa STK Form State
  const [selectedStudentId, setSelectedStudentId] = useState(isStudent ? myStudent.id : students[0]?.id || '');
  const [phoneNumber, setPhoneNumber] = useState(isStudent ? myStudent.phone || '' : students[0]?.phone || '');
  const [amount, setAmount] = useState<number | ''>(isStudent ? (myStudent.feeBalance || '') : (students[0]?.feeBalance || ''));
  const [accountRef, setAccountRef] = useState(isStudent ? myStudent.regNo : (students[0]?.regNo || ''));
  const [isProcessingStk, setIsProcessingStk] = useState(false);
  const [stkMessage, setStkMessage] = useState<{ text: string; checkoutRequestId?: string } | null>(null);

  useEffect(() => {
    if (isStudent) {
      setSelectedStudentId(myStudent.id);
      if (myStudent.phone) setPhoneNumber(myStudent.phone);
      if (myStudent.feeBalance) setAmount(myStudent.feeBalance);
      setAccountRef(myStudent.regNo || '');
    } else if (!selectedStudentId && students.length > 0) {
      setSelectedStudentId(students[0].id);
      setPhoneNumber(students[0].phone || '');
      setAmount(students[0].feeBalance || '');
      setAccountRef(students[0].regNo || '');
    }
  }, [isStudent, myStudent, students, selectedStudentId]);

  const targetStudent = isStudent
    ? myStudent
    : students.find((s) => s.id === selectedStudentId) || students[0] || myStudent;

  const targetTotalFees = targetStudent.totalFees || targetStudent.paidFees + targetStudent.feeBalance || 1;
  const targetPaidFees = targetStudent.paidFees || 0;
  const targetFeeBalance = targetStudent.feeBalance || 0;
  const targetPercentage = Math.min(100, Math.max(0, Math.round((targetPaidFees / targetTotalFees) * 100)));

  const totalCollected = useMemo(
    () =>
      displayedTransactions
        .filter((t) => t.status === 'Completed')
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0),
    [displayedTransactions]
  );
  const totalPending = useMemo(
    () => displayedInvoices.reduce((acc, i) => acc + (Number(i.balance) || 0), 0),
    [displayedInvoices]
  );

  // Live Overview Slices
  const coaList = financeOverview?.chartOfAccounts || [];
  const bankAccounts = financeOverview?.bankAccounts || [];
  const journalEntries = financeOverview?.journalEntries || [];
  const trialBalance = financeOverview?.trialBalance || { rows: [], totalDebits: 0, totalCredits: 0, isBalanced: true };
  const inc = financeOverview?.incomeStatement;
  const bs = financeOverview?.balanceSheet;
  const cf = financeOverview?.cashFlow;
  const monthlyData = financeOverview?.monthlyData || [];
  const supplierBills = financeOverview?.supplierBills || [];
  const inventoryVal = financeOverview?.inventoryValuation || { items: [], totalValue: 0 };
  const budgets = financeOverview?.budgets || [];
  const taxCompliance = financeOverview?.taxCompliance;
  const reconciliations = financeOverview?.reconciliations || [];

  const expenseAccounts = useMemo(() => coaList.filter((a: any) => a.class === 'Expense'), [coaList]);
  const revenueAccounts = useMemo(() => coaList.filter((a: any) => a.class === 'Revenue'), [coaList]);
  const cashBankAccounts = useMemo(
    () => coaList.filter((a: any) => ['1100', '1110', '1120', '1020'].includes(a.code)),
    [coaList]
  );

  // Analytics Chart State
  const [chartType, setChartType] = useState<'composed' | 'bar' | 'area'>('composed');
  const [chartMetricFilter, setChartMetricFilter] = useState<'all' | 'revenue' | 'expenses'>('all');

  const revenueMixData = useMemo(() => {
    const lines = inc?.revenueLines || [];
    if (lines.length === 0) return [{ name: 'No Revenue Posted Yet', value: 1, color: '#94a3b8' }];
    return lines.map((l: any, i: number) => ({
      name: `${l.code} ${l.name}`,
      value: Math.max(0, Number(l.amount || 0)),
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
  }, [inc]);

  const paymentMethodMix = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of transactions.filter((tx) => tx.status === 'Completed')) {
      counts.set(t.paymentMethod, (counts.get(t.paymentMethod) || 0) + Number(t.amount || 0));
    }
    const entries = Array.from(counts.entries()).map(([name, value], i) => ({
      name,
      value,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
    return entries.length > 0 ? entries : [{ name: 'No Completed Receipts', value: 1, color: '#94a3b8' }];
  }, [transactions]);

  // Modals State
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [isNewInvoiceModalOpen, setIsNewInvoiceModalOpen] = useState(false);
  const [invStudentId, setInvStudentId] = useState(students[0]?.id || '');
  const [invSemester, setInvSemester] = useState('Year 1 - Semester 2');
  const [invAmount, setInvAmount] = useState<number | ''>(45000);
  const [invDescription, setInvDescription] = useState('TVET Tuition & Agribusiness Lab Fees');

  const [isNewIncomeModalOpen, setIsNewIncomeModalOpen] = useState(false);
  const [incomeCategory, setIncomeCategory] = useState<'Student Fee Payment' | 'Institutional Revenue'>('Student Fee Payment');
  const [incomeStudentId, setIncomeStudentId] = useState(students[0]?.id || '');
  const [incomeRevenueGlCode, setIncomeRevenueGlCode] = useState('4140');
  const [incomePayerName, setIncomePayerName] = useState('');
  const [incomeAmount, setIncomeAmount] = useState<number | ''>(15000);
  const [incomeMethod, setIncomeMethod] = useState<'Bank Transfer' | 'Cash' | 'Airtel Money' | 'Stripe'>('Bank Transfer');
  const [incomeRefNo, setIncomeRefNo] = useState('');

  // Journal Voucher Modal + Reversal Modal
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [jvDrAccount, setJvDrAccount] = useState('5200');
  const [jvCrAccount, setJvCrAccount] = useState('1120');
  const [jvAmount, setJvAmount] = useState<number | ''>(25000);
  const [jvParticulars, setJvParticulars] = useState('');
  const [jvStatus, setJvStatus] = useState<'posted' | 'draft'>('posted');
  const [reversingEntry, setReversingEntry] = useState<any | null>(null);
  const [reversalReason, setReversalReason] = useState('');

  // Bank Reconciliation Modal
  const [isReconModalOpen, setIsReconModalOpen] = useState(false);
  const [reconBankId, setReconBankId] = useState('');
  const [reconDate, setReconDate] = useState(new Date().toISOString().slice(0, 10));
  const [reconRef, setReconRef] = useState('');
  const [reconDesc, setReconDesc] = useState('');
  const [reconAmount, setReconAmount] = useState<number | ''>('');
  const [reconDirection, setReconDirection] = useState<'Inflow' | 'Outflow'>('Inflow');

  // Supplier Bill Modals
  const [isNewBillModalOpen, setIsNewBillModalOpen] = useState(false);
  const [billVendor, setBillVendor] = useState('');
  const [billVendorPin, setBillVendorPin] = useState('');
  const [billCategory, setBillCategory] = useState('Training Materials');
  const [billExpenseGl, setBillExpenseGl] = useState('5200');
  const [billAmount, setBillAmount] = useState<number | ''>(50000);
  const [billVat, setBillVat] = useState<number | ''>(0);
  const [billWht, setBillWht] = useState<number | ''>(0);
  const [billDueDate, setBillDueDate] = useState(new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10));

  const [payingBill, setPayingBill] = useState<any | null>(null);
  const [payBillSourceGl, setPayBillSourceGl] = useState('1120');
  const [payBillRef, setPayBillRef] = useState('');

  // Inventory Quick Add Modal
  const [isAddInvItemOpen, setIsAddInvItemOpen] = useState(false);
  const [invItemName, setInvItemName] = useState('');
  const [invItemCategory, setInvItemCategory] = useState('Farm & Lab Supplies');
  const [invItemQty, setInvItemQty] = useState<number | ''>(50);
  const [invItemUnit, setInvItemUnit] = useState('Kg');
  const [invItemCost, setInvItemCost] = useState<number | ''>(350);

  // Budget Modal
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [bdgDept, setBdgDept] = useState('Coffee Technology & Agronomy');
  const [bdgAccountCode, setBdgAccountCode] = useState('5200');
  const [bdgAllocated, setBdgAllocated] = useState<number | ''>(250000);
  const [bdgNotes, setBdgNotes] = useState('');

  // Unified Finance Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'invoice' | 'reconciliation' | 'bill' | 'budget';
    id: string;
    label: string;
    detail: string;
  } | null>(null);
  const [isDeletingFinanceItem, setIsDeletingFinanceItem] = useState(false);

  // Refresh live financial data when year changes or user clicks Refresh
  const handleRefreshOverview = async (yearOverride?: '2026' | '2025' | '2024') => {
    setIsRefreshing(true);
    try {
      await refreshFinanceOverview(undefined, yearOverride || selectedYear);
    } finally {
      setIsRefreshing(false);
    }
  };

  // M-Pesa STK Push
  const handleMpesaStkPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingStk(true);
    setStkMessage(null);
    const res = await triggerMpesaPayment(phoneNumber, Number(amount), targetStudent.id, accountRef);
    setIsProcessingStk(false);
    if (res.success) {
      setStkMessage({
        text: `${res.message} (Checkout ID: ${res.checkoutRequestId}). Confirm via phone PIN or simulate sandbox callback below.`,
        checkoutRequestId: res.checkoutRequestId,
      });
    } else {
      setStkMessage({ text: `Failed: ${res.message}` });
    }
  };

  const handleSimulateCallback = async (checkoutRequestId: string, outcome: 'success' | 'failed' | 'cancelled') => {
    const res = await confirmSandboxMpesa(checkoutRequestId, outcome);
    showNotice(res.success ? 'success' : 'error', res.message);
    if (res.success) setStkMessage(null);
  };

  // Create Fee Invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find((s) => s.id === (invStudentId || targetStudent.id)) || targetStudent;
    const total = Number(invAmount);
    if (!st || !total || total <= 0) return;

    try {
      await addInvoice({
        id: `inv-${Date.now()}`,
        invoiceNo: '',
        studentId: st.id,
        studentName: st.fullName,
        regNo: st.regNo,
        semester: invSemester,
        amount: total,
        paidAmount: 0,
        balance: total,
        dueDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
        status: 'Overdue',
        items: [{ description: invDescription.trim() || 'Tuition & Lab Fees', cost: total }],
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setIsNewInvoiceModalOpen(false);
      showNotice('success', `Generated fee invoice for ${st.fullName} (KES ${total.toLocaleString()}) and posted Dr 1130 / Cr 4100.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to create invoice.');
    }
  };

  // Record Income / Fee Payment
  const handleRecordIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(incomeAmount);
    if (!amt || amt <= 0) {
      showNotice('error', 'Please enter a positive payment amount.');
      return;
    }

    try {
      if (incomeCategory === 'Student Fee Payment') {
        const st = students.find((s) => s.id === (incomeStudentId || targetStudent.id)) || targetStudent;
        const ref = incomeRefNo.trim() || `RCPT-${Date.now().toString().slice(-6)}`;
        await addTransaction({
          id: `tx-${Date.now()}`,
          receiptNo: ref,
          studentId: st.id,
          studentName: st.fullName,
          regNo: st.regNo,
          amount: amt,
          paymentMethod: incomeMethod,
          transactionRef: ref,
          date: new Date().toISOString().slice(0, 10),
          status: 'Completed',
        });
        await refreshFinanceOverview(undefined, selectedYear);
        showNotice('success', `Fee receipt ${ref} of KES ${amt.toLocaleString()} recorded for ${st.fullName}.`);
      } else {
        const depositGl = incomeMethod === 'Cash' ? '1100' : '1120';
        const ref = incomeRefNo.trim() || `REV-${Date.now().toString().slice(-6)}`;
        await apiFetch('/api/finance/journals', {
          method: 'POST',
          body: JSON.stringify({
            reference: ref,
            particulars: `${incomePayerName.trim() || 'Institutional Revenue'} (${incomeMethod}, Ref: ${ref})`,
            sourceModule: 'Other Revenue',
            status: 'posted',
            drAccountCode: depositGl,
            crAccountCode: incomeRevenueGlCode || '4140',
            amount: amt,
          }),
        });
        await refreshFinanceOverview(undefined, selectedYear);
        showNotice('success', `Posted institutional revenue KES ${amt.toLocaleString()} to GL ${incomeRevenueGlCode} & ${depositGl}.`);
      }
      setIsNewIncomeModalOpen(false);
      setIncomePayerName('');
      setIncomeRefNo('');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to record income.');
    }
  };

  // Journal Actions
  const handleCreateJV = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(jvAmount);
    if (!amt || amt <= 0) return;
    if (jvDrAccount === jvCrAccount) {
      showNotice('error', 'Debit and Credit accounts must be different.');
      return;
    }
    try {
      const res = await apiFetch('/api/finance/journals', {
        method: 'POST',
        body: JSON.stringify({
          drAccountCode: jvDrAccount,
          crAccountCode: jvCrAccount,
          amount: amt,
          particulars: jvParticulars.trim() || 'Manual Institutional Journal Entry',
          sourceModule: 'General Journal',
          status: jvStatus,
        }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setIsJournalModalOpen(false);
      setJvParticulars('');
      showNotice('success', `Journal ${res.journal.jvNo} (${res.journal.status}) recorded cleanly.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to create journal entry.');
    }
  };

  const handlePostDraftJV = async (id: string) => {
    try {
      const res = await apiFetch(`/api/finance/journals/${id}/post`, { method: 'POST' });
      await refreshFinanceOverview(undefined, selectedYear);
      showNotice('success', `Draft journal ${res.journal.jvNo} posted to General Ledger.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to post draft journal.');
    }
  };

  const handleVoidDraftJV = async (id: string) => {
    try {
      const res = await apiFetch(`/api/finance/journals/${id}/void`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Voided before posting' }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      showNotice('success', `Draft journal ${res.journal.jvNo} voided.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to void draft journal.');
    }
  };

  const handleConfirmReverseJV = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversingEntry || !reversalReason.trim()) return;
    try {
      const res = await apiFetch(`/api/finance/journals/${reversingEntry.id}/reverse`, {
        method: 'POST',
        body: JSON.stringify({ reason: reversalReason.trim() }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setReversingEntry(null);
      setReversalReason('');
      showNotice('success', `Created immutable reversal entry ${res.reversal.jvNo}.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to reverse journal.');
    }
  };

  // Bank Reconciliation Actions
  const handleAddReconciliationLine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reconRef.trim() || !reconAmount) return;
    try {
      const bankId = reconBankId || bankAccounts[0]?.id || 'BANK-MAIN';
      const res = await apiFetch('/api/finance/reconciliations', {
        method: 'POST',
        body: JSON.stringify({
          bankAccountId: bankId,
          statementDate: reconDate,
          reference: reconRef.trim(),
          description: reconDesc.trim() || reconRef.trim(),
          amount: Number(reconAmount),
          direction: reconDirection,
        }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setIsReconModalOpen(false);
      setReconRef('');
      setReconDesc('');
      setReconAmount('');
      showNotice(
        'success',
        res.reconciliation.status === 'Matched'
          ? `Statement line ${res.reconciliation.reference} auto-matched to General Ledger!`
          : `Statement line ${res.reconciliation.reference} logged as Unreconciled.`
      );
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to add statement line.');
    }
  };

  const handleManualMatchRecon = async (id: string) => {
    try {
      await apiFetch(`/api/finance/reconciliations/${id}/match`, {
        method: 'PATCH',
        body: JSON.stringify({ journalId: 'MANUAL-VERIFIED' }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      showNotice('success', 'Statement line marked as Matched.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to match reconciliation line.');
    }
  };

  // Supplier Bill Actions
  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billVendor.trim() || !billAmount) return;
    try {
      const res = await apiFetch('/api/finance/supplier-bills', {
        method: 'POST',
        body: JSON.stringify({
          vendor: billVendor.trim(),
          vendorPin: billVendorPin.trim(),
          category: billCategory,
          expenseGlCode: billExpenseGl,
          amount: Number(billAmount),
          vatAmount: Number(billVat || 0),
          whtAmount: Number(billWht || 0),
          dueDate: billDueDate,
        }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setIsNewBillModalOpen(false);
      setBillVendor('');
      setBillVendorPin('');
      setBillVat(0);
      setBillWht(0);
      showNotice('success', `Supplier bill ${res.bill.billNo} posted to AP (2100) & Expense (${billExpenseGl}).`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to create supplier bill.');
    }
  };

  const handlePaySupplierBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;
    try {
      const res = await apiFetch(`/api/finance/supplier-bills/${payingBill.id}/pay`, {
        method: 'POST',
        body: JSON.stringify({
          sourceGlCode: payBillSourceGl,
          paymentRef: payBillRef.trim() || undefined,
        }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setPayingBill(null);
      setPayBillRef('');
      showNotice('success', `Settled supplier bill ${res.bill.billNo} via GL ${payBillSourceGl}.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to settle bill.');
    }
  };

  // Quick Inventory Item Creation
  const handleCreateInventoryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invItemName.trim()) return;
    try {
      await apiFetch('/api/operations/inventory', {
        method: 'POST',
        body: JSON.stringify({
          name: invItemName.trim(),
          category: invItemCategory,
          quantity: Number(invItemQty || 0),
          unit: invItemUnit,
          unitCost: Number(invItemCost || 0),
        }),
      });
      await refreshFinanceOverview(undefined, selectedYear);
      setIsAddInvItemOpen(false);
      setInvItemName('');
      showNotice('success', 'Inventory stock item saved and reflected in Valuation.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save inventory item.');
    }
  };

  // Budget Allocation (Create or Update)
  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bdgDept.trim() || !bdgAllocated) return;
    const acc = coaList.find((c: any) => c.code === bdgAccountCode);
    try {
      if (editingBudgetId) {
        await apiFetch(`/api/finance/budgets/${editingBudgetId}`, {
          method: 'PUT',
          body: JSON.stringify({
            department: bdgDept.trim(),
            allocatedAmount: Number(bdgAllocated),
            notes: bdgNotes.trim(),
          }),
        });
        showNotice('success', `Updated budget allocation for ${bdgDept}.`);
      } else {
        await apiFetch('/api/finance/budgets', {
          method: 'POST',
          body: JSON.stringify({
            fiscalYear: selectedYear,
            department: bdgDept.trim(),
            accountCode: bdgAccountCode,
            accountName: acc?.name || bdgAccountCode,
            allocatedAmount: Number(bdgAllocated),
            notes: bdgNotes.trim(),
          }),
        });
        showNotice('success', `Budget allocation for ${bdgDept} saved and linked to GL ${bdgAccountCode}.`);
      }
      await refreshFinanceOverview(undefined, selectedYear);
      setIsBudgetModalOpen(false);
      setEditingBudgetId(null);
      setBdgNotes('');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save budget.');
    }
  };

  // Unified Finance Delete Handler
  const handleConfirmDeleteFinanceItem = async () => {
    if (!deleteTarget) return;
    setIsDeletingFinanceItem(true);
    try {
      const endpointMap: Record<typeof deleteTarget.type, string> = {
        invoice: `/api/finance/invoices/${deleteTarget.id}`,
        reconciliation: `/api/finance/reconciliations/${deleteTarget.id}`,
        bill: `/api/finance/supplier-bills/${deleteTarget.id}`,
        budget: `/api/finance/budgets/${deleteTarget.id}`,
      };
      const res = await apiFetch(endpointMap[deleteTarget.type], { method: 'DELETE' });
      if (deleteTarget.type === 'invoice') {
        await Promise.all([pullFromDatabase(), refreshFinanceOverview(undefined, selectedYear)]);
      } else {
        await refreshFinanceOverview(undefined, selectedYear);
      }
      showNotice('success', res.message || `Deleted ${deleteTarget.label}.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showNotice('error', err.message || `Failed to delete ${deleteTarget.label}.`);
    } finally {
      setIsDeletingFinanceItem(false);
    }
  };

  // KRA iTax CSV Export
  const handleExportKraCsv = () => {
    const rows = [
      ['VIBIT AGRICULTURAL TRAINING COLLEGE (VATC) - KRA STATUTORY SCHEDULE'],
      ['KRA PIN', 'P051928301Z', 'Fiscal Year', selectedYear],
      [''],
      ['Statutory Obligation', 'Payable / Return Amount (KES)'],
      ['Net VAT Payable (GL 2160)', taxCompliance?.vatPayable ?? 0],
      ['Supplier Input VAT Claimable', taxCompliance?.supplierInputVat ?? 0],
      ['Withholding Tax (WHT)', taxCompliance?.withholdingTaxPayable ?? 0],
      ['PAYE Payable (GL 2120)', taxCompliance?.payePayable ?? 0],
      ['SHIF Payable (GL 2130)', taxCompliance?.shifPayable ?? 0],
      ['NSSF Payable (GL 2140)', taxCompliance?.nssfPayable ?? 0],
      ['Affordable Housing Levy (GL 2150)', taxCompliance?.housingLevyPayable ?? 0],
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VATC_KRA_Tax_Schedule_FY${selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pendingStkTransactions = useMemo(
    () => displayedTransactions.filter((t) => t.status === 'Pending' && t.checkoutRequestId),
    [displayedTransactions]
  );

  const tabs: { id: AccountingTab; label: string; icon: React.ReactNode; badge?: number; adminOnly?: boolean }[] = [
    { id: 'stk-billing', label: 'Fee Billing & STK Terminal', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'financial-analytics', label: 'Financial Analytics Dashboard', icon: <PieChartIcon className="w-4 h-4 text-emerald-400" />, adminOnly: true },
    { id: 'p-and-l', label: 'Profit & Loss (P&L)', icon: <BarChart3 className="w-4 h-4" />, adminOnly: true },
    { id: 'balance-sheet', label: 'Balance Sheet', icon: <Scale className="w-4 h-4" />, adminOnly: true },
    { id: 'cash-flow', label: 'Cash Flow Statement', icon: <Wallet className="w-4 h-4" />, adminOnly: true },
    { id: 'general-journal', label: 'General Journal & Trial Balance', icon: <BookOpen className="w-4 h-4" />, adminOnly: true },
    { id: 'bank-reconciliation', label: 'Bank & M-Pesa Reconciliation', icon: <Landmark className="w-4 h-4 text-blue-500" />, adminOnly: true },
    { id: 'banking-ledger', label: 'Banking, Cash & General Ledger', icon: <Landmark className="w-4 h-4 text-emerald-500" />, adminOnly: true },
    { id: 'petty-cash', label: 'Petty Cash Float & Vouchers', icon: <Coins className="w-4 h-4 text-amber-500" />, adminOnly: true },
    { id: 'purchases-expenses', label: 'Purchases & Expenses', icon: <Receipt className="w-4 h-4" />, badge: supplierBills.length, adminOnly: true },
    { id: 'inventory-valuation', label: 'Inventory Valuation', icon: <Package className="w-4 h-4" />, adminOnly: true },
    { id: 'asset-depreciation', label: 'Asset Depreciation Calculator', icon: <Calculator className="w-4 h-4" />, adminOnly: true },
    { id: 'kra-compliance', label: 'KRA Tax & Compliance', icon: <Percent className="w-4 h-4" />, adminOnly: true },
    { id: 'budget-variance', label: 'Budget vs. Actual Variance', icon: <PieChartIcon className="w-4 h-4" />, adminOnly: true },
    { id: 'financial-statements', label: 'Ledger & Chart of Accounts', icon: <FileSpreadsheet className="w-4 h-4" />, adminOnly: true },
  ];

  const visibleTabs = isStudent ? tabs.filter((t) => !t.adminOnly) : tabs;

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/80 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-[#4A2C11] via-slate-900 to-stone-900 p-5 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
            <CreditCard className="w-4 h-4" />
            <span>VATC Interlinked Double-Entry Accounting & M-Pesa Engine</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
            Financial Management & Accounting Suite
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isStudent && (
            <>
              <select
                value={selectedYear}
                onChange={(e) => {
                  const yr = e.target.value as '2026' | '2025' | '2024';
                  setSelectedYear(yr);
                  handleRefreshOverview(yr);
                }}
                className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-amber-300"
              >
                <option value="2026">FY 2026</option>
                <option value="2025">FY 2025</option>
                <option value="2024">FY 2024</option>
              </select>

              <button
                type="button"
                onClick={() => handleRefreshOverview()}
                disabled={isRefreshing}
                className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh Ledger</span>
              </button>
            </>
          )}

          <ExportButtons title="VATC_Financial_Report" data={displayedTransactions} />

          {!isStudent && (
            <button
              type="button"
              onClick={() => setIsPdfExportModalOpen(true)}
              className="flex items-center space-x-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              <span>Export Audited PDF</span>
            </button>
          )}

          {canEdit && !isStudent && (
            <button
              type="button"
              onClick={() => setIsNewIncomeModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Income / Fee</span>
            </button>
          )}

          {canEdit && !isStudent && activeTab === 'stk-billing' && (
            <button
              type="button"
              onClick={() => setIsNewInvoiceModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Fee Invoice</span>
            </button>
          )}

          {canEdit && !isStudent && activeTab === 'purchases-expenses' && (
            <button
              type="button"
              onClick={() => setIsNewBillModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Supplier Bill</span>
            </button>
          )}

          {canEdit && !isStudent && activeTab === 'general-journal' && (
            <button
              type="button"
              onClick={() => setIsJournalModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Journal Voucher</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {visibleTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 shrink-0 transition-all cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#4A2C11] text-amber-300 shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.icon}
            <span>
              {t.label}
              {typeof t.badge === 'number' ? ` (${t.badge})` : ''}
            </span>
          </button>
        ))}
      </div>

      {/* TAB 1: FEE BILLING & M-PESA STK TERMINAL */}
      {activeTab === 'stk-billing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{isStudent ? 'My Paid Fees' : 'Collected Fee Revenue'}</div>
                <div className="text-2xl font-black text-[#4A2C11] dark:text-amber-400">
                  KES {totalCollected.toLocaleString()}
                </div>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{isStudent ? 'My Outstanding Balance' : 'Outstanding Fee Receivables'}</div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  KES {totalPending.toLocaleString()}
                </div>
              </div>
              <Clock className="w-8 h-8 text-amber-500" />
            </div>

            {!isStudent && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">GL Trial Balance Status</div>
                  <div className={`text-lg font-black ${trialBalance.isBalanced ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {trialBalance.isBalanced ? 'Balanced (Dr = Cr)' : 'Out of Balance'}
                  </div>
                </div>
                <Scale className="w-8 h-8 text-emerald-600" />
              </div>
            )}
          </div>

          {/* Student Fee Payment Progress */}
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
                    Real-time clearance status against invoiced VATC tuition fees
                  </p>
                </div>
              </div>

              <div>
                {targetPercentage >= 100 ? (
                  <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 text-xs font-black rounded-xl inline-flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>FEES FULLY CLEARED (100%)</span>
                  </span>
                ) : targetPercentage >= 75 ? (
                  <span className="px-3 py-1 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 text-xs font-black rounded-xl inline-flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>EXAM PERMIT CLEARED ({targetPercentage}%)</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 text-xs font-black rounded-xl inline-flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>PENDING PERMIT THRESHOLD ({targetPercentage}%)</span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Paid: KES {targetPaidFees.toLocaleString()}</span>
                <span className="text-amber-600 dark:text-amber-400 font-extrabold text-sm">{targetPercentage}% Complete</span>
                <span className="text-slate-500 dark:text-slate-400">Total Billed: KES {targetTotalFees.toLocaleString()}</span>
              </div>
              <div className="relative w-full h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    targetPercentage >= 100
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                      : 'bg-gradient-to-r from-[#4A2C11] via-amber-600 to-amber-400'
                  }`}
                  style={{ width: `${targetPercentage}%` }}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsCertModalOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-extrabold text-xs rounded-xl transition-all flex items-center space-x-2 cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-400 dark:text-slate-950" />
                <span>Generate Official Fee Clearance Certificate</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* M-Pesa STK Push Terminal */}
            <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                  <Smartphone className="w-4 h-4" />
                  <span>Safaricom M-Pesa STK Terminal</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-[10px] rounded-full">
                  Daraja 2.0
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
                      onChange={(e) => {
                        const id = e.target.value;
                        setSelectedStudentId(id);
                        const st = students.find((s) => s.id === id);
                        if (st) {
                          setPhoneNumber(st.phone);
                          setAmount(st.feeBalance || 15000);
                          setAccountRef(st.regNo);
                        }
                      }}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold"
                    >
                      {students.map((s) => (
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
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-mono text-emerald-400 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Amount (KES)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-bold text-amber-300"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Account Reference</label>
                    <input
                      type="text"
                      required
                      value={accountRef}
                      onChange={(e) => setAccountRef(e.target.value)}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessingStk}
                  className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-white cursor-pointer"
                >
                  <Send className="w-4 h-4 text-amber-300" />
                  <span>{isProcessingStk ? 'Sending STK Push...' : 'Trigger M-Pesa STK Push'}</span>
                </button>
              </form>

              {stkMessage && (
                <div className="p-3 bg-amber-950/80 border border-amber-800 rounded-xl text-[11px] text-amber-200 space-y-2">
                  <p className="font-mono leading-relaxed">{stkMessage.text}</p>
                  {stkMessage.checkoutRequestId && canApprove && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSimulateCallback(stkMessage.checkoutRequestId!, 'success')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                      >
                        Simulate Callback: Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSimulateCallback(stkMessage.checkoutRequestId!, 'cancelled')}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                      >
                        User Cancelled
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSimulateCallback(stkMessage.checkoutRequestId!, 'failed')}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                      >
                        Insufficient Funds
                      </button>
                    </div>
                  )}
                </div>
              )}

              {pendingStkTransactions.length > 0 && canApprove && (
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-[11px]">
                  <div className="font-bold text-amber-300">Pending STK Requests ({pendingStkTransactions.length})</div>
                  {pendingStkTransactions.slice(0, 3).map((pt) => (
                    <div key={pt.id} className="flex items-center justify-between gap-2 border-t border-slate-800 pt-1.5">
                      <div>
                        <div className="font-bold text-slate-200">{pt.studentName}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          KES {pt.amount.toLocaleString()} • {pt.checkoutRequestId}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSimulateCallback(pt.checkoutRequestId!, 'success')}
                        className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded-md font-bold text-[10px] cursor-pointer shrink-0"
                      >
                        Confirm Paid
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment Transactions & Fee Invoices */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isStudent ? 'My Payment Receipts' : 'Live Payment Transactions'} ({displayedTransactions.length})
                  </h3>
                  {canEdit && !isStudent && (
                    <button
                      type="button"
                      onClick={() => setIsNewIncomeModalOpen(true)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Record Manual Receipt</span>
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                      <tr>
                        <th className="p-3">Receipt / Ref</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Method</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {displayedTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-slate-400 font-semibold">
                            No payment transactions recorded yet.
                          </td>
                        </tr>
                      ) : (
                        displayedTransactions.map((t) => (
                          <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{t.receiptNo || t.transactionRef}</td>
                            <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{t.studentName}</td>
                            <td className="p-3 font-extrabold text-slate-900 dark:text-slate-100">KES {t.amount.toLocaleString()}</td>
                            <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">{t.paymentMethod}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  t.status === 'Completed'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : t.status === 'Pending'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {t.status}
                              </span>
                            </td>
                            <td className="p-3 text-right text-slate-400">{t.date}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Student Fee Invoices ({displayedInvoices.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                      <tr>
                        <th className="p-3">Invoice No</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Semester</th>
                        <th className="p-3 text-right">Billed</th>
                        <th className="p-3 text-right">Balance</th>
                        <th className="p-3">Status</th>
                        {canDelete && !isStudent && <th className="p-3 text-center">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {displayedInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={canDelete && !isStudent ? 7 : 6} className="p-6 text-center text-slate-400">
                            No fee invoices raised yet.
                          </td>
                        </tr>
                      ) : (
                        displayedInvoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{inv.invoiceNo}</td>
                            <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                              {inv.studentName}
                              <span className="block text-[10px] font-mono text-slate-400">{inv.regNo}</span>
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-300">{inv.semester}</td>
                            <td className="p-3 text-right font-mono font-bold">KES {inv.amount.toLocaleString()}</td>
                            <td className="p-3 text-right font-mono font-extrabold text-amber-600">KES {inv.balance.toLocaleString()}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  inv.status === 'Paid'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : inv.status === 'Partial'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {inv.status}
                              </span>
                            </td>
                            {canDelete && !isStudent && (
                              <td className="p-3 text-center">
                                {Number(inv.paidAmount || 0) === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'invoice',
                                        id: inv.id,
                                        label: `Invoice ${inv.invoiceNo}`,
                                        detail: `Delete unpaid fee invoice ${inv.invoiceNo} for ${inv.studentName} (KES ${inv.amount.toLocaleString()}) and automatically reverse its receivable journal entry?`,
                                      })
                                    }
                                    title="Delete Unpaid Invoice"
                                    className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-400 font-mono">Locked</span>
                                )}
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINANCIAL ANALYTICS DASHBOARD */}
      {activeTab === 'financial-analytics' && !isStudent && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-slate-500 flex justify-between">
                <span>Live FY {selectedYear} Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-2">
                KES {(inc?.totalRevenue ?? 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">Derived from posted GL 4000-series</span>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-slate-500 flex justify-between">
                <span>Live FY {selectedYear} Expenditure</span>
                <TrendingDown className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">
                KES {(inc?.totalExpenses ?? 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 font-semibold">Payroll, Bills, Petty Cash & Depreciation</span>
            </div>

            <div className="p-5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-2xs">
              <div className="text-[11px] font-extrabold uppercase text-emerald-800 dark:text-emerald-300 flex justify-between">
                <span>Net Surplus / (Deficit)</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-950 dark:text-emerald-200 mt-2">
                KES {(inc?.netSurplus ?? 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-700 font-extrabold">Margin: {inc?.marginPercent ?? 0}%</span>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-slate-500 flex justify-between">
                <span>Total Asset Valuation</span>
                <Scale className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-2">
                KES {(bs?.totalAssets ?? 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 font-bold">Cash, Bank, AR, Stock & Net PPE</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                  Monthly Revenue vs Expenditure Trajectory (FY {selectedYear})
                </h4>
                <p className="text-xs text-slate-500">Aggregated directly from posted General Ledger entries</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex space-x-1">
                  {(['composed', 'bar', 'area'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setChartType(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                        chartType === t ? 'bg-amber-500 text-slate-950' : 'text-slate-500'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex space-x-1">
                  {(['all', 'revenue', 'expenses'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setChartMetricFilter(f)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                        chartMetricFilter === f ? 'bg-slate-900 text-white dark:bg-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tickFormatter={(v) => `KES ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip formatter={(val: any) => `KES ${Number(val).toLocaleString()}`} />
                    <Legend />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Bar dataKey="revenue" name="Gross Revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    )}
                  </BarChart>
                ) : chartType === 'area' ? (
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tickFormatter={(v) => `KES ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip formatter={(val: any) => `KES ${Number(val).toLocaleString()}`} />
                    <Legend />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Area type="monotone" dataKey="revenue" name="Gross Revenue" fill="#10b981" fillOpacity={0.25} stroke="#10b981" strokeWidth={2.5} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Area type="monotone" dataKey="expenses" name="Total Expenses" fill="#f59e0b" fillOpacity={0.25} stroke="#f59e0b" strokeWidth={2.5} />
                    )}
                  </AreaChart>
                ) : (
                  <ComposedChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tickFormatter={(v) => `KES ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip formatter={(val: any) => `KES ${Number(val).toLocaleString()}`} />
                    <Legend />
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'revenue') && (
                      <Bar dataKey="revenue" name="Gross Revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                    )}
                    {(chartMetricFilter === 'all' || chartMetricFilter === 'expenses') && (
                      <Bar dataKey="expenses" name="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                    )}
                    <Line type="monotone" dataKey="netProfit" name="Net Surplus" stroke="#4A2C11" strokeWidth={2.5} />
                  </ComposedChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 mb-3">
                Revenue Breakdown by GL Stream
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={revenueMixData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                      {revenueMixData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any) => `KES ${Number(val).toLocaleString()}`} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 mb-3">
                Collection Volume by Payment Channel
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={paymentMethodMix} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                      {paymentMethodMix.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any) => `KES ${Number(val).toLocaleString()}`} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROFIT & LOSS */}
      {activeTab === 'p-and-l' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Statement of Profit & Loss (Income & Expenditure) — FY {selectedYear}
              </h3>
              <p className="text-slate-500">Live aggregation from posted Revenue (4xxx) and Expense (5xxx) GL accounts</p>
            </div>
            <button
              type="button"
              onClick={() => exportProfitAndLossPDF({ year: selectedYear, overview: financeOverview })}
              className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Export P&L PDF</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-black text-emerald-700 dark:text-emerald-400 uppercase mb-2">Operating Revenue</h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {(inc?.revenueLines || []).length === 0 ? (
                  <div className="p-4 text-slate-400">No revenue postings in FY {selectedYear} yet.</div>
                ) : (
                  (inc?.revenueLines || []).map((r: any) => (
                    <div key={r.code} className="p-3 flex justify-between items-center">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        <span className="font-mono text-slate-400 mr-2">{r.code}</span>
                        {r.name}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES {r.amount.toLocaleString()}</span>
                    </div>
                  ))
                )}
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 flex justify-between font-black text-emerald-900 dark:text-emerald-200">
                  <span>TOTAL REVENUE</span>
                  <span className="font-mono">KES {(inc?.totalRevenue ?? 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-black text-amber-700 dark:text-amber-400 uppercase mb-2">Operating Expenditure</h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {(inc?.expenseLines || []).length === 0 ? (
                  <div className="p-4 text-slate-400">No expense postings in FY {selectedYear} yet.</div>
                ) : (
                  (inc?.expenseLines || []).map((e: any) => (
                    <div key={e.code} className="p-3 flex justify-between items-center">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        <span className="font-mono text-slate-400 mr-2">{e.code}</span>
                        {e.name}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">KES {e.amount.toLocaleString()}</span>
                    </div>
                  ))
                )}
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 flex justify-between font-black text-amber-900 dark:text-amber-200">
                  <span>TOTAL EXPENDITURE</span>
                  <span className="font-mono">KES {(inc?.totalExpenses ?? 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#4A2C11] text-white rounded-2xl flex justify-between items-center font-black text-sm">
              <span>NET INSTITUTIONAL SURPLUS / (DEFICIT)</span>
              <span className="font-mono text-amber-300">KES {(inc?.netSurplus ?? 0).toLocaleString()} ({inc?.marginPercent ?? 0}%)</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BALANCE SHEET */}
      {activeTab === 'balance-sheet' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Statement of Financial Position (Balance Sheet)
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                    bs?.isBalanced ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {bs?.isBalanced ? 'BALANCED (A = L + E)' : `DISCREPANCY: KES ${bs?.discrepancy}`}
                </span>
              </div>
              <p className="text-slate-500">As of {financeOverview?.asOfDate || new Date().toISOString().slice(0, 10)}</p>
            </div>
            <button
              type="button"
              onClick={() => exportBalanceSheetPDF({ year: selectedYear, overview: financeOverview })}
              className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Export Balance Sheet PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Assets */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-3 bg-emerald-700 text-white font-black uppercase">Assets</div>
              <div className="p-3 space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Non-Current Assets</div>
                {(bs?.nonCurrentAssets || []).map((r: any) => (
                  <div key={r.code} className="pt-2 flex justify-between">
                    <span><span className="font-mono text-slate-400 mr-2">{r.code}</span>{r.name}</span>
                    <span className="font-mono font-bold">KES {r.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="pt-2 font-bold text-slate-500 uppercase text-[10px]">Current Assets</div>
                {(bs?.currentAssets || []).map((r: any) => (
                  <div key={r.code} className="pt-2 flex justify-between">
                    <span><span className="font-mono text-slate-400 mr-2">{r.code}</span>{r.name}</span>
                    <span className="font-mono font-bold">KES {r.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 flex justify-between font-black text-emerald-900 dark:text-emerald-200 border-t">
                <span>TOTAL ASSETS</span>
                <span className="font-mono">KES {(bs?.totalAssets ?? 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Liabilities & Equity */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-3 bg-[#4A2C11] text-white font-black uppercase">Liabilities & Institutional Equity</div>
              <div className="p-3 space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Liabilities</div>
                {[...(bs?.currentLiabilities || []), ...(bs?.nonCurrentLiabilities || [])].map((r: any) => (
                  <div key={r.code} className="pt-2 flex justify-between">
                    <span><span className="font-mono text-slate-400 mr-2">{r.code}</span>{r.name}</span>
                    <span className="font-mono font-bold">KES {r.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="pt-2 font-bold text-slate-500 uppercase text-[10px]">Equity & Accumulated Funds</div>
                {(bs?.equityRows || []).map((r: any) => (
                  <div key={r.code} className="pt-2 flex justify-between">
                    <span><span className="font-mono text-slate-400 mr-2">{r.code}</span>{r.name}</span>
                    <span className="font-mono font-bold">KES {r.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 flex justify-between font-black text-amber-950 dark:text-amber-200 border-t">
                <span>TOTAL LIABILITIES & EQUITY</span>
                <span className="font-mono">KES {(bs?.totalLiabilitiesAndEquity ?? 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CASH FLOW STATEMENT */}
      {activeTab === 'cash-flow' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Statement of Cash Flows (Direct Treasury Ledger) — FY {selectedYear}
              </h3>
              <p className="text-slate-500">Computed from cash, bank, M-Pesa (1020), and petty cash (1110) GL movements</p>
            </div>
            <button
              type="button"
              onClick={() => exportCashFlowPDF({ year: selectedYear, overview: financeOverview })}
              className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Export Cash Flow PDF</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-3.5 flex justify-between">
              <span className="font-semibold">Operating Cash Inflows (Tuition, Grants, Sales)</span>
              <span className="font-mono font-bold text-emerald-600">+ KES {(cf?.operatingInflows ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className="font-semibold">Operating Cash Outflows (Payroll, Suppliers, Petty Cash)</span>
              <span className="font-mono font-bold text-rose-600">- KES {(cf?.operatingOutflows ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 flex justify-between font-extrabold">
              <span>Net Cash from Operating Activities</span>
              <span className="font-mono">KES {(cf?.netOperatingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className="font-semibold">Net Cash from Investing Activities (PPE & Infrastructure)</span>
              <span className="font-mono font-bold">KES {(cf?.netInvestingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className="font-semibold">Net Cash from Financing Activities</span>
              <span className="font-mono font-bold">KES {(cf?.netFinancingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 flex justify-between font-bold text-slate-600 dark:text-slate-300">
              <span>Opening Cash & Equivalents</span>
              <span className="font-mono">KES {(cf?.openingCashBalance ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-4 bg-[#4A2C11] text-white flex justify-between font-black text-sm">
              <span>ENDING CASH & BANK BALANCE</span>
              <span className="font-mono text-amber-300">KES {(cf?.endingCashBalance ?? 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: GENERAL JOURNAL & TRIAL BALANCE */}
      {activeTab === 'general-journal' && !isStudent && (
        <div className="space-y-6 text-xs">
          {/* Trial Balance Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Live Institutional Trial Balance
                </h3>
                <p className="text-slate-500">Every posted transaction enforces strict double-entry parity</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-black text-[11px] ${
                  trialBalance.isBalanced ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}
              >
                {trialBalance.isBalanced
                  ? `Balanced • Dr = Cr = KES ${trialBalance.totalDebits.toLocaleString()}`
                  : `Out of Balance • Dr ${trialBalance.totalDebits.toLocaleString()} vs Cr ${trialBalance.totalCredits.toLocaleString()}`}
              </span>
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">GL Code</th>
                    <th className="p-3">Account Name</th>
                    <th className="p-3">Class</th>
                    <th className="p-3 text-right">Total Debits</th>
                    <th className="p-3 text-right">Total Credits</th>
                    <th className="p-3 text-right">Net Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {trialBalance.rows.map((r: any) => (
                    <tr key={r.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{r.code}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{r.name}</td>
                      <td className="p-3 text-slate-500">{r.class}</td>
                      <td className="p-3 text-right font-mono">KES {Number(r.debits || 0).toLocaleString()}</td>
                      <td className="p-3 text-right font-mono">KES {Number(r.credits || 0).toLocaleString()}</td>
                      <td className="p-3 text-right font-mono font-black">KES {Number(r.balance || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Journal Entries Register */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                General Journal Vouchers ({journalEntries.length})
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setIsJournalModalOpen(true)}
                  className="px-3.5 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>Post Journal Entry</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">JV No / Date</th>
                    <th className="p-3">Source / Particulars</th>
                    <th className="p-3">Debit</th>
                    <th className="p-3">Credit</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Audit Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {journalEntries.map((j: any) => (
                    <tr key={j.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3">
                        <div className="font-mono font-bold text-[#4A2C11] dark:text-amber-400">{j.jvNo}</div>
                        <div className="text-[10px] text-slate-400">{j.date}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{j.particulars}</div>
                        <div className="text-[10px] text-slate-400">{j.sourceModule} • By {j.postedBy}</div>
                      </td>
                      <td className="p-3 text-emerald-700 dark:text-emerald-400 font-semibold">{j.drAccount}</td>
                      <td className="p-3 text-amber-700 dark:text-amber-400 font-semibold">{j.crAccount}</td>
                      <td className="p-3 text-right font-mono font-black">KES {Number(j.amount || 0).toLocaleString()}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            j.status === 'posted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : j.status === 'draft'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {j.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        {j.status === 'draft' && canApprove && (
                          <>
                            <button
                              type="button"
                              onClick={() => handlePostDraftJV(j.id)}
                              className="px-2 py-1 bg-emerald-600 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                            >
                              Post
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVoidDraftJV(j.id)}
                              className="px-2 py-1 bg-rose-600 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                            >
                              Void
                            </button>
                          </>
                        )}
                        {j.status === 'posted' && canApprove && (
                          <button
                            type="button"
                            onClick={() => {
                              setReversingEntry(j);
                              setReversalReason('');
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 font-bold rounded-lg text-[10px] inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reverse</span>
                          </button>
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

      {/* TAB 7: BANK & M-PESA RECONCILIATION */}
      {activeTab === 'bank-reconciliation' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Bank & M-Pesa Statement Reconciliation
              </h3>
              <p className="text-slate-500">Auto-matches statement references against posted General Ledger entries</p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsReconModalOpen(true)}
                className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Add Statement Line</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Reference</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Direction</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {reconciliations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No statement lines logged yet. Add a bank or M-Pesa statement transaction to reconcile.
                    </td>
                  </tr>
                ) : (
                  reconciliations.map((rec: any) => (
                    <tr key={rec.id}>
                      <td className="p-3 font-mono">{rec.statementDate}</td>
                      <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{rec.reference}</td>
                      <td className="p-3 font-semibold">{rec.description}</td>
                      <td className="p-3">{rec.direction}</td>
                      <td className="p-3 text-right font-mono font-bold">KES {Number(rec.amount || 0).toLocaleString()}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rec.status === 'Matched' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {rec.status !== 'Matched' && canApprove && (
                            <button
                              type="button"
                              onClick={() => handleManualMatchRecon(rec.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                            >
                              Match to Ledger
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'reconciliation',
                                  id: rec.id,
                                  label: `Statement Line ${rec.reference}`,
                                  detail: `Delete reconciliation statement line ${rec.reference} (KES ${Number(rec.amount || 0).toLocaleString()})?`,
                                })
                              }
                              title="Delete Statement Line"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: BANKING, CASH & GENERAL LEDGER */}
      {activeTab === 'banking-ledger' && !isStudent && <BankingAndGeneralLedger />}

      {/* TAB 9: PETTY CASH */}
      {activeTab === 'petty-cash' && !isStudent && <PettyCashModule />}

      {/* TAB 10: PURCHASES & SUPPLIER BILLS (AP) */}
      {activeTab === 'purchases-expenses' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Supplier Bills & Accounts Payable (GL 2100)
              </h3>
              <p className="text-slate-500">Recording bills debits Expense + Input VAT and credits AP (2100); Paying bills settles AP and credits Bank/M-Pesa + WHT</p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsNewBillModalOpen(true)}
                className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Record Supplier Bill</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Bill No</th>
                  <th className="p-3">Vendor / KRA PIN</th>
                  <th className="p-3">Category / GL</th>
                  <th className="p-3 text-right">Amount (KES)</th>
                  <th className="p-3 text-right">VAT / WHT</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {supplierBills.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No supplier bills recorded yet.
                    </td>
                  </tr>
                ) : (
                  supplierBills.map((b: any) => (
                    <tr key={b.id}>
                      <td className="p-3 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{b.billNo}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{b.vendor}</div>
                        <div className="text-[10px] font-mono text-slate-400">{b.vendorPin || 'No PIN'} • Due {b.dueDate}</div>
                      </td>
                      <td className="p-3">{b.category} (GL {b.expenseGlCode})</td>
                      <td className="p-3 text-right font-mono font-black">KES {Number(b.amount || 0).toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-slate-500">
                        VAT {Number(b.vatAmount || 0).toLocaleString()} / WHT {Number(b.whtAmount || 0).toLocaleString()}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {b.status !== 'Paid' && canApprove && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayingBill(b);
                                setPayBillRef(`PAY-${b.billNo}`);
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                            >
                              Settle Bill
                            </button>
                          )}
                          {b.status !== 'Paid' && canDelete && (
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'bill',
                                  id: b.id,
                                  label: `Supplier Bill ${b.billNo}`,
                                  detail: `Delete unpaid supplier bill ${b.billNo} (${b.vendor}, KES ${Number(b.amount || 0).toLocaleString()}) and reverse its Accounts Payable journal entry?`,
                                })
                              }
                              title="Delete Unpaid Supplier Bill"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 11: INVENTORY VALUATION */}
      {activeTab === 'inventory-valuation' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Inventory & Coffee Nursery Biological Asset Valuation
              </h3>
              <p className="text-slate-500">
                Total Combined Valuation: <strong className="text-emerald-600">KES {inventoryVal.totalValue.toLocaleString()}</strong>
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsAddInvItemOpen(true)}
                className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Add Inventory Stock</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Item / Biological Asset</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3 text-right">Unit Valuation</th>
                  <th className="p-3 text-right">Total Value (KES)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inventoryVal.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      No inventory items or coffee nursery batches found.
                    </td>
                  </tr>
                ) : (
                  inventoryVal.items.map((it: any) => (
                    <tr key={it.id}>
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{it.name}</td>
                      <td className="p-3">{it.category}</td>
                      <td className="p-3 font-mono">{it.quantityLabel}</td>
                      <td className="p-3 text-right font-mono">KES {Number(it.unitCost || 0).toLocaleString()}</td>
                      <td className="p-3 text-right font-mono font-black text-emerald-700 dark:text-emerald-400">
                        KES {Number(it.totalValue || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 12: ASSET DEPRECIATION CALCULATOR */}
      {activeTab === 'asset-depreciation' && !isStudent && <AssetDepreciationCalculator />}

      {/* TAB 13: KRA TAX & COMPLIANCE */}
      {activeTab === 'kra-compliance' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                KRA Tax & Kenya Statutory Payroll Compliance (PIN: P051928301Z)
              </h3>
              <p className="text-slate-500">Live balances from GL 2120 (PAYE), 2130 (SHIF), 2140 (NSSF), 2150 (Housing Levy) & 2160 (VAT/WHT)</p>
            </div>
            <button
              type="button"
              onClick={handleExportKraCsv}
              className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Export iTax CSV Schedule</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'PAYE Payable (GL 2120)', val: taxCompliance?.payePayable ?? 0 },
              { label: 'SHIF Payable (GL 2130)', val: taxCompliance?.shifPayable ?? 0 },
              { label: 'NSSF Payable (GL 2140)', val: taxCompliance?.nssfPayable ?? 0 },
              { label: 'Housing Levy (GL 2150)', val: taxCompliance?.housingLevyPayable ?? 0 },
              { label: 'Net VAT Balance (GL 2160)', val: taxCompliance?.vatPayable ?? 0 },
              { label: 'Supplier Input VAT', val: taxCompliance?.supplierInputVat ?? 0 },
              { label: 'Withholding Tax (WHT)', val: taxCompliance?.withholdingTaxPayable ?? 0 },
            ].map((item) => (
              <div key={item.label} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] font-bold text-slate-500">{item.label}</div>
                <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono mt-1">
                  KES {Number(item.val || 0).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 14: BUDGET VS ACTUAL VARIANCE */}
      {activeTab === 'budget-variance' && !isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Departmental Budget vs. Actual GL Variance (FY {selectedYear})
              </h3>
              <p className="text-slate-500">Actuals compute automatically from General Ledger postings against each allocated GL code</p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setEditingBudgetId(null);
                  setBdgDept('Coffee Technology & Agronomy');
                  setBdgAccountCode('5200');
                  setBdgAllocated(250000);
                  setBdgNotes('');
                  setIsBudgetModalOpen(true);
                }}
                className="px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Allocate Department Budget</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Department</th>
                  <th className="p-3">GL Account</th>
                  <th className="p-3 text-right">Allocated</th>
                  <th className="p-3 text-right">Actual GL Spend</th>
                  <th className="p-3 text-right">Variance</th>
                  <th className="p-3 text-right">Utilization</th>
                  {(canEdit || canDelete) && <th className="p-3 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {budgets.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit || canDelete ? 7 : 6} className="p-8 text-center text-slate-400">
                      No departmental budgets allocated yet.
                    </td>
                  </tr>
                ) : (
                  budgets.map((b: any) => {
                    const over = b.utilizationPct > 100;
                    return (
                      <tr key={b.id}>
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{b.department}</td>
                        <td className="p-3 font-mono">{b.accountCode} - {b.accountName}</td>
                        <td className="p-3 text-right font-mono font-bold">KES {Number(b.allocatedAmount || 0).toLocaleString()}</td>
                        <td className="p-3 text-right font-mono font-bold">KES {Number(b.actualAmount || 0).toLocaleString()}</td>
                        <td className={`p-3 text-right font-mono font-black ${b.variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          KES {Number(b.variance || 0).toLocaleString()}
                        </td>
                        <td className="p-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${over ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                            {b.utilizationPct}% {over ? '(OVER)' : ''}
                          </span>
                        </td>
                        {(canEdit || canDelete) && (
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center space-x-1">
                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingBudgetId(b.id);
                                    setBdgDept(b.department);
                                    setBdgAccountCode(b.accountCode);
                                    setBdgAllocated(b.allocatedAmount);
                                    setBdgNotes(b.notes || '');
                                    setIsBudgetModalOpen(true);
                                  }}
                                  title="Edit Budget Allocation"
                                  className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 hover:bg-amber-100 rounded-lg cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: 'budget',
                                      id: b.id,
                                      label: `${b.department} Budget`,
                                      detail: `Delete the FY ${selectedYear} budget allocation for ${b.department} (${b.accountCode} - KES ${Number(b.allocatedAmount || 0).toLocaleString()})?`,
                                    })
                                  }
                                  title="Delete Budget Allocation"
                                  className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 15: IFRS FINANCIAL STATEMENTS & LEDGER DRILL-DOWN */}
      {activeTab === 'financial-statements' && !isStudent && <FinancialReports />}

      {/* --- MODALS --- */}

      {/* Create Fee Invoice Modal */}
      {isNewInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Create Student Fee Invoice</h3>
              <button type="button" onClick={() => setIsNewInvoiceModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Student</label>
                <select value={invStudentId || targetStudent.id} onChange={(e) => setInvStudentId(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.regNo})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Semester / Term</label>
                <input type="text" required value={invSemester} onChange={(e) => setInvSemester(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div>
                <label className="block font-bold mb-1">Fee Description</label>
                <input type="text" required value={invDescription} onChange={(e) => setInvDescription(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div>
                <label className="block font-bold mb-1">Amount (KES)</label>
                <input type="number" required min={1} value={invAmount} onChange={(e) => setInvAmount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl cursor-pointer">
                Raise Invoice & Post to Ledger
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Record Income / Fee Payment Modal */}
      {isNewIncomeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Record Incoming Revenue & Receipts</h3>
              <button type="button" onClick={() => setIsNewIncomeModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['Student Fee Payment', 'Institutional Revenue'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIncomeCategory(cat)}
                  className={`py-2 rounded-lg font-bold cursor-pointer ${
                    incomeCategory === cat ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <form onSubmit={handleRecordIncome} className="space-y-3">
              {incomeCategory === 'Student Fee Payment' ? (
                <div>
                  <label className="block font-bold mb-1">Student</label>
                  <select value={incomeStudentId || targetStudent.id} onChange={(e) => setIncomeStudentId(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>{s.fullName} ({s.regNo}) — Bal: KES {s.feeBalance.toLocaleString()}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-bold mb-1">Revenue GL Account</label>
                    <select value={incomeRevenueGlCode} onChange={(e) => setIncomeRevenueGlCode(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                      {revenueAccounts.map((a: any) => (
                        <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Payer / Source Description</label>
                    <input type="text" required value={incomePayerName} onChange={(e) => setIncomePayerName(e.target.value)} placeholder="e.g. Coffee Auction Lot #14 / Grant" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Amount (KES)</label>
                  <input type="number" required min={1} value={incomeAmount} onChange={(e) => setIncomeAmount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Channel</label>
                  <select value={incomeMethod} onChange={(e) => setIncomeMethod(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Stripe">Card / Stripe</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Reference / Bank Slip No.</label>
                <input type="text" value={incomeRefNo} onChange={(e) => setIncomeRefNo(e.target.value)} placeholder="Auto-generated if left blank" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer">
                Confirm & Post to General Ledger
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Journal Voucher Creation Modal */}
      {isJournalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Create Double-Entry Journal Voucher</h3>
              <button type="button" onClick={() => setIsJournalModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateJV} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Debit Account (Dr)</label>
                <select value={jvDrAccount} onChange={(e) => setJvDrAccount(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                  {coaList.map((a: any) => (
                    <option key={a.code} value={a.code}>{a.code} - {a.name} ({a.class})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Credit Account (Cr)</label>
                <select value={jvCrAccount} onChange={(e) => setJvCrAccount(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                  {coaList.map((a: any) => (
                    <option key={a.code} value={a.code}>{a.code} - {a.name} ({a.class})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Amount (KES)</label>
                  <input type="number" required min={1} value={jvAmount} onChange={(e) => setJvAmount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Entry Mode</label>
                  <select value={jvStatus} onChange={(e) => setJvStatus(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="posted">Post Immediately</option>
                    <option value="draft">Save as Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Particulars / Narration *</label>
                <input type="text" required value={jvParticulars} onChange={(e) => setJvParticulars(e.target.value)} placeholder="Describe transaction..." className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-xl cursor-pointer">
                Save Journal Voucher
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reversal Reason Modal */}
      {reversingEntry && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-rose-300 shadow-2xl space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-rose-700">Reverse Posted Journal {reversingEntry.jvNo}</h3>
            <p className="text-slate-500">Posted journals are immutable for audit integrity. Confirming will post an equal and opposite reversal entry.</p>
            <form onSubmit={handleConfirmReverseJV} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Audit Reversal Reason *</label>
                <input type="text" required value={reversalReason} onChange={(e) => setReversalReason(e.target.value)} placeholder="e.g. Incorrect GL classification" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setReversingEntry(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-rose-600 text-white rounded-xl font-bold cursor-pointer">Confirm Reversal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reconciliation Statement Line Modal */}
      {isReconModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Add Bank / M-Pesa Statement Line</h3>
              <button type="button" onClick={() => setIsReconModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddReconciliationLine} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Bank / M-Pesa Account</label>
                <select value={reconBankId || bankAccounts[0]?.id || ''} onChange={(e) => setReconBankId(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                  {bankAccounts.map((b: any) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.accountNumber})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Date</label>
                  <input type="date" required value={reconDate} onChange={(e) => setReconDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Direction</label>
                  <select value={reconDirection} onChange={(e) => setReconDirection(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Inflow">Inflow</option>
                    <option value="Outflow">Outflow</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Statement Reference *</label>
                <input type="text" required value={reconRef} onChange={(e) => setReconRef(e.target.value)} placeholder="e.g. QKS8491021 or EFT-9921" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-bold mb-1">Amount (KES) *</label>
                <input type="number" required min={1} value={reconAmount} onChange={(e) => setReconAmount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
              </div>
              <div>
                <label className="block font-bold mb-1">Narration</label>
                <input type="text" value={reconDesc} onChange={(e) => setReconDesc(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">Save & Auto-Match</button>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Bill Modal */}
      {isNewBillModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Record Supplier Bill (AP)</h3>
              <button type="button" onClick={() => setIsNewBillModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateBill} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Vendor Name *</label>
                  <input type="text" required value={billVendor} onChange={(e) => setBillVendor(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Vendor KRA PIN</label>
                  <input type="text" value={billVendorPin} onChange={(e) => setBillVendorPin(e.target.value)} placeholder="P051..." className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Expense GL Account</label>
                  <select value={billExpenseGl} onChange={(e) => setBillExpenseGl(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    {expenseAccounts.map((a: any) => (
                      <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <input type="text" value={billCategory} onChange={(e) => setBillCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">Gross Total *</label>
                  <input type="number" required min={1} value={billAmount} onChange={(e) => setBillAmount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
                </div>
                <div>
                  <label className="block font-bold mb-1">VAT (KES)</label>
                  <input type="number" min={0} value={billVat} onChange={(e) => setBillVat(e.target.value ? Number(e.target.value) : 0)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
                <div>
                  <label className="block font-bold mb-1">WHT (KES)</label>
                  <input type="number" min={0} value={billWht} onChange={(e) => setBillWht(e.target.value ? Number(e.target.value) : 0)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Due Date</label>
                <input type="date" value={billDueDate} onChange={(e) => setBillDueDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">Post Bill to Accounts Payable</button>
            </form>
          </div>
        </div>
      )}

      {/* Settle Supplier Bill Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <h3 className="text-base font-extrabold">Settle Supplier Bill {payingBill.billNo}</h3>
            <p className="text-slate-500">Vendor: <strong>{payingBill.vendor}</strong> • Gross: KES {payingBill.amount.toLocaleString()} (WHT: KES {payingBill.whtAmount || 0})</p>
            <form onSubmit={handlePaySupplierBill} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Pay From Account</label>
                <select value={payBillSourceGl} onChange={(e) => setPayBillSourceGl(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                  {cashBankAccounts.map((a: any) => (
                    <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Payment / EFT Reference</label>
                <input type="text" required value={payBillRef} onChange={(e) => setPayBillRef(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setPayingBill(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold cursor-pointer">Confirm Settlement</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Inventory Item Modal */}
      {isAddInvItemOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Add Inventory Stock Item</h3>
              <button type="button" onClick={() => setIsAddInvItemOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateInventoryItem} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Item Name *</label>
                <input type="text" required value={invItemName} onChange={(e) => setInvItemName(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div>
                <label className="block font-bold mb-1">Category</label>
                <input type="text" value={invItemCategory} onChange={(e) => setInvItemCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">Qty</label>
                  <input type="number" required value={invItemQty} onChange={(e) => setInvItemQty(Number(e.target.value))} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Unit</label>
                  <input type="text" value={invItemUnit} onChange={(e) => setInvItemUnit(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Unit Cost</label>
                  <input type="number" required value={invItemCost} onChange={(e) => setInvItemCost(Number(e.target.value))} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">Save to Inventory</button>
            </form>
          </div>
        </div>
      )}

      {/* Budget Allocation Modal */}
      {isBudgetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">
                {editingBudgetId ? `Edit Budget Allocation (FY ${selectedYear})` : `Allocate Department Budget (FY ${selectedYear})`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsBudgetModalOpen(false);
                  setEditingBudgetId(null);
                }}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBudget} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Department *</label>
                <input type="text" required value={bdgDept} onChange={(e) => setBdgDept(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              {!editingBudgetId && (
                <div>
                  <label className="block font-bold mb-1">Tracked Expense GL Account *</label>
                  <select value={bdgAccountCode} onChange={(e) => setBdgAccountCode(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    {expenseAccounts.map((a: any) => (
                      <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block font-bold mb-1">Allocated Limit (KES) *</label>
                <input type="number" required min={1} value={bdgAllocated} onChange={(e) => setBdgAllocated(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
              </div>
              <div>
                <label className="block font-bold mb-1">Notes</label>
                <input type="text" value={bdgNotes} onChange={(e) => setBdgNotes(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">
                {editingBudgetId ? 'Update Budget Allocation' : 'Save Budget Allocation'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Unified Finance Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-rose-700 dark:text-rose-400">
              Confirm Delete: {deleteTarget.label}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{deleteTarget.detail}</p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingFinanceItem}
                onClick={handleConfirmDeleteFinanceItem}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold cursor-pointer disabled:opacity-50"
              >
                {isDeletingFinanceItem ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Fee Clearance Certificate Modal */}
      {isCertModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-2xl w-full border-2 border-amber-500 shadow-2xl space-y-6 relative text-xs">
            <button
              type="button"
              onClick={() => setIsCertModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 rounded-xl cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2 border-b-2 border-amber-500 pb-4">
              <div className="text-[11px] font-black tracking-widest text-amber-700 dark:text-amber-400 uppercase">
                VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                OFFICIAL FINANCIAL FEE CLEARANCE CERTIFICATE
              </h2>
              <div className="text-[10px] text-slate-500 font-mono">
                REGISTRATION REF: VATC-FIN-{targetStudent.regNo}-2026 | CDACC TVET AUTHORIZED
              </div>
            </div>

            <div className="space-y-4 p-4 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-200/80 text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
              <p className="text-sm">
                This certifies that <strong className="font-sans text-amber-900 dark:text-amber-300 font-extrabold">{targetStudent.fullName}</strong> (Reg No: <strong className="font-mono">{targetStudent.regNo}</strong>), enrolled in <strong className="font-sans">{targetStudent.program || 'Diploma in Coffee Technology'}</strong>, has been audited in the VATC Bursar Ledger.
              </p>
              <div className="grid grid-cols-2 gap-4 font-sans text-xs bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200">
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Billed Tuition:</span>
                  <span className="font-bold">KES {targetTotalFees.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Paid:</span>
                  <span className="font-bold text-emerald-600">KES {targetPaidFees.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Current Balance:</span>
                  <span className={`font-extrabold ${targetFeeBalance === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    KES {targetFeeBalance.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Examination Permit Status:</span>
                  <span className="font-extrabold text-emerald-600">
                    {targetPercentage >= 75 ? 'PERMIT APPROVED' : 'CONDITIONAL PERMIT'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500 font-mono">
                Issued: {new Date().toLocaleDateString('en-KE')} | VATC Bursar Digital Stamp
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-extrabold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audited PDF Export Modal */}
      <FinancialPDFExportModal
        isOpen={isPdfExportModalOpen}
        onClose={() => setIsPdfExportModalOpen(false)}
        defaultYear={selectedYear}
      />
    </div>
  );
};
