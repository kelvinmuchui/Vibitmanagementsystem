import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { ExportButtons } from '../common/ExportButtons';
import {
  CreditCard,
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
  AlertCircle,
  Award,
  Printer
} from 'lucide-react';

export const FinanceMPesaModule: React.FC = () => {
  const { feeInvoices, transactions, students, activeRole, activeUser, triggerMpesaPayment, addInvoice } = useApp();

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

  // New Invoice State
  const [isNewInvoiceModalOpen, setIsNewInvoiceModalOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [invStudentId, setInvStudentId] = useState(students[0]?.id || 'std-101');
  const [invAmount, setInvAmount] = useState(34000);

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
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-950 via-slate-900 to-stone-900 p-5 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
            <CreditCard className="w-4 h-4" />
            <span>M-Pesa STK Push Automated Billing Gateway</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
            Institutional Finance, Billing & STK Terminal
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <ExportButtons title="VBIT_Fee_Transactions" data={displayedTransactions} />
          {!isStudent && (
            <button
              onClick={() => setIsNewInvoiceModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:bg-amber-300 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Fee Invoice</span>
            </button>
          )}
        </div>
      </div>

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
            {/* Progress Fill Bar */}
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

            {/* Threshold Markers */}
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
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isStudent ? 'My Payment History' : 'Real-Time Payment Transactions'} ({displayedTransactions.length})
          </h3>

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
    </div>
  );
};
