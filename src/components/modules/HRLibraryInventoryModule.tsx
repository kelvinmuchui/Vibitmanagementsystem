import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExportButtons } from '../common/ExportButtons';
import { DatabaseSyncBar } from '../common/DatabaseSyncBar';
import {
  Users,
  BookOpen,
  Home,
  Box,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Plus,
  DollarSign,
  FileText,
  Calendar,
  Award,
  Briefcase,
  ChevronRight,
  X,
  AlertCircle,
  Download,
  Printer,
  Sparkles,
  UserPlus
} from 'lucide-react';

interface StaffMemberLocal {
  id: string;
  fullName: string;
  employeeNo: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  avatarUrl: string;
  status: 'Active' | 'On Leave' | 'Suspended';
  basicSalary: number;
  leaveBalance: number;
}

export const HRLibraryInventoryModule: React.FC = () => {
  const { staffMembers: appStaffMembers, libraryBooks, hostelRooms, inventoryItems, addTeacher, vbitCourses } = useApp();
  const [activeTab, setActiveTab] = useState<'hr' | 'library' | 'hostels' | 'inventory'>('hr');
  const [hrSubTab, setHrSubTab] = useState<'directory' | 'payroll' | 'leave' | 'appraisals'>('directory');

  // Local state for interactive HR additions with persistence
  const [staffList, setStaffList] = useState<StaffMemberLocal[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_staff_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [
      {
        id: 'stf-101',
        fullName: 'Dr. Peter Nderitu',
        employeeNo: 'EMP-VBIT-001',
        designation: 'Principal / Senior Agronomist',
        department: 'Administration & Agriculture',
        email: 'p.nderitu@vbit.ac.ke',
        phone: '+254 722 100 200',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        status: 'Active',
        basicSalary: 185000,
        leaveBalance: 21
      },
      {
        id: 'stf-102',
        fullName: 'Mary Wambui',
        employeeNo: 'EMP-VBIT-002',
        designation: 'Head of Coffee Technology',
        department: 'Coffee & Food Science',
        email: 'm.wambui@vbit.ac.ke',
        phone: '+254 711 300 400',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        status: 'Active',
        basicSalary: 145000,
        leaveBalance: 16
      },
      {
        id: 'stf-103',
        fullName: 'Joseph Mwangi',
        employeeNo: 'EMP-VBIT-003',
        designation: 'Chief Extension Officer & Agronomist',
        department: 'Agronomy & Field Extension',
        email: 'j.mwangi@vbit.ac.ke',
        phone: '+254 733 500 600',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        status: 'Active',
        basicSalary: 110000,
        leaveBalance: 14
      },
      {
        id: 'stf-104',
        fullName: 'Grace Wanjiku',
        employeeNo: 'EMP-VBIT-004',
        designation: 'Cupping Lab Technician & Q-Grader',
        department: 'Quality Assurance',
        email: 'g.wanjiku@vbit.ac.ke',
        phone: '+254 744 700 800',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
        status: 'On Leave',
        basicSalary: 85000,
        leaveBalance: 8
      }
    ];
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('vbit_staff_list', JSON.stringify(staffList));
    } catch (e) {}
  }, [staffList]);

  // Onboard Staff Modal
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newDesignation, setNewDesignation] = useState('Lecturer / Trainer');
  const [newDept, setNewDept] = useState('Coffee Technology & Agronomy');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('+254 7');
  const [newSalary, setNewSalary] = useState(90000);

  // Payslip Modal
  const [selectedStaffForPayslip, setSelectedStaffForPayslip] = useState<StaffMemberLocal | null>(null);

  // Leave Requests state
  const [leaveRequests, setLeaveRequests] = useState([
    {
      id: 'lve-101',
      staffName: 'Grace Wanjiku',
      empNo: 'EMP-VBIT-004',
      type: 'Annual Leave',
      days: 5,
      startDate: '2026-08-01',
      status: 'Approved' as const
    },
    {
      id: 'lve-102',
      staffName: 'Joseph Mwangi',
      empNo: 'EMP-VBIT-003',
      type: 'Study Leave (Coffee Processing Workshop)',
      days: 3,
      startDate: '2026-08-10',
      status: 'Pending' as const
    }
  ]);

  const [newLeaveType, setNewLeaveType] = useState('Annual Leave');
  const [newLeaveDays, setNewLeaveDays] = useState(3);
  const [newLeaveStaffId, setNewLeaveStaffId] = useState('stf-103');

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newEmail) return;

    const newStaffItem: StaffMemberLocal = {
      id: `stf-${Date.now()}`,
      fullName: newFullName,
      employeeNo: `EMP-VBIT-0${staffList.length + 1}`,
      designation: newDesignation,
      department: newDept,
      email: newEmail,
      phone: newPhone,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      status: 'Active',
      basicSalary: Number(newSalary),
      leaveBalance: 24
    };

    setStaffList(prev => [...prev, newStaffItem]);

    // Also register in Academic Teachers & Lecturers Directory
    if (addTeacher) {
      addTeacher({
        id: `tch-${Date.now()}`,
        fullName: newFullName,
        email: newEmail,
        phone: newPhone,
        department: newDept,
        qualification: newDesignation,
        assignedCourses: vbitCourses.length > 0 ? [vbitCourses[0].title] : ['Coffee Agronomy'],
        status: 'Active'
      });
    }

    setIsAddStaffOpen(false);
    setNewFullName('');
    setNewEmail('');
    alert(`🎉 STAFF / LECTURER ONBOARDED!\n\n${newStaffItem.fullName} (${newStaffItem.employeeNo}) registered as ${newStaffItem.designation} in VBIT Records.`);
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const st = staffList.find(s => s.id === newLeaveStaffId);
    if (!st) return;

    const req = {
      id: `lve-${Date.now()}`,
      staffName: st.fullName,
      empNo: st.employeeNo,
      type: newLeaveType,
      days: Number(newLeaveDays),
      startDate: new Date().toISOString().slice(0, 10),
      status: 'Pending' as const
    };

    setLeaveRequests(prev => [req, ...prev]);
    alert(`Leave request for ${st.fullName} submitted for Principal approval.`);
  };

  const handleApproveLeave = (id: string) => {
    setLeaveRequests(prev => prev.map(l => l.id === id ? { ...l, status: 'Approved' as const } : l));
  };

  // Tax calculations
  const calculatePayslip = (basic: number) => {
    const houseAllowance = Math.round(basic * 0.15);
    const grossSalary = basic + houseAllowance;
    const nssf = 1080;
    const nhif = 1700;
    const housingLevy = Math.round(grossSalary * 0.015);
    const taxablePay = grossSalary - nssf;
    const payeTax = Math.round(taxablePay * 0.25);
    const totalDeductions = nssf + nhif + housingLevy + payeTax;
    const netPay = grossSalary - totalDeductions;

    return { grossSalary, houseAllowance, nssf, nhif, housingLevy, payeTax, totalDeductions, netPay };
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Box className="w-4 h-4" />
            <span>Institutional Operations & HR Management</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            HR Staff Suite, Library Catalog, Hostels & Lab Inventory
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'hr', label: 'Staff HR Suite', icon: Users },
            { id: 'library', label: 'Library Catalog', icon: BookOpen },
            { id: 'hostels', label: 'Hostel Rooms', icon: Home },
            { id: 'inventory', label: 'Lab & Equipment', icon: Box }
          ].map(t => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HR Staff Tab */}
      {activeTab === 'hr' && (
        <div className="space-y-5">
          {/* Database Sync Bar */}
          <DatabaseSyncBar moduleTitle="Faculty & Lecturers Database Hub" />

          {/* HR Sub-navigation Header */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-amber-400" />
              <span className="font-extrabold text-sm text-white">HR Operational Management Hub</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'directory', label: 'Staff Directory', icon: Users },
                { id: 'payroll', label: 'Payroll & Payslips', icon: DollarSign },
                { id: 'leave', label: 'Leave Workflow', icon: Calendar },
                { id: 'appraisals', label: 'Performance Appraisals', icon: Award }
              ].map(sub => {
                const Icon = sub.icon;
                const isSubActive = hrSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setHrSubTab(sub.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                      isSubActive
                        ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Directory View */}
          {hrSubTab === 'directory' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Academic & Operational Staff Directory ({staffList.length})
                </h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsAddStaffOpen(true)}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
                  >
                    <UserPlus className="w-4 h-4 text-amber-300" />
                    <span>Onboard New Staff</span>
                  </button>
                  <ExportButtons title="VBIT_Staff_HR" data={staffList} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staffList.map(stf => (
                  <div key={stf.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-start space-x-4">
                    <img
                      src={stf.avatarUrl}
                      alt={stf.fullName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{stf.fullName}</h4>
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                          stf.status === 'Active' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                        }`}>
                          {stf.status}
                        </span>
                      </div>
                      <div className="text-xs text-amber-800 dark:text-amber-400 font-semibold">{stf.designation}</div>
                      <div className="text-[11px] text-slate-400">{stf.department} • {stf.email}</div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                        <span>Phone: {stf.phone} | Emp ID: {stf.employeeNo}</span>
                        <button
                          onClick={() => {
                            setSelectedStaffForPayslip(stf);
                            setHrSubTab('payroll');
                          }}
                          className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                        >
                          View Payslip →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payroll View */}
          {hrSubTab === 'payroll' && (
            <div className="space-y-5">
              <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-amber-400" />
                    <h3 className="font-extrabold text-sm text-white">TVET Monthly Staff Payroll Terminal</h3>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono">Monthly Budget: KES 2,450,000</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {staffList.map(stf => {
                    const pay = calculatePayslip(stf.basicSalary);
                    return (
                      <div
                        key={stf.id}
                        className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2 hover:border-amber-500/50 transition-all cursor-pointer"
                        onClick={() => setSelectedStaffForPayslip(stf)}
                      >
                        <div className="font-bold text-slate-200">{stf.fullName}</div>
                        <div className="text-[11px] text-slate-400">{stf.designation}</div>
                        <div className="text-emerald-400 font-mono font-bold text-sm">
                          Net: KES {pay.netPay.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-500 flex justify-between">
                          <span>Gross: KES {pay.grossSalary.toLocaleString()}</span>
                          <span className="text-amber-300 underline font-semibold">Generate Slip</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Printable Payslip Generator Modal / Display */}
              {selectedStaffForPayslip && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-amber-500 shadow-xl space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <span className="text-xs font-bold text-amber-600 uppercase">OFFICIAL PAYSLIP VOUCHER</span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                        VBIT Staff Payslip: {selectedStaffForPayslip.fullName}
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Payslip</span>
                      </button>
                      <button
                        onClick={() => setSelectedStaffForPayslip(null)}
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const pay = calculatePayslip(selectedStaffForPayslip.basicSalary);
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                        <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                          <div className="font-bold text-slate-900 dark:text-slate-100 border-b pb-1 text-sm">
                            EARNINGS BREAKDOWN
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>Basic Salary:</span>
                            <span>KES {selectedStaffForPayslip.basicSalary.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>House Allowance (15%):</span>
                            <span>KES {pay.houseAllowance.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-emerald-700 dark:text-emerald-400 pt-2 border-t">
                            <span>GROSS SALARY:</span>
                            <span>KES {pay.grossSalary.toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                          <div className="font-bold text-slate-900 dark:text-slate-100 border-b pb-1 text-sm">
                            STATUTORY DEDUCTIONS
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>NSSF Pension Contribution:</span>
                            <span>KES {pay.nssf.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>NHIF Health Insurance:</span>
                            <span>KES {pay.nhif.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>Housing Levy (1.5%):</span>
                            <span>KES {pay.housingLevy.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-slate-700 dark:text-slate-300">
                            <span>PAYE Income Tax:</span>
                            <span>KES {pay.payeTax.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-red-600 dark:text-red-400 pt-2 border-t">
                            <span>TOTAL DEDUCTIONS:</span>
                            <span>KES {pay.totalDeductions.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-emerald-800 dark:text-emerald-300 text-sm bg-emerald-100 dark:bg-emerald-950 p-2 rounded-lg mt-2">
                            <span>NET PAYABLE:</span>
                            <span>KES {pay.netPay.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Leave Workflow View */}
          {hrSubTab === 'leave' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  <span>Submit Staff Leave Request</span>
                </h3>

                <form onSubmit={handleApplyLeave} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Staff Member</label>
                    <select
                      value={newLeaveStaffId}
                      onChange={e => setNewLeaveStaffId(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold"
                    >
                      {staffList.map(s => (
                        <option key={s.id} value={s.id}>{s.fullName} ({s.employeeNo})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Leave Category</label>
                    <select
                      value={newLeaveType}
                      onChange={e => setNewLeaveType(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold"
                    >
                      <option value="Annual Leave">Annual Paid Leave</option>
                      <option value="Sick Leave">Medical / Sick Leave</option>
                      <option value="Study Leave (Coffee Processing Workshop)">Study & Capacity Workshop</option>
                      <option value="Maternity / Paternity Leave">Maternity / Paternity Leave</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">Duration (Working Days)</label>
                    <input
                      type="number"
                      value={newLeaveDays}
                      onChange={e => setNewLeaveDays(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                  >
                    <SendIcon className="w-4 h-4 text-amber-300" />
                    <span>Submit Leave Application</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  Active Staff Leave Log ({leaveRequests.length})
                </h3>

                <div className="space-y-3">
                  {leaveRequests.map(lve => (
                    <div key={lve.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                          {lve.staffName} ({lve.empNo})
                        </div>
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                          lve.status === 'Approved' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900 animate-pulse'
                        }`}>
                          {lve.status}
                        </span>
                      </div>

                      <div className="text-slate-600 dark:text-slate-300 font-medium">
                        Category: <b>{lve.type}</b> | Duration: <b>{lve.days} Days</b> | Starts: <b>{lve.startDate}</b>
                      </div>

                      {lve.status === 'Pending' && (
                        <div className="pt-2 border-t flex justify-end space-x-2">
                          <button
                            onClick={() => handleApproveLeave(lve.id)}
                            className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-lg text-[11px]"
                          >
                            Approve Leave Request
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Appraisals View */}
          {hrSubTab === 'appraisals' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>TVET Trainer Workload & Performance Ratings</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {staffList.map(stf => (
                  <div key={stf.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="font-extrabold text-slate-900 dark:text-slate-100">{stf.fullName}</div>
                    <div className="text-slate-500">{stf.designation}</div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span>Teaching Load: <b>18 Hrs/wk</b></span>
                      <span className="text-emerald-600 font-extrabold">Rating: 4.9 / 5.0 ⭐</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal for Adding Staff */}
          {isAddStaffOpen && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                    <UserPlus className="w-5 h-5 text-emerald-600" />
                    <span>Onboard New VBIT Staff Member</span>
                  </h3>
                  <button onClick={() => setIsAddStaffOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddStaffSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Samuel Kamau"
                      value={newFullName}
                      onChange={e => setNewFullName(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Job Title / Role</label>
                    <input
                      type="text"
                      required
                      value={newDesignation}
                      onChange={e => setNewDesignation(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Department</label>
                    <select
                      value={newDept}
                      onChange={e => setNewDept(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      <option value="Coffee Technology & Agronomy">Coffee Technology & Agronomy</option>
                      <option value="Agronomy & Field Extension">Agronomy & Field Extension</option>
                      <option value="Quality Assurance & Sensory">Quality Assurance & Sensory</option>
                      <option value="Administration & ICT">Administration & ICT</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="s.kamau@vbit.ac.ke"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Basic Monthly Salary (KES)</label>
                    <input
                      type="number"
                      required
                      value={newSalary}
                      onChange={e => setNewSalary(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md transition-all mt-2"
                  >
                    Confirm & Register Staff Member
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Library Catalog Tab */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Agribusiness & Coffee Library Catalog ({libraryBooks.length})
            </h3>
            <ExportButtons title="VBIT_Library_Catalog" data={libraryBooks} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">ISBN</th>
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Available Copies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {libraryBooks.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-emerald-800 dark:text-emerald-400">{b.isbn}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{b.title}</td>
                    <td className="p-3.5">{b.author}</td>
                    <td className="p-3.5 font-semibold text-slate-600">{b.category}</td>
                    <td className="p-3.5 text-right font-extrabold text-emerald-600">
                      {b.availableCopies} / {b.copiesCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Hostels Tab */}
      {activeTab === 'hostels' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Student Hostel Blocks & Room Allocation
            </h3>
            <ExportButtons title="VBIT_Hostels" data={hostelRooms} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hostelRooms.map(rm => (
              <div key={rm.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{rm.blockName} - Room {rm.roomNumber}</h4>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded-md">
                    KES {rm.feePerSemester.toLocaleString()}/sem
                  </span>
                </div>
                <div className="text-xs text-slate-500">Gender: <b>{rm.genderTarget}</b></div>
                <div className="text-xs font-bold text-emerald-700">
                  Occupancy: {rm.occupiedCount} / {rm.capacity} beds occupied
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory & Lab Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Wet Mill, Roasting & Agribusiness Lab Equipment Assets
            </h3>
            <ExportButtons title="VBIT_Lab_Inventory" data={inventoryItems} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Asset Tag</th>
                  <th className="p-3.5">Equipment Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Quantity</th>
                  <th className="p-3.5">Condition</th>
                  <th className="p-3.5 text-right">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {inventoryItems.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-amber-800 dark:text-amber-400">{inv.itemCode}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{inv.itemName}</td>
                    <td className="p-3.5">{inv.category}</td>
                    <td className="p-3.5 font-extrabold">{inv.quantity}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-900 rounded-full">
                        {inv.condition}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-semibold text-slate-500">{inv.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper send icon
function SendIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  );
}

