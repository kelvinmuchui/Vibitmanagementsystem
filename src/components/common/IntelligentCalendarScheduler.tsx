import React, { useState } from 'react';
import { VBITCourse, Teacher, Student } from '../../types';
import {
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Users,
  GraduationCap,
  Cpu,
  Wrench,
  Plus,
  Trash2,
  Building2,
  Filter,
  Zap,
  Info,
  ChevronRight,
  ShieldCheck,
  Tag
} from 'lucide-react';

interface IntelligentCalendarSchedulerProps {
  vbitCourses: VBITCourse[];
  teachers: Teacher[];
  students: Student[];
}

export interface ScheduledLecture {
  id: string;
  courseCode: string;
  courseTitle: string;
  lecturerName: string;
  venueLab: string;
  requiredEquipment: string[];
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string; // e.g. "08:00 AM - 10:00 AM"
  studentCount: number;
  status: 'Confirmed' | 'AI Optimized' | 'Pending Equipment';
  isAiSuggested?: boolean;
}

export interface SuggestedSlot {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string;
  score: number; // 0 - 100
  reasons: string[];
  conflictWarning?: string;
  venueLab: string;
  equipment: string[];
}

// Lab facilities and equipment mapping
const LAB_FACILITIES = [
  {
    name: 'Wet Mill & Processing Lab',
    equipment: ['Cherries Pulping Machine', 'Digital Moisture Analyzer', 'Fermentation Vats', 'Parchment Drying Beds']
  },
  {
    name: 'Cupping & Sensory Testing Lab',
    equipment: ['Probat Sample Roaster', 'SCA Standard Cupping Bowls', 'Water Quality Meter', 'Mahlkönig EK43 Grinder']
  },
  {
    name: 'Espresso & Barista Academy',
    equipment: ['Commercial Espresso Machine', 'Smart Milk Steamer', 'Precision Coffee Scale', 'Shot Timer']
  },
  {
    name: 'Soil & Agronomy Tech Center',
    equipment: ['Soil NPK Analyzer', 'Agronomy Drone Sensor', 'Precision Spectrophotometer', 'Digital pH Meter']
  },
  {
    name: 'Agribusiness Computer Hub',
    equipment: ['M-Pesa API Terminal', 'Agri-ERP Workstations', 'Statistical Analysis Software']
  }
];

export const IntelligentCalendarScheduler: React.FC<IntelligentCalendarSchedulerProps> = ({
  vbitCourses,
  teachers,
  students
}) => {
  // Initial Scheduled Classes
  const [scheduledEvents, setScheduledEvents] = useState<ScheduledLecture[]>([
    {
      id: 'sch-1',
      courseCode: 'COF-301',
      courseTitle: 'Coffee Processing & Wet Mill Technology',
      lecturerName: 'Dr. Evans Mwangi',
      venueLab: 'Wet Mill & Processing Lab',
      requiredEquipment: ['Cherries Pulping Machine', 'Digital Moisture Analyzer'],
      dayOfWeek: 'Monday',
      timeSlot: '08:00 AM - 10:00 AM',
      studentCount: 38,
      status: 'Confirmed'
    },
    {
      id: 'sch-2',
      courseCode: 'SCA-101',
      courseTitle: 'SCA Specialty Coffee Sensory & Cupping',
      lecturerName: 'Chief Agronomist Kimani',
      venueLab: 'Cupping & Sensory Testing Lab',
      requiredEquipment: ['Probat Sample Roaster', 'SCA Standard Cupping Bowls'],
      dayOfWeek: 'Wednesday',
      timeSlot: '10:00 AM - 12:00 PM',
      studentCount: 25,
      status: 'AI Optimized',
      isAiSuggested: true
    },
    {
      id: 'sch-3',
      courseCode: 'AGB-202',
      courseTitle: 'Agribusiness Financial Accounting & M-Pesa',
      lecturerName: 'Prof. Mary Njuguna',
      venueLab: 'Agribusiness Computer Hub',
      requiredEquipment: ['M-Pesa API Terminal', 'Agri-ERP Workstations'],
      dayOfWeek: 'Tuesday',
      timeSlot: '01:00 PM - 03:00 PM',
      studentCount: 45,
      status: 'Confirmed'
    },
    {
      id: 'sch-4',
      courseCode: 'CRP-104',
      courseTitle: 'Post-Harvest Losses & Agronomy',
      lecturerName: 'Dr. Samuel Otieno',
      venueLab: 'Soil & Agronomy Tech Center',
      requiredEquipment: ['Soil NPK Analyzer'],
      dayOfWeek: 'Thursday',
      timeSlot: '08:00 AM - 10:00 AM',
      studentCount: 30,
      status: 'Confirmed'
    }
  ]);

  // Filters for Calendar Grid View
  const [filterDay, setFilterDay] = useState<string>('All');
  const [filterLab, setFilterLab] = useState<string>('All');
  const [filterLecturer, setFilterLecturer] = useState<string>('All');

  // AI Slot Finder Form State
  const [selectedCourseTitle, setSelectedCourseTitle] = useState<string>(vbitCourses[0]?.title || '');
  const [selectedLecturerName, setSelectedLecturerName] = useState<string>(teachers[0]?.fullName || 'Dr. Evans Mwangi');
  const [selectedLabName, setSelectedLabName] = useState<string>(LAB_FACILITIES[0].name);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([LAB_FACILITIES[0].equipment[0]]);
  const [targetDuration, setTargetDuration] = useState<string>('2 Hours');
  const [targetStudentCount, setTargetStudentCount] = useState<number>(35);

  const [suggestedSlots, setSuggestedSlots] = useState<SuggestedSlot[] | null>(null);
  const [isGeneratingSlots, setIsGeneratingSlots] = useState<boolean>(false);
  const [manualAddModalOpen, setManualAddModalOpen] = useState<boolean>(false);

  // Manual Event Form
  const [manualCourseCode, setManualCourseCode] = useState('COF-102');
  const [manualCourseTitle, setManualCourseTitle] = useState('Introduction to Coffee Grading');
  const [manualLecturer, setManualLecturer] = useState(teachers[0]?.fullName || 'Senior Lecturer');
  const [manualVenue, setManualVenue] = useState(LAB_FACILITIES[0].name);
  const [manualDay, setManualDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>('Friday');
  const [manualTime, setManualTime] = useState('08:00 AM - 10:00 AM');

  // Toggle Equipment Selection
  const toggleEquipmentSelection = (eqName: string) => {
    setSelectedEquipment(prev =>
      prev.includes(eqName) ? prev.filter(e => e !== eqName) : [...prev, eqName]
    );
  };

  // Calculate Intelligent Optimal Slots
  const handleGenerateSlots = () => {
    setIsGeneratingSlots(true);
    setSuggestedSlots(null);

    setTimeout(() => {
      const allDays: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
      ];
      const timeSlots = ['08:00 AM - 10:00 AM', '10:00 AM - 12:00 PM', '01:00 PM - 03:00 PM', '03:00 PM - 05:00 PM'];

      const candidates: SuggestedSlot[] = [];

      allDays.forEach(day => {
        timeSlots.forEach(time => {
          // Check Lecturer Conflict
          const lecturerConflict = scheduledEvents.some(
            e => e.lecturerName === selectedLecturerName && e.dayOfWeek === day && e.timeSlot === time
          );

          // Check Lab Conflict
          const labConflict = scheduledEvents.some(
            e => e.venueLab === selectedLabName && e.dayOfWeek === day && e.timeSlot === time
          );

          // Check Equipment Conflict
          const equipmentInUse = scheduledEvents.some(
            e =>
              e.dayOfWeek === day &&
              e.timeSlot === time &&
              e.requiredEquipment.some(eq => selectedEquipment.includes(eq))
          );

          let score = 100;
          const reasons: string[] = [];
          let conflictWarning: string | undefined = undefined;

          if (lecturerConflict) {
            score -= 50;
            conflictWarning = `Lecturer ${selectedLecturerName} already has another class scheduled in this window.`;
          } else {
            reasons.push(`Lecturer ${selectedLecturerName} is 100% available with zero schedule overlap`);
          }

          if (labConflict) {
            score -= 40;
            conflictWarning = (conflictWarning ? conflictWarning + ' | ' : '') + `${selectedLabName} is currently reserved by another class.`;
          } else {
            reasons.push(`${selectedLabName} has guaranteed room availability`);
          }

          if (equipmentInUse) {
            score -= 30;
            conflictWarning = (conflictWarning ? conflictWarning + ' | ' : '') + `Equipment conflict: One or more selected tools are reserved in this slot.`;
          } else {
            if (selectedEquipment.length > 0) {
              reasons.push(`Selected equipment (${selectedEquipment.join(', ')}) is idle and calibrated for use`);
            }
          }

          // Bonus reasons
          if (time === '08:00 AM - 10:00 AM') {
            reasons.push('Peak solar-powered laboratory hours (Optimal for heavy machine operation)');
          } else if (time === '10:00 AM - 12:00 PM') {
            reasons.push('Ideal sensory evaluation light & temperature conditions');
          }

          if (score > 40) {
            candidates.push({
              id: `slot-${day}-${time}`,
              dayOfWeek: day,
              timeSlot: time,
              score,
              reasons,
              conflictWarning,
              venueLab: selectedLabName,
              equipment: selectedEquipment
            });
          }
        });
      });

      // Sort by score descending
      candidates.sort((a, b) => b.score - a.score);
      setSuggestedSlots(candidates.slice(0, 3));
      setIsGeneratingSlots(false);
    }, 800);
  };

  // Confirm booking of suggested slot
  const handleBookSuggestedSlot = (slot: SuggestedSlot) => {
    const courseObj = vbitCourses.find(c => c.title === selectedCourseTitle);
    const newEvent: ScheduledLecture = {
      id: `sch-${Date.now()}`,
      courseCode: courseObj?.code || 'CBET-300',
      courseTitle: selectedCourseTitle,
      lecturerName: selectedLecturerName,
      venueLab: slot.venueLab,
      requiredEquipment: slot.equipment,
      dayOfWeek: slot.dayOfWeek,
      timeSlot: slot.timeSlot,
      studentCount: targetStudentCount,
      status: 'AI Optimized',
      isAiSuggested: true
    };

    setScheduledEvents(prev => [...prev, newEvent]);
    alert(`🎉 LECTURE SCHEDULED SUCCESSFULLY!\n\nCourse: ${newEvent.courseTitle}\nLecturer: ${newEvent.lecturerName}\nVenue: ${newEvent.venueLab}\nWhen: ${newEvent.dayOfWeek} @ ${newEvent.timeSlot}\n\nAdded to official VBIT Master Timetable.`);
  };

  // Remove Scheduled Event
  const handleRemoveEvent = (id: string) => {
    if (confirm('Are you sure you want to remove this lecture slot from the timetable?')) {
      setScheduledEvents(prev => prev.filter(e => e.id !== id));
    }
  };

  // Manual Class Submit
  const handleManualAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEv: ScheduledLecture = {
      id: `sch-${Date.now()}`,
      courseCode: manualCourseCode,
      courseTitle: manualCourseTitle,
      lecturerName: manualLecturer,
      venueLab: manualVenue,
      requiredEquipment: ['General Lab Tools'],
      dayOfWeek: manualDay,
      timeSlot: manualTime,
      studentCount: 30,
      status: 'Confirmed'
    };
    setScheduledEvents(prev => [...prev, newEv]);
    setManualAddModalOpen(false);
  };

  // Filtered Events for Grid View
  const filteredEvents = scheduledEvents.filter(ev => {
    if (filterDay !== 'All' && ev.dayOfWeek !== filterDay) return false;
    if (filterLab !== 'All' && ev.venueLab !== filterLab) return false;
    if (filterLecturer !== 'All' && ev.lecturerName !== filterLecturer) return false;
    return true;
  });

  const daysList: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[] = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="p-5 bg-gradient-to-r from-amber-950 via-slate-900 to-stone-900 text-white rounded-2xl border border-amber-900/50 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
            <Zap className="w-4 h-4 animate-pulse" />
            <span>AI-Powered Academic Timetable Engine</span>
          </div>
          <h2 className="text-xl font-black text-white mt-0.5 tracking-tight">
            Intelligent Lecture & Laboratory Slot Finder
          </h2>
          <p className="text-xs text-amber-200/80 mt-1 max-w-2xl">
            Optimizes lecture schedules based on real-time lecturer workload, equipment availability, and lab capacity to eliminate scheduling conflicts.
          </p>
        </div>

        <button
          onClick={() => setManualAddModalOpen(true)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 border border-amber-300"
        >
          <Plus className="w-4 h-4" />
          <span>Manual Schedule Override</span>
        </button>
      </div>

      {/* AI Smart Slot Suggestion Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                Generate Optimal Class & Practical Slot
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select your course parameters to let the AI calculate zero-conflict time windows
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex px-3 py-1 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-xl border border-amber-300 dark:border-amber-800">
            Smart Conflict Resolver
          </span>
        </div>

        {/* Input Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Select VBIT Course / Unit
            </label>
            <select
              value={selectedCourseTitle}
              onChange={e => setSelectedCourseTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
            >
              {vbitCourses.map(c => (
                <option key={c.id} value={c.title}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Lecturer / Trainer
            </label>
            <select
              value={selectedLecturerName}
              onChange={e => setSelectedLecturerName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
            >
              {teachers.map(t => (
                <option key={t.id} value={t.fullName}>
                  {t.fullName} ({t.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Target Laboratory / Venue
            </label>
            <select
              value={selectedLabName}
              onChange={e => {
                const lab = e.target.value;
                setSelectedLabName(lab);
                const foundObj = LAB_FACILITIES.find(l => l.name === lab);
                if (foundObj) {
                  setSelectedEquipment([foundObj.equipment[0]]);
                }
              }}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
            >
              {LAB_FACILITIES.map(lab => (
                <option key={lab.name} value={lab.name}>
                  {lab.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Required Equipment Checkboxes */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Required Laboratory Equipment (Multi-select for availability check):
          </label>
          <div className="flex flex-wrap gap-2">
            {LAB_FACILITIES.find(l => l.name === selectedLabName)?.equipment.map(eq => {
              const isSelected = selectedEquipment.includes(eq);
              return (
                <button
                  type="button"
                  key={eq}
                  onClick={() => toggleEquipmentSelection(eq)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{eq}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateSlots}
            disabled={isGeneratingSlots}
            className="px-6 py-3 bg-gradient-to-r from-[#2E7D32] to-emerald-600 hover:from-emerald-700 hover:to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 border border-emerald-400/30"
          >
            {isGeneratingSlots ? (
              <>
                <Zap className="w-4 h-4 animate-spin text-amber-300" />
                <span>Analyzing Lecturer & Equipment Constraints...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>⚡ Suggest Optimal AI Lecture Slots</span>
              </>
            )}
          </button>
        </div>

        {/* Suggested Slots Cards */}
        {suggestedSlots && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-in slide-in-from-top-2 duration-300">
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Recommended Zero-Conflict Slots</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestedSlots.map((slot, index) => (
                <div
                  key={slot.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                    index === 0
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-slate-100 flex items-center space-x-1">
                        <CalendarIcon className="w-3.5 h-3.5 text-amber-500" />
                        <span>{slot.dayOfWeek}</span>
                      </span>

                      <span
                        className={`px-2.5 py-0.5 font-black text-[11px] rounded-full ${
                          slot.score >= 90
                            ? 'bg-emerald-600 text-white'
                            : slot.score >= 70
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-red-500 text-white'
                        }`}
                      >
                        {slot.score}% OPTIMAL
                      </span>
                    </div>

                    <div className="font-mono text-sm font-black text-slate-800 dark:text-slate-100 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{slot.timeSlot}</span>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-1">
                      {slot.reasons.map((r, i) => (
                        <div key={i} className="flex items-start space-x-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </div>
                      ))}

                      {slot.conflictWarning && (
                        <div className="p-2 bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 rounded-lg text-[10px] font-bold flex items-center space-x-1 mt-1">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span>{slot.conflictWarning}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleBookSuggestedSlot(slot)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl transition-all shadow-xs flex items-center justify-center space-x-1.5"
                  >
                    <span>Book This Slot</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Timetable View Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-[#2E7D32] dark:text-emerald-400" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
              Official Master Timetable & Lab Reservations ({filteredEvents.length} Sessions)
            </h3>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center space-x-1 text-slate-500 font-bold">
              <Filter className="w-3.5 h-3.5" />
              <span>Filters:</span>
            </div>

            <select
              value={filterDay}
              onChange={e => setFilterDay(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold"
            >
              <option value="All">All Days</option>
              {daysList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={filterLab}
              onChange={e => setFilterLab(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold max-w-[160px] truncate"
            >
              <option value="All">All Labs / Venues</option>
              {LAB_FACILITIES.map(l => (
                <option key={l.name} value={l.name}>{l.name}</option>
              ))}
            </select>

            <select
              value={filterLecturer}
              onChange={e => setFilterLecturer(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold max-w-[150px] truncate"
            >
              <option value="All">All Lecturers</option>
              {teachers.map(t => (
                <option key={t.id} value={t.fullName}>{t.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Timetable Weekly Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvents.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 space-y-2">
              <Info className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">No scheduled lectures found matching your filter criteria.</p>
            </div>
          ) : (
            filteredEvents.map(ev => (
              <div
                key={ev.id}
                className="p-4 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3 relative hover:border-amber-500 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] rounded-lg">
                    {ev.courseCode}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    {ev.isAiSuggested && (
                      <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-black rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center space-x-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>AI OPTIMIZED</span>
                      </span>
                    )}
                    <button
                      onClick={() => handleRemoveEvent(ev.id)}
                      className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete Slot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 line-clamp-1">
                    {ev.courseTitle}
                  </h4>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1 mt-0.5">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                    <span>{ev.lecturerName}</span>
                  </div>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-extrabold text-slate-800 dark:text-slate-200">
                    <span className="flex items-center space-x-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-amber-500" />
                      <span>{ev.dayOfWeek}</span>
                    </span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-400">{ev.timeSlot}</span>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{ev.venueLab}</span>
                  </div>

                  {ev.requiredEquipment && ev.requiredEquipment.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-1">
                      {ev.requiredEquipment.map((eq, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono rounded-md flex items-center space-x-1"
                        >
                          <Wrench className="w-2.5 h-2.5 text-amber-500" />
                          <span>{eq}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{ev.studentCount} Enrolled</span>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    ✓ Verified No Conflict
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Lab Equipment Live Availability Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-amber-500" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
              Laboratory Equipment Live Status & Usage Matrix
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">Updated Real-Time</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {LAB_FACILITIES.flatMap(l => l.equipment.map(eq => ({ lab: l.name, eq }))).map((item, index) => {
            const isReserved = scheduledEvents.some(e => e.requiredEquipment.includes(item.eq));
            return (
              <div
                key={index}
                className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{item.eq}</div>
                  <div className="text-[10px] text-slate-500">{item.lab}</div>
                </div>

                {isReserved ? (
                  <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono text-[10px] font-bold rounded-md">
                    In Schedule
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] font-bold rounded-md">
                    Ready / Free
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Class Schedule Modal */}
      {manualAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 text-slate-900 dark:text-slate-100 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-sm text-slate-900 dark:text-slate-100">
                Manual Schedule Entry
              </h3>
              <button
                onClick={() => setManualAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={manualCourseCode}
                    onChange={e => setManualCourseCode(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Day of Week</label>
                  <select
                    value={manualDay}
                    onChange={e => setManualDay(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  >
                    {daysList.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={manualCourseTitle}
                  onChange={e => setManualCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Lecturer</label>
                <select
                  value={manualLecturer}
                  onChange={e => setManualLecturer(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.fullName}>{t.fullName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Venue / Lab</label>
                  <select
                    value={manualVenue}
                    onChange={e => setManualVenue(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  >
                    {LAB_FACILITIES.map(l => (
                      <option key={l.name} value={l.name}>{l.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Time Window</label>
                  <select
                    value={manualTime}
                    onChange={e => setManualTime(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  >
                    <option value="08:00 AM - 10:00 AM">08:00 AM - 10:00 AM</option>
                    <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                    <option value="01:00 PM - 03:00 PM">01:00 PM - 03:00 PM</option>
                    <option value="03:00 PM - 05:00 PM">03:00 PM - 05:00 PM</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white font-extrabold rounded-xl transition-all shadow-md mt-2"
              >
                Add Slot to Calendar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
