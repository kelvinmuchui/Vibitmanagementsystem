import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { Student, CBETLevel } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
import {
  Users,
  Search,
  Plus,
  QrCode,
  X,
  Printer,
  ShieldCheck,
  Phone,
  Mail,
  UserCheck,
  Camera
} from 'lucide-react';

export const StudentInfoModule: React.FC = () => {
  const { students, addStudent, vbitCourses, activeRole, activeUser } = useApp();

  const isStudent = activeRole === 'Student';
  const myStudent = getActiveStudent(activeUser, students);

  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStudentForID, setSelectedStudentForID] = useState<Student | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);

  const handleScanSuccess = (student: Student) => {
    setSelectedStudentForID(student);
    setSearchQuery(student.regNo);
  };

  // New Student Form State
  const [newRegNo, setNewRegNo] = useState(`VBIT/CFT/2026/${Math.floor(1000 + Math.random() * 9000)}`);
  const [newFullName, setNewFullName] = useState('');
  const [newGender, setNewGender] = useState<'Male' | 'Female'>('Female');
  const [newNationalId, setNewNationalId] = useState('');
  const [newPhone, setNewPhone] = useState('+254 7');
  const [newEmail, setNewEmail] = useState('');
  const [newCbetLevel, setNewCbetLevel] = useState<CBETLevel>('Level 6 (Diploma)');
  const [newProgram, setNewProgram] = useState('Diploma in Coffee Technology & Processing');
  const [newGuardianName, setNewGuardianName] = useState('');
  const [newGuardianPhone, setNewGuardianPhone] = useState('+254 7');

  const baseStudents = isStudent ? [myStudent] : students;

  const filteredStudents = baseStudents.filter(s => {
    const matchesLevel = selectedLevel === 'All' || s.cbetLevel === selectedLevel;
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.regNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nationalId.includes(searchQuery);
    return matchesLevel && matchesSearch;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newNationalId) {
      alert('Please fill in required fields');
      return;
    }

    const newStd: Student = {
      id: `std-${Date.now()}`,
      regNo: newRegNo,
      fullName: newFullName,
      gender: newGender,
      nationalId: newNationalId,
      phone: newPhone,
      email: newEmail || `${newFullName.toLowerCase().replace(/\s+/g, '.')}@student.vbit.ac.ke`,
      dateOfBirth: '2004-01-01',
      cbetLevel: newCbetLevel,
      program: newProgram,
      department: 'Coffee Technology & Agronomy',
      semester: 'Year 1 - Semester 1',
      status: 'Active',
      totalFees: 68000,
      paidFees: 34000,
      feeBalance: 34000,
      gpa: 3.50,
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      guardianName: newGuardianName || 'Parent / Guardian',
      guardianPhone: newGuardianPhone,
      medicalConditions: 'None',
      admissionDate: new Date().toISOString().slice(0, 10),
      qrCodeData: `VBIT-STD-${Date.now()}-${newRegNo}`
    };

    addStudent(newStd);
    setIsRegisterModalOpen(false);
    alert(`Student ${newFullName} registered successfully with Reg No: ${newRegNo}`);
  };

  const handlePrintIDCard = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Users className="w-4 h-4" />
            <span>Student Information System (SIS)</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Student Management & Digital ID Cards
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all border border-amber-300"
          >
            <Camera className="w-4 h-4 text-slate-950" />
            <span>Scan ID Camera</span>
          </button>
          <ExportButtons title="VBIT_Students_List" data={filteredStudents} />
          {!isStudent && (
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Register Student</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, reg no, ID..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto">
          {['All', 'Level 4 (Artisan Certificate)', 'Level 5 (Craft Certificate)', 'Level 6 (Diploma)'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedLevel === lvl
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {lvl.replace(/\s\(.*\)/, '')}
            </button>
          ))}
        </div>
      </div>

      {/* Student Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3.5">Student Info</th>
                <th className="p-3.5">Registration No</th>
                <th className="p-3.5">CBET Level & Program</th>
                <th className="p-3.5">Fee Balance</th>
                <th className="p-3.5">GPA</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center space-x-3">
                      <img
                        src={st.photoUrl}
                        alt={st.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{st.fullName}</div>
                        <div className="text-[10px] text-slate-400">ID: {st.nationalId} • {st.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                    {st.regNo}
                  </td>
                  <td className="p-3.5">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{st.cbetLevel}</div>
                    <div className="text-[10px] text-slate-400">{st.program}</div>
                  </td>
                  <td className="p-3.5 font-bold">
                    {st.feeBalance === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400">Cleared (KES 0)</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">KES {st.feeBalance.toLocaleString()}</span>
                    )}
                  </td>
                  <td className="p-3.5 font-bold font-mono">
                    {st.gpa.toFixed(2)}
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                      {st.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedStudentForID(st)}
                      className="flex items-center space-x-1 ml-auto px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 rounded-lg border border-amber-200 dark:border-amber-800 transition-all"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Digital ID Card</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Digital Student ID Card Modal */}
      {selectedStudentForID && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setSelectedStudentForID(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-4">
              <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-700 dark:text-emerald-400">
                Official Digital Identity
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Student ID Card
              </h3>
            </div>

            {/* High-Fidelity Printable ID Card */}
            <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-amber-950 text-white rounded-2xl p-5 border-2 border-amber-400/50 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center text-xs">
                    VBIT
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">VBIT SCHOOL OF COFFEE & AGRIBUSINESS</div>
                    <div className="text-[9px] text-amber-300">TVET Institution • Kenya</div>
                  </div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="flex items-center space-x-4">
                <img
                  src={selectedStudentForID.photoUrl}
                  alt={selectedStudentForID.fullName}
                  className="w-20 h-20 rounded-xl object-cover border-2 border-amber-400 shadow-md shrink-0"
                />
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-bold truncate text-amber-200">{selectedStudentForID.fullName}</div>
                  <div className="text-[11px] font-mono text-emerald-300 font-semibold">{selectedStudentForID.regNo}</div>
                  <div className="text-[10px] text-slate-300 line-clamp-1">{selectedStudentForID.cbetLevel}</div>
                  <div className="text-[9px] text-slate-400">National ID: {selectedStudentForID.nationalId}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="space-y-0.5 text-[9px] text-slate-300">
                  <div>Guardian: {selectedStudentForID.guardianName}</div>
                  <div>Phone: {selectedStudentForID.phone}</div>
                </div>

                {/* Real Scan-Ready QR Code */}
                <div className="w-16 h-16 bg-white p-1 rounded-lg flex items-center justify-center shadow-inner shrink-0">
                  <QRCodeSVG 
                    value={selectedStudentForID.qrCodeData || `Name: ${selectedStudentForID.fullName} | RegNo: ${selectedStudentForID.regNo}`} 
                    size={56}
                    level="M"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end space-x-3">
              <button
                onClick={handlePrintIDCard}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md w-full justify-center"
              >
                <Printer className="w-4 h-4" />
                <span>Print Digital Student ID</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Student Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsRegisterModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Register New TVET Student
            </h3>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Registration Number</label>
                <input
                  type="text"
                  value={newRegNo}
                  readOnly
                  className="w-full p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-emerald-700"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Full Student Name *</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={e => setNewFullName(e.target.value)}
                  placeholder="e.g. Mercy Chebet Ngetich"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">National ID / Passport *</label>
                  <input
                    type="text"
                    required
                    value={newNationalId}
                    onChange={e => setNewNationalId(e.target.value)}
                    placeholder="39012938"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Gender</label>
                  <select
                    value={newGender}
                    onChange={e => setNewGender(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">CBET Level</label>
                  <select
                    value={newCbetLevel}
                    onChange={e => setNewCbetLevel(e.target.value as CBETLevel)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Level 6 (Diploma)">Level 6 (Diploma)</option>
                    <option value="Level 5 (Craft Certificate)">Level 5 (Craft Certificate)</option>
                    <option value="Level 4 (Artisan Certificate)">Level 4 (Artisan Certificate)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Assigned VBIT Course (1 Course per Student)</label>
                <select
                  value={newProgram}
                  onChange={e => setNewProgram(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-emerald-800 dark:text-emerald-400"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.duration} - KES {c.totalFee.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={newGuardianName}
                    onChange={e => setNewGuardianName(e.target.value)}
                    placeholder="Peter Ngetich"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Guardian Phone</label>
                  <input
                    type="text"
                    value={newGuardianPhone}
                    onChange={e => setNewGuardianPhone(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Complete Registration
              </button>
            </form>
          </div>
        </div>
      )}

      <QRCodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        students={students}
        title="Student Identity Verification Scanner"
      />
    </div>
  );
};
