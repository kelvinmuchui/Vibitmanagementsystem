import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { ExportButtons } from '../common/ExportButtons';
import {
  Users,
  BookOpen,
  Home,
  Box,
  DollarSign,
  Calendar,
  Award,
  Briefcase,
  X,
  Printer,
  UserPlus,
  Plus,
  Send,
  RefreshCw,
  Edit3,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export const HRLibraryInventoryModule: React.FC = () => {
  const {
    staffMembers,
    libraryBooks,
    hostelRooms,
    inventoryItems,
    addTeacher,
    vbitCourses,
    hasPermission,
    pullFromDatabase,
    refreshFinanceOverview,
  } = useApp();

  const canEdit = hasPermission('hr-inventory', 'canEdit');
  const canApprove = hasPermission('hr-inventory', 'canApprove');
  const canDelete = hasPermission('hr-inventory', 'canDelete');

  const [activeTab, setActiveTab] = useState<'hr' | 'library' | 'hostels' | 'inventory'>('hr');
  const [hrSubTab, setHrSubTab] = useState<'directory' | 'payroll' | 'leave' | 'appraisals'>('directory');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [payrollRecords, setPayrollRecords] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [borrowings, setBorrowings] = useState<any[]>([]);
  const [payrollPeriod, setPayrollPeriod] = useState(new Date().toISOString().slice(0, 7));

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 6000);
  };

  const loadHrAndLibraryExtras = async () => {
    try {
      const [payRes, lveRes, libRes] = await Promise.all([
        apiFetch('/api/operations/hr/payroll').catch(() => ({ payroll: [] })),
        apiFetch('/api/operations/hr/leave').catch(() => ({ leaveRequests: [] })),
        apiFetch('/api/operations/library').catch(() => ({ borrowings: [] })),
      ]);
      setPayrollRecords(payRes.payroll || []);
      setLeaveRequests(lveRes.leaveRequests || []);
      setBorrowings(libRes.borrowings || []);
    } catch {
      // ignore initial auth timing errors
    }
  };

  useEffect(() => {
    loadHrAndLibraryExtras();
  }, []);

  // Onboard Staff Modal
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newDesignation, setNewDesignation] = useState('Lecturer / Trainer');
  const [newDept, setNewDept] = useState('Coffee Technology & Agronomy');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('+254 700 000 000');
  const [newSalary, setNewSalary] = useState(90000);
  const [alsoRegisterLecturer, setAlsoRegisterLecturer] = useState(true);

  const [selectedStaffForPayslip, setSelectedStaffForPayslip] = useState<any | null>(null);

  // Leave form
  const [newLeaveStaffId, setNewLeaveStaffId] = useState(staffMembers[0]?.id || '');
  const [newLeaveType, setNewLeaveType] = useState('Annual Leave');
  const [newLeaveDays, setNewLeaveDays] = useState(3);
  const [newLeaveDate, setNewLeaveDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!newLeaveStaffId && staffMembers.length > 0) {
      setNewLeaveStaffId(staffMembers[0].id);
    }
  }, [staffMembers, newLeaveStaffId]);

  // Add Book / Borrow / Hostel / Inventory Modals
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookCategory, setBookCategory] = useState('Coffee Agronomy');
  const [bookCopies, setBookCopies] = useState(5);
  const [bookRack, setBookRack] = useState('Shelf A1');

  const [borrowingBook, setBorrowingBook] = useState<any | null>(null);
  const [borrowerName, setBorrowerName] = useState('');

  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [roomBlock, setRoomBlock] = useState('Kilimanjaro Block');
  const [roomNumber, setRoomNumber] = useState('');
  const [roomCapacity, setRoomCapacity] = useState(4);
  const [roomFee, setRoomFee] = useState(12000);

  const [isAddInvOpen, setIsAddInvOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invCategory, setInvCategory] = useState('Wet Mill & Lab Equipment');
  const [invQty, setInvQty] = useState(10);
  const [invUnit, setInvUnit] = useState('Units');
  const [invCost, setInvCost] = useState(1500);

  // Edit & Delete State
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [newStaffStatus, setNewStaffStatus] = useState<'Active' | 'On Leave' | 'Suspended'>('Active');
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomOccupied, setRoomOccupied] = useState(0);
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [deletingOpItem, setDeletingOpItem] = useState<{ kind: 'staff' | 'book' | 'hostel' | 'inventory'; id: string; label: string } | null>(null);

  const openEditStaff = (stf: any) => {
    setEditingStaffId(stf.id);
    setNewFullName(stf.fullName || '');
    setNewDesignation(stf.designation || 'Lecturer / Trainer');
    setNewDept(stf.department || 'Coffee Technology & Agronomy');
    setNewEmail(stf.email || '');
    setNewPhone(stf.phone || '');
    setNewSalary(Number(stf.basicSalary || 0));
    setNewStaffStatus(stf.status || 'Active');
    setIsAddStaffOpen(true);
  };

  const openEditBook = (b: any) => {
    setEditingBookId(b.id);
    setBookIsbn(b.isbn || '');
    setBookTitle(b.title || '');
    setBookAuthor(b.author || '');
    setBookCategory(b.category || 'Coffee Agronomy');
    setBookCopies(Number(b.totalCopies || 1));
    setBookRack(b.rackLocation || 'Shelf A1');
    setIsAddBookOpen(true);
  };

  const openEditRoom = (rm: any) => {
    setEditingRoomId(rm.id);
    setRoomBlock(rm.block || '');
    setRoomNumber(rm.roomNumber || '');
    setRoomCapacity(Number(rm.capacity || 4));
    setRoomOccupied(Number(rm.occupied || 0));
    setRoomFee(Number(rm.feePerSemester || 0));
    setIsAddRoomOpen(true);
  };

  const openEditInv = (inv: any) => {
    setEditingInvId(inv.id);
    setInvName(inv.name || '');
    setInvCategory(inv.category || '');
    setInvQty(Number(inv.quantity || 0));
    setInvUnit(inv.unit || 'Units');
    setInvCost(Number(inv.unitCost || 0));
    setIsAddInvOpen(true);
  };

  const handleConfirmDeleteOp = async () => {
    if (!deletingOpItem) return;
    setIsSubmitting(true);
    try {
      const pathMap = {
        staff: `/api/operations/hr/staff/${deletingOpItem.id}`,
        book: `/api/operations/library/books/${deletingOpItem.id}`,
        hostel: `/api/operations/hostels/${deletingOpItem.id}`,
        inventory: `/api/operations/inventory/${deletingOpItem.id}`,
      };
      await apiFetch(pathMap[deletingOpItem.kind], { method: 'DELETE' });
      await Promise.all([pullFromDatabase(), refreshFinanceOverview()]);
      showNotice('success', `Deleted ${deletingOpItem.label} from database.`);
      setDeletingOpItem(null);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to delete item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) return;
    setIsSubmitting(true);
    try {
      if (editingStaffId) {
        const res = await apiFetch(`/api/operations/hr/staff/${editingStaffId}`, {
          method: 'PUT',
          body: JSON.stringify({
            fullName: newFullName.trim(),
            designation: newDesignation,
            department: newDept,
            email: newEmail.trim(),
            phone: newPhone.trim(),
            basicSalary: Number(newSalary),
            status: newStaffStatus,
          }),
        });
        await pullFromDatabase();
        setIsAddStaffOpen(false);
        setEditingStaffId(null);
        showNotice('success', `Updated staff member ${res.staff.fullName}.`);
        return;
      }

      const res = await apiFetch('/api/operations/hr/staff', {
        method: 'POST',
        body: JSON.stringify({
          fullName: newFullName.trim(),
          designation: newDesignation,
          department: newDept,
          email: newEmail.trim(),
          phone: newPhone.trim(),
          basicSalary: Number(newSalary),
          status: 'Active',
        }),
      });
      if (alsoRegisterLecturer) {
        await addTeacher({
          id: `tch-${Date.now()}`,
          fullName: newFullName.trim(),
          email: newEmail.trim(),
          phone: newPhone.trim(),
          department: newDept,
          qualification: newDesignation,
          assignedCourses: vbitCourses.length > 0 ? [vbitCourses[0].title] : ['Coffee Agronomy'],
          status: 'Active',
          joinedDate: new Date().toISOString().slice(0, 10),
        });
      }
      await pullFromDatabase();
      setIsAddStaffOpen(false);
      setNewFullName('');
      setNewEmail('');
      showNotice('success', `Staff member ${res.staff.fullName} (${res.staff.employeeNo}) saved to VATC database.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save staff member.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRunMonthlyPayroll = async () => {
    setIsSubmitting(true);
    try {
      const res = await apiFetch('/api/operations/hr/payroll/run', {
        method: 'POST',
        body: JSON.stringify({ period: payrollPeriod }),
      });
      await Promise.all([loadHrAndLibraryExtras(), refreshFinanceOverview()]);
      showNotice(
        'success',
        `Processed payroll for ${res.processedCount} staff (${payrollPeriod}) & posted statutory GL journal (5100, 2120-2150, 1120).`
      );
    } catch (err: any) {
      showNotice('error', err.message || 'Payroll run failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const staffId = newLeaveStaffId || staffMembers[0]?.id;
    if (!staffId) return;
    setIsSubmitting(true);
    try {
      await apiFetch('/api/operations/hr/leave', {
        method: 'POST',
        body: JSON.stringify({
          staffId,
          type: newLeaveType,
          days: Number(newLeaveDays),
          startDate: newLeaveDate,
        }),
      });
      await loadHrAndLibraryExtras();
      showNotice('success', 'Leave request submitted cleanly.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to submit leave request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateLeaveStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      await apiFetch(`/api/operations/hr/leave/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await Promise.all([loadHrAndLibraryExtras(), pullFromDatabase()]);
      showNotice('success', `Leave request ${status.toLowerCase()}.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update leave request.');
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookIsbn.trim() || !bookTitle.trim()) return;
    try {
      if (editingBookId) {
        await apiFetch(`/api/operations/library/books/${editingBookId}`, {
          method: 'PUT',
          body: JSON.stringify({
            isbn: bookIsbn.trim(),
            title: bookTitle.trim(),
            author: bookAuthor.trim() || 'VATC Press',
            category: bookCategory,
            totalCopies: Number(bookCopies),
            rackLocation: bookRack,
          }),
        });
        await pullFromDatabase();
        setIsAddBookOpen(false);
        setEditingBookId(null);
        showNotice('success', 'Library book updated.');
        return;
      }

      await apiFetch('/api/operations/library/books', {
        method: 'POST',
        body: JSON.stringify({
          isbn: bookIsbn.trim(),
          title: bookTitle.trim(),
          author: bookAuthor.trim() || 'VATC Press',
          category: bookCategory,
          totalCopies: Number(bookCopies),
          availableCopies: Number(bookCopies),
          rackLocation: bookRack,
        }),
      });
      await pullFromDatabase();
      setIsAddBookOpen(false);
      setBookIsbn('');
      setBookTitle('');
      setBookAuthor('');
      showNotice('success', 'Library book added to catalog.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save book.');
    }
  };

  const handleBorrowBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowingBook || !borrowerName.trim()) return;
    try {
      await apiFetch('/api/operations/library/borrow', {
        method: 'POST',
        body: JSON.stringify({
          bookId: borrowingBook.id,
          borrowerName: borrowerName.trim(),
        }),
      });
      await Promise.all([pullFromDatabase(), loadHrAndLibraryExtras()]);
      setBorrowingBook(null);
      setBorrowerName('');
      showNotice('success', 'Book checkout recorded.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to lend book.');
    }
  };

  const handleReturnBook = async (borrowingId: string) => {
    try {
      await apiFetch(`/api/operations/library/return/${borrowingId}`, { method: 'POST' });
      await Promise.all([pullFromDatabase(), loadHrAndLibraryExtras()]);
      showNotice('success', 'Book return recorded and shelf copy restored.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to return book.');
    }
  };

  const handleAddHostelRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim()) return;
    try {
      if (editingRoomId) {
        const cap = Number(roomCapacity);
        const occ = Number(roomOccupied);
        await apiFetch(`/api/operations/hostels/${editingRoomId}`, {
          method: 'PUT',
          body: JSON.stringify({
            block: roomBlock,
            roomNumber: roomNumber.trim(),
            capacity: cap,
            occupied: occ,
            feePerSemester: Number(roomFee),
            status: occ >= cap ? 'Full' : 'Available',
          }),
        });
        await pullFromDatabase();
        setIsAddRoomOpen(false);
        setEditingRoomId(null);
        showNotice('success', 'Hostel room updated.');
        return;
      }

      await apiFetch('/api/operations/hostels', {
        method: 'POST',
        body: JSON.stringify({
          block: roomBlock,
          roomNumber: roomNumber.trim(),
          capacity: Number(roomCapacity),
          occupied: 0,
          feePerSemester: Number(roomFee),
          status: 'Available',
        }),
      });
      await pullFromDatabase();
      setIsAddRoomOpen(false);
      setRoomNumber('');
      showNotice('success', 'Hostel room saved.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save hostel room.');
    }
  };

  const handleAddInventoryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    try {
      if (editingInvId) {
        await apiFetch(`/api/operations/inventory/${editingInvId}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: invName.trim(),
            category: invCategory,
            quantity: Number(invQty),
            unit: invUnit,
            unitCost: Number(invCost),
          }),
        });
        await Promise.all([pullFromDatabase(), refreshFinanceOverview()]);
        setIsAddInvOpen(false);
        setEditingInvId(null);
        showNotice('success', 'Inventory item updated.');
        return;
      }

      await apiFetch('/api/operations/inventory', {
        method: 'POST',
        body: JSON.stringify({
          name: invName.trim(),
          category: invCategory,
          quantity: Number(invQty),
          unit: invUnit,
          unitCost: Number(invCost),
        }),
      });
      await Promise.all([pullFromDatabase(), refreshFinanceOverview()]);
      setIsAddInvOpen(false);
      setInvName('');
      showNotice('success', 'Inventory item saved & linked to Finance Inventory Valuation.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to save inventory item.');
    }
  };

  const computeStatutoryPreview = (basic: number) => {
    const gross = Math.round(basic);
    const nssf = Math.min(2160, Math.round(gross * 0.06));
    const shif = Math.round(gross * 0.0275);
    const housingLevy = Math.round(gross * 0.015);
    const taxable = Math.max(0, gross - nssf);
    const payeTax = taxable > 24000 ? Math.round((taxable - 24000) * 0.25) : 0;
    const totalDeductions = nssf + shif + housingLevy + payeTax;
    const netPay = Math.max(0, gross - totalDeductions);
    return { gross, nssf, shif, housingLevy, payeTax, totalDeductions, netPay };
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/80 border-rose-300 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Box className="w-4 h-4" />
            <span>VATC Operations, HR & Campus Resources</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            HR & Statutory Payroll, Library, Hostels & Inventory
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'hr', label: 'Staff HR & Payroll', icon: Users },
            { id: 'library', label: 'Library Catalog', icon: BookOpen },
            { id: 'hostels', label: 'Hostel Rooms', icon: Home },
            { id: 'inventory', label: 'Lab & Equipment', icon: Box },
          ].map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4A2C11] text-amber-300 shadow-2xs'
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
          <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-amber-400" />
              <span className="font-extrabold text-sm">HR Operational & Statutory Hub</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'directory', label: 'Staff Directory', icon: Users },
                { id: 'payroll', label: 'Payroll & Payslips', icon: DollarSign },
                { id: 'leave', label: 'Leave Workflow', icon: Calendar },
                { id: 'appraisals', label: 'Workload Overview', icon: Award },
              ].map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setHrSubTab(sub.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                      hrSubTab === sub.id ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {hrSubTab === 'directory' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Academic & Operational Staff Directory ({staffMembers.length})
                </h3>
                <div className="flex items-center space-x-2">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStaffId(null);
                        setNewFullName('');
                        setNewEmail('');
                        setIsAddStaffOpen(true);
                      }}
                      className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-amber-300" />
                      <span>Onboard VATC Staff</span>
                    </button>
                  )}
                  <ExportButtons title="VATC_Staff_HR" data={staffMembers} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staffMembers.map((stf: any) => (
                  <div key={stf.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#4A2C11] text-amber-300 flex items-center justify-center font-black text-base shrink-0">
                      {(stf.fullName || 'S').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">{stf.fullName}</h4>
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${stf.status === 'Active' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                          {stf.status}
                        </span>
                      </div>
                      <div className="text-xs text-amber-800 dark:text-amber-400 font-semibold">{stf.designation}</div>
                      <div className="text-[11px] text-slate-400 truncate">{stf.department} • {stf.email}</div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                        <span>Emp ID: {stf.employeeNo} • Leave Bal: {stf.leaveBalance ?? 21}d</span>
                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStaffForPayslip(stf);
                              setHrSubTab('payroll');
                            }}
                            className="text-emerald-600 font-bold hover:underline cursor-pointer"
                          >
                            Payslip
                          </button>
                          {canEdit && (
                            <button type="button" onClick={() => openEditStaff(stf)} className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded border border-amber-200 cursor-pointer" title="Edit Staff">
                              <Edit3 className="w-3 h-3" />
                            </button>
                          )}
                          {canDelete && (
                            <button type="button" onClick={() => setDeletingOpItem({ kind: 'staff', id: stf.id, label: `Staff ${stf.fullName}` })} className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded border border-rose-200 cursor-pointer" title="Delete Staff">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hrSubTab === 'payroll' && (
            <div className="space-y-5">
              <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-5 h-5 text-amber-400" />
                      <h3 className="font-extrabold text-sm">Kenya Statutory Payroll Terminal (PAYE, NSSF, SHIF, Housing Levy)</h3>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">Running payroll posts double-entry Dr 5100 Salaries / Cr 2120-2150 Statutory + 1120 Net Bank</p>
                  </div>

                  {canApprove && (
                    <div className="flex items-center space-x-2">
                      <input
                        type="month"
                        value={payrollPeriod}
                        onChange={(e) => setPayrollPeriod(e.target.value)}
                        className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-amber-300"
                      />
                      <button
                        type="button"
                        onClick={handleRunMonthlyPayroll}
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl cursor-pointer disabled:opacity-50"
                      >
                        Run {payrollPeriod} Payroll
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {staffMembers.map((stf: any) => {
                    const pay = computeStatutoryPreview(Number(stf.basicSalary || 0));
                    return (
                      <div
                        key={stf.id}
                        className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2 hover:border-amber-500/50 transition-all cursor-pointer"
                        onClick={() => setSelectedStaffForPayslip(stf)}
                      >
                        <div className="font-bold text-slate-200">{stf.fullName}</div>
                        <div className="text-[11px] text-slate-400">{stf.designation}</div>
                        <div className="text-emerald-400 font-mono font-bold text-sm">Net: KES {pay.netPay.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-500 flex justify-between">
                          <span>Gross: KES {pay.gross.toLocaleString()}</span>
                          <span className="text-amber-300 underline font-semibold">Payslip</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {payrollRecords.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-xs space-y-3">
                  <h4 className="font-extrabold text-sm">Processed Payroll Ledger History ({payrollRecords.length})</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b">
                        <tr>
                          <th className="p-2.5">Payroll No</th>
                          <th className="p-2.5">Staff</th>
                          <th className="p-2.5 text-right">Gross</th>
                          <th className="p-2.5 text-right">PAYE</th>
                          <th className="p-2.5 text-right">NSSF / SHIF / AHL</th>
                          <th className="p-2.5 text-right">Net Paid</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {payrollRecords.map((p: any) => (
                          <tr key={p.id}>
                            <td className="p-2.5 font-mono font-bold text-[#4A2C11] dark:text-amber-400">{p.payrollNo}</td>
                            <td className="p-2.5 font-bold">{p.staffName}</td>
                            <td className="p-2.5 text-right font-mono">KES {Number(p.grossPay).toLocaleString()}</td>
                            <td className="p-2.5 text-right font-mono">KES {Number(p.paye).toLocaleString()}</td>
                            <td className="p-2.5 text-right font-mono">
                              KES {(Number(p.nssf) + Number(p.shif) + Number(p.housingLevy)).toLocaleString()}
                            </td>
                            <td className="p-2.5 text-right font-mono font-black text-emerald-600">KES {Number(p.netPay).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedStaffForPayslip && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-amber-500 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <span className="text-xs font-bold text-amber-600 uppercase">OFFICIAL PAYSLIP VOUCHER</span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                        VATC Staff Payslip: {selectedStaffForPayslip.fullName} ({selectedStaffForPayslip.employeeNo})
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Payslip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedStaffForPayslip(null)}
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {(() => {
                    const pay = computeStatutoryPreview(Number(selectedStaffForPayslip.basicSalary || 0));
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                        <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border">
                          <div className="font-bold border-b pb-1 text-sm">GROSS EARNINGS</div>
                          <div className="flex justify-between"><span>Basic Salary:</span><span>KES {pay.gross.toLocaleString()}</span></div>
                          <div className="flex justify-between font-extrabold text-emerald-700 pt-2 border-t"><span>GROSS PAY:</span><span>KES {pay.gross.toLocaleString()}</span></div>
                        </div>
                        <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border">
                          <div className="font-bold border-b pb-1 text-sm">STATUTORY DEDUCTIONS</div>
                          <div className="flex justify-between"><span>NSSF (6% capped 2,160):</span><span>KES {pay.nssf.toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>SHIF (2.75%):</span><span>KES {pay.shif.toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>Housing Levy (1.5%):</span><span>KES {pay.housingLevy.toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>PAYE Tax:</span><span>KES {pay.payeTax.toLocaleString()}</span></div>
                          <div className="flex justify-between font-extrabold text-emerald-800 bg-emerald-100 p-2 rounded-lg mt-2">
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

          {hrSubTab === 'leave' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-extrabold text-sm flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  <span>Submit Staff Leave Request</span>
                </h3>
                <form onSubmit={handleApplyLeave} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Staff Member</label>
                    <select value={newLeaveStaffId} onChange={(e) => setNewLeaveStaffId(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-semibold">
                      {staffMembers.map((s: any) => (
                        <option key={s.id} value={s.id}>{s.fullName} ({s.employeeNo})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Leave Type</label>
                    <select value={newLeaveType} onChange={(e) => setNewLeaveType(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-semibold">
                      <option value="Annual Leave">Annual Leave</option>
                      <option value="Sick Leave">Medical / Sick Leave</option>
                      <option value="Study Leave">Study & Capacity Workshop</option>
                      <option value="Maternity / Paternity Leave">Maternity / Paternity Leave</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">Days</label>
                      <input type="number" min={1} value={newLeaveDays} onChange={(e) => setNewLeaveDays(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Start Date</label>
                      <input type="date" value={newLeaveDate} onChange={(e) => setNewLeaveDate(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                  </div>
                  <button type="submit" disabled={isSubmitting} className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl flex items-center justify-center space-x-2 cursor-pointer">
                    <Send className="w-4 h-4 text-amber-300" />
                    <span>Submit Leave Application</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-extrabold text-sm">Staff Leave Log ({leaveRequests.length})</h3>
                <div className="space-y-3 text-xs">
                  {leaveRequests.length === 0 ? (
                    <div className="p-6 text-center text-slate-400">No leave requests logged yet.</div>
                  ) : (
                    leaveRequests.map((lve) => (
                      <div key={lve.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="font-extrabold text-sm">{lve.staffName} ({lve.empNo})</div>
                          <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${lve.status === 'Approved' ? 'bg-emerald-100 text-emerald-900' : lve.status === 'Rejected' ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-900'}`}>
                            {lve.status}
                          </span>
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          {lve.type} • {lve.days} Days • Starts {lve.startDate}
                        </div>
                        {lve.status === 'Pending' && canApprove && (
                          <div className="flex justify-end space-x-2 pt-1">
                            <button type="button" onClick={() => handleUpdateLeaveStatus(lve.id, 'Approved')} className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-lg text-[11px] cursor-pointer">Approve</button>
                            <button type="button" onClick={() => handleUpdateLeaveStatus(lve.id, 'Rejected')} className="px-3 py-1 bg-rose-600 text-white font-bold rounded-lg text-[11px] cursor-pointer">Reject</button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {hrSubTab === 'appraisals' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="font-extrabold text-sm flex items-center space-x-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>TVET Staff & Faculty Summary</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {staffMembers.map((stf: any) => (
                  <div key={stf.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border space-y-2">
                    <div className="font-extrabold">{stf.fullName}</div>
                    <div className="text-slate-500">{stf.designation} • {stf.department}</div>
                    <div className="flex items-center justify-between pt-2 border-t text-[11px]">
                      <span>Leave Remaining: <b>{stf.leaveBalance ?? 21} days</b></span>
                      <span className="text-emerald-600 font-bold">{stf.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isAddStaffOpen && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-extrabold text-base flex items-center space-x-2">
                    <UserPlus className="w-5 h-5 text-emerald-600" />
                    <span>{editingStaffId ? 'Edit Staff Member' : 'Onboard VATC Staff Member'}</span>
                  </h3>
                  <button type="button" onClick={() => setIsAddStaffOpen(false)} className="text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleAddStaffSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Full Name *</label>
                    <input type="text" required value={newFullName} onChange={(e) => setNewFullName(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Designation *</label>
                    <input type="text" required value={newDesignation} onChange={(e) => setNewDesignation(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Department</label>
                    <select value={newDept} onChange={(e) => setNewDept(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                      <option value="Coffee Technology & Agronomy">Coffee Technology & Agronomy</option>
                      <option value="Agronomy & Field Extension">Agronomy & Field Extension</option>
                      <option value="Quality Assurance & Sensory">Quality Assurance & Sensory</option>
                      <option value="Administration & Finance">Administration & Finance</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">Email *</label>
                      <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="staff@vatc.ac.ke" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Phone</label>
                      <input type="text" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">Basic Salary (KES) *</label>
                      <input type="number" required value={newSalary} onChange={(e) => setNewSalary(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono font-bold" />
                    </div>
                    {editingStaffId && (
                      <div>
                        <label className="block font-bold mb-1">Status</label>
                        <select value={newStaffStatus} onChange={(e) => setNewStaffStatus(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold">
                          <option value="Active">Active</option>
                          <option value="On Leave">On Leave</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>
                    )}
                  </div>
                  {!editingStaffId && (
                    <label className="flex items-center space-x-2 font-semibold">
                      <input type="checkbox" checked={alsoRegisterLecturer} onChange={(e) => setAlsoRegisterLecturer(e.target.checked)} />
                      <span>Also register in Academic Lecturers Directory</span>
                    </label>
                  )}
                  <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl cursor-pointer">
                    {editingStaffId ? 'Update Staff Member' : 'Save Staff Member to Database'}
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
              VATC Agribusiness & Coffee Library ({libraryBooks.length})
            </h3>
            <div className="flex items-center space-x-2">
              {canEdit && (
                <button type="button" onClick={() => { setEditingBookId(null); setBookIsbn(''); setBookTitle(''); setBookAuthor(''); setIsAddBookOpen(true); }} className="px-3.5 py-2 bg-[#4A2C11] text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer">
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add Book</span>
                </button>
              )}
              <ExportButtons title="VATC_Library_Catalog" data={libraryBooks} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">ISBN / Shelf</th>
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Available</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {libraryBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3.5 font-mono font-bold text-emerald-800 dark:text-emerald-400">
                      {b.isbn} <span className="block text-[10px] text-slate-400">{b.rackLocation}</span>
                    </td>
                    <td className="p-3.5 font-bold">{b.title}</td>
                    <td className="p-3.5">{b.author}</td>
                    <td className="p-3.5">{b.category}</td>
                    <td className="p-3.5 text-right font-extrabold text-emerald-600">{b.availableCopies} / {b.totalCopies}</td>
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      {canEdit && b.availableCopies > 0 && (
                        <button type="button" onClick={() => setBorrowingBook(b)} className="px-2.5 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-[10px] cursor-pointer">
                          Issue
                        </button>
                      )}
                      {canEdit && (
                        <button type="button" onClick={() => openEditBook(b)} className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg border border-amber-200 cursor-pointer" title="Edit Book">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button type="button" onClick={() => setDeletingOpItem({ kind: 'book', id: b.id, label: `Book "${b.title}"` })} className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer" title="Delete Book">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {borrowings.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border text-xs space-y-3">
              <h4 className="font-extrabold">Active & Returned Book Borrowings ({borrowings.length})</h4>
              <div className="space-y-2">
                {borrowings.map((br) => (
                  <div key={br.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold">{br.bookTitle}</span> — {br.borrowerName} (Due: {br.dueDate})
                    </div>
                    {br.status === 'Borrowed' && canEdit ? (
                      <button type="button" onClick={() => handleReturnBook(br.id)} className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded-lg text-[10px] cursor-pointer">
                        Mark Returned
                      </button>
                    ) : (
                      <span className="text-emerald-600 font-bold">{br.status}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isAddBookOpen && (
            <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-base">{editingBookId ? 'Edit Library Book' : 'Add Library Book'}</h3>
                  <button type="button" onClick={() => setIsAddBookOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleAddBook} className="space-y-3">
                  <input type="text" required placeholder="ISBN" value={bookIsbn} onChange={(e) => setBookIsbn(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                  <input type="text" required placeholder="Book Title" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <input type="text" placeholder="Author" value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" min={1} value={bookCopies} onChange={(e) => setBookCopies(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    <input type="text" value={bookRack} onChange={(e) => setBookRack(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  </div>
                  <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">
                    {editingBookId ? 'Update Book' : 'Save Book'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {borrowingBook && (
            <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border space-y-3 text-xs">
                <h3 className="font-extrabold text-sm">Issue "{borrowingBook.title}"</h3>
                <form onSubmit={handleBorrowBook} className="space-y-3">
                  <input type="text" required placeholder="Borrower Student / Staff Name" value={borrowerName} onChange={(e) => setBorrowerName(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <div className="flex justify-end space-x-2">
                    <button type="button" onClick={() => setBorrowingBook(null)} className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold cursor-pointer">Confirm Checkout</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hostels Tab */}
      {activeTab === 'hostels' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              VATC Student Hostel Blocks & Rooms ({hostelRooms.length})
            </h3>
            <div className="flex items-center space-x-2">
              {canEdit && (
                <button type="button" onClick={() => { setEditingRoomId(null); setRoomNumber(''); setRoomOccupied(0); setIsAddRoomOpen(true); }} className="px-3.5 py-2 bg-[#4A2C11] text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer">
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add Hostel Room</span>
                </button>
              )}
              <ExportButtons title="VATC_Hostels" data={hostelRooms} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hostelRooms.map((rm) => (
              <div key={rm.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold">{rm.block} - Room {rm.roomNumber}</h4>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded-md">
                    KES {Number(rm.feePerSemester || 0).toLocaleString()}/sem
                  </span>
                </div>
                <div className="text-xs text-slate-500">Status: <b>{rm.status}</b></div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs font-bold text-emerald-700">
                    Occupancy: {rm.occupied} / {rm.capacity} beds
                  </div>
                  {(canEdit || canDelete) && (
                    <div className="flex items-center space-x-1">
                      {canEdit && (
                        <button type="button" onClick={() => openEditRoom(rm)} className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded border border-amber-200 cursor-pointer" title="Edit Room">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button type="button" onClick={() => setDeletingOpItem({ kind: 'hostel', id: rm.id, label: `Hostel ${rm.block} ${rm.roomNumber}` })} className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded border border-rose-200 cursor-pointer" title="Delete Room">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {isAddRoomOpen && (
            <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-base">{editingRoomId ? 'Edit Hostel Room' : 'Add Hostel Room'}</h3>
                  <button type="button" onClick={() => setIsAddRoomOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleAddHostelRoom} className="space-y-3">
                  <input type="text" required placeholder="Block Name" value={roomBlock} onChange={(e) => setRoomBlock(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <input type="text" required placeholder="Room Number (e.g. A-104)" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">Capacity</label>
                      <input type="number" min={1} value={roomCapacity} onChange={(e) => setRoomCapacity(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Fee / Sem</label>
                      <input type="number" min={0} value={roomFee} onChange={(e) => setRoomFee(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                  </div>
                  {editingRoomId && (
                    <div>
                      <label className="block font-bold mb-1">Occupied Beds</label>
                      <input type="number" min={0} max={roomCapacity} value={roomOccupied} onChange={(e) => setRoomOccupied(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    </div>
                  )}
                  <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">
                    {editingRoomId ? 'Update Room' : 'Save Room'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inventory & Lab Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Wet Mill, Roasting & Agribusiness Store Inventory ({inventoryItems.length})
            </h3>
            <div className="flex items-center space-x-2">
              {canEdit && (
                <button type="button" onClick={() => { setEditingInvId(null); setInvName(''); setIsAddInvOpen(true); }} className="px-3.5 py-2 bg-[#4A2C11] text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer">
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add Stock Item</span>
                </button>
              )}
              <ExportButtons title="VATC_Lab_Inventory" data={inventoryItems} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">SKU</th>
                  <th className="p-3.5">Item Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Quantity</th>
                  <th className="p-3.5 text-right">Unit Cost</th>
                  <th className="p-3.5 text-right">Total Valuation</th>
                  {(canEdit || canDelete) && <th className="p-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inventoryItems.map((inv: any) => (
                  <tr key={inv.id}>
                    <td className="p-3.5 font-mono font-bold text-amber-800 dark:text-amber-400">{inv.sku}</td>
                    <td className="p-3.5 font-bold">{inv.name}</td>
                    <td className="p-3.5">{inv.category}</td>
                    <td className="p-3.5 font-extrabold">{inv.quantity} {inv.unit}</td>
                    <td className="p-3.5 text-right font-mono">KES {Number(inv.unitCost || 0).toLocaleString()}</td>
                    <td className="p-3.5 text-right font-mono font-black text-emerald-700">
                      KES {(Number(inv.quantity || 0) * Number(inv.unitCost || 0)).toLocaleString()}
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        {canEdit && (
                          <button type="button" onClick={() => openEditInv(inv)} className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg border border-amber-200 cursor-pointer" title="Edit Stock">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" onClick={() => setDeletingOpItem({ kind: 'inventory', id: inv.id, label: `Stock "${inv.name}"` })} className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer" title="Delete Stock">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isAddInvOpen && (
            <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-base">{editingInvId ? 'Edit Inventory Item' : 'Add Store / Lab Inventory Item'}</h3>
                  <button type="button" onClick={() => setIsAddInvOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleAddInventoryItem} className="space-y-3">
                  <input type="text" required placeholder="Item Name" value={invName} onChange={(e) => setInvName(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <input type="text" placeholder="Category" value={invCategory} onChange={(e) => setInvCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" required value={invQty} onChange={(e) => setInvQty(Number(e.target.value))} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    <input type="text" value={invUnit} onChange={(e) => setInvUnit(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                    <input type="number" required value={invCost} onChange={(e) => setInvCost(Number(e.target.value))} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                  </div>
                  <button type="submit" className="w-full py-2.5 bg-[#4A2C11] text-white font-bold rounded-xl cursor-pointer">
                    {editingInvId ? 'Update Inventory Item' : 'Save Inventory Item'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {deletingOpItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-rose-200 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Deletion</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Permanently remove <b>{deletingOpItem.label}</b> from the VATC database?
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingOpItem(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={isSubmitting} onClick={handleConfirmDeleteOp} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50">
                {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
