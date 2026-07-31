import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AdmissionApplication, CBETLevel } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import {
  GraduationCap,
  Plus,
  FileText,
  X,
  Printer,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  CreditCard
} from 'lucide-react';

export const AdmissionsModule: React.FC = () => {
  const { admissions, updateAdmissionStatus, addAdmission, triggerMpesaPayment, vbitCourses } = useApp();
  const [selectedLetterApp, setSelectedLetterApp] = useState<AdmissionApplication | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);

  // New Application Form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+254 7');
  const [nationalId, setNationalId] = useState('');
  const [cbetLevel, setCbetLevel] = useState<CBETLevel>('Level 6 (Diploma)');
  const [program, setProgram] = useState('Diploma in Coffee Technology & Processing');
  const [kcseGrade, setKcseGrade] = useState('C (Mean Grade)');

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !nationalId) {
      alert('Please fill in candidate details');
      return;
    }

    const appNo = `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    // Trigger Application Fee STK Push (KES 1,000)
    const res = await triggerMpesaPayment(phone, 1000, 'adm-fee', appNo);

    const newApp: AdmissionApplication = {
      id: `adm-${Date.now()}`,
      appNumber: appNo,
      fullName,
      email,
      phone,
      nationalId,
      cbetLevel,
      program,
      kcseGrade,
      status: 'Submitted',
      applicationFeePaid: res.success,
      mpesaReceipt: res.receipt || 'QK99102931',
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: 'Submitted online via TVET Admissions Portal.'
    };

    addAdmission(newApp);
    setIsApplyModalOpen(false);
    alert(`Application ${appNo} submitted successfully! M-Pesa STK Push sent to ${phone}.`);
  };

  const statusColors = {
    Submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    'Under Review': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    'Interview Scheduled': 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
    Accepted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    Enrolled: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
    Rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>TVET Admissions & Selection Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Intake Applications & Admission Letters
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <ExportButtons title="VBIT_Admissions_List" data={admissions} />
          <button
            onClick={() => setIsApplyModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Online Application</span>
          </button>
        </div>
      </div>

      {/* Application Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
            Applicant Queue ({admissions.length})
          </h3>
          <span className="text-[11px] text-slate-400">Application Fee: KES 1,000 (M-Pesa STK)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3.5">App Number</th>
                <th className="p-3.5">Candidate Name</th>
                <th className="p-3.5">Program & Level</th>
                <th className="p-3.5">KCSE Grade</th>
                <th className="p-3.5">Fee Status</th>
                <th className="p-3.5">Pipeline Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {admissions.map(app => (
                <tr key={app.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-emerald-800 dark:text-emerald-400">
                    {app.appNumber}
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{app.fullName}</div>
                    <div className="text-[10px] text-slate-400">{app.email} • {app.phone}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{app.cbetLevel}</div>
                    <div className="text-[10px] text-slate-400">{app.program}</div>
                  </td>
                  <td className="p-3.5 font-bold font-mono text-amber-700 dark:text-amber-400">
                    {app.kcseGrade}
                  </td>
                  <td className="p-3.5">
                    {app.applicationFeePaid ? (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                        Paid ({app.mpesaReceipt})
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800">
                        Unpaid
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={app.status}
                      onChange={(e) => updateAdmissionStatus(app.id, e.target.value as any)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border border-transparent focus:outline-none cursor-pointer ${statusColors[app.status]}`}
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Interview Scheduled">Interview Scheduled</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Enrolled">Enrolled</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    {app.status === 'Accepted' && (
                      <button
                        onClick={() => setSelectedLetterApp(app)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Admission Letter</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Printable Admission Letter Modal */}
      {selectedLetterApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full border border-slate-200 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedLetterApp(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Letterhead */}
            <div className="border-b-4 border-emerald-800 pb-4 mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-emerald-900 tracking-tight">
                  VBIT SCHOOL OF COFFEE & AGRIBUSINESS
                </h1>
                <p className="text-xs font-bold text-amber-900">
                  OFFICIAL TVET ADMISSION & ENROLLMENT LETTER
                </p>
                <p className="text-[10px] text-slate-500">
                  Registered TVETA Institution • P.O. Box 40280 - 00100 Nairobi, Kenya
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-800 text-amber-300 font-extrabold flex items-center justify-center text-sm shadow-md">
                VBIT
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4 text-xs leading-relaxed text-slate-800">
              <div className="flex justify-between font-mono font-semibold">
                <div>Ref: VBIT/ADM/2026/{selectedLetterApp.appNumber}</div>
                <div>Date: {new Date().toLocaleDateString()}</div>
              </div>

              <div>
                <p className="font-bold">To: {selectedLetterApp.fullName}</p>
                <p>Email: {selectedLetterApp.email} | Phone: {selectedLetterApp.phone}</p>
                <p>National ID: {selectedLetterApp.nationalId}</p>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <p className="font-bold text-emerald-950 text-sm">
                  RE: OFFER OF ADMISSION - {selectedLetterApp.program.toUpperCase()}
                </p>
              </div>

              <p>
                We are pleased to inform you that following the review of your academic credentials (KCSE Mean Grade: <b>{selectedLetterApp.kcseGrade}</b>), the Admissions Board of <b>Vibit Agricultural Training College (VATC)</b> has granted you admission to pursue:
              </p>

              <ul className="list-disc pl-5 space-y-1 font-medium">
                <li><b>CBET Level:</b> {selectedLetterApp.cbetLevel}</li>
                <li><b>Course:</b> {selectedLetterApp.program}</li>
                <li><b>Reporting Date:</b> September 1, 2026</li>
                <li><b>Department:</b> Coffee Technology & Agronomy</li>
              </ul>

              <p>
                Kindly bring your original National ID card, academic certificates, and clearance receipt for your M-Pesa STK payment (Receipt: <b>{selectedLetterApp.mpesaReceipt}</b>) upon reporting.
              </p>

              <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">Dr. Ephraim Njoroge</div>
                  <div className="text-[10px] text-slate-500">Principal & Registrar of Academics</div>
                  <div className="text-[10px] text-emerald-800 font-semibold">VBIT TVET Board</div>
                </div>

                <div className="w-24 h-12 border-2 border-emerald-800/40 rounded-lg flex items-center justify-center text-[10px] font-bold text-emerald-900 uppercase transform -rotate-3">
                  SEAL OF ADMISSION
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md hover:bg-emerald-900"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>Print Official Letter (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Online Application Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsApplyModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Submit TVET Admission Application
            </h3>

            <form onSubmit={handleApply} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Candidate Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Kelvin Kipchumba"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="kelvin@gmail.com"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">M-Pesa Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">National ID / Passport *</label>
                  <input
                    type="text"
                    required
                    value={nationalId}
                    onChange={e => setNationalId(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">KCSE Mean Grade</label>
                  <input
                    type="text"
                    value={kcseGrade}
                    onChange={e => setKcseGrade(e.target.value)}
                    placeholder="C+ (Mean Grade)"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Target CBET Level</label>
                <select
                  value={cbetLevel}
                  onChange={e => setCbetLevel(e.target.value as CBETLevel)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Level 6 (Diploma)">Level 6 (Diploma)</option>
                  <option value="Level 5 (Craft Certificate)">Level 5 (Craft Certificate)</option>
                  <option value="Level 4 (Artisan Certificate)">Level 4 (Artisan Certificate)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Target VBIT Course *</label>
                <select
                  value={program}
                  onChange={e => setProgram(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-emerald-800 dark:text-emerald-400"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.code || 'VATC'}) • {c.duration} - KES {c.totalFee.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 rounded-xl flex items-center space-x-2 text-[11px] text-amber-900 dark:text-amber-300">
                <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
                <span>An M-Pesa STK Push of KES 1,000 for application fee processing will be sent to <b>{phone}</b>.</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Pay Application Fee & Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
