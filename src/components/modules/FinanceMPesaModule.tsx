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
  Lock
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
  const [invStudentId, setInvStudentId] = useState(students[0]?.id || 'std-101');
  const [invAmount, setInvAmount] = useState(34000);

  const totalCollected = displayedTransactions.reduce((acc, t) => acc + t.amount, 0);
  const totalPending = displayedInvoices.reduce((acc, i) => acc + i.balance, 0);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950 p-5 rounded-2xl text-white shadow-xl">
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
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              KES {totalCollected.toLocaleString()}
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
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
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-white"
            >
              <Send className="w-4 h-4 text-amber-300" />
              <span>{isProcessingStk ? 'Sending STK Prompt to Phone...' : 'Trigger M-Pesa STK Push'}</span>
            </button>
          </form>

          {stkMessage && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-[11px] text-emerald-300 font-mono leading-relaxed">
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
                      <td className="p-3 font-mono font-bold text-emerald-800 dark:text-emerald-400">{t.receiptNo}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{t.studentName}</td>
                      <td className="p-3 font-extrabold text-emerald-600">KES {t.amount.toLocaleString()}</td>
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
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold text-emerald-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Generate Official Invoice
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
