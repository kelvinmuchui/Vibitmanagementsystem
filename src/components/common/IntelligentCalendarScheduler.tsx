import React, { useState, useEffect } from 'react';
import { VBITCourse, Teacher, Student } from '../../types';
import { apiFetch } from '../../utils/apiClient';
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
  X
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
  timeSlot: string;
  studentCount: number;
  status: 'Confirmed' | 'AI Optimized' | 'Pending Equipment';
  isAiSuggested?: boolean;
}

export interface SuggestedSlot {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string;
  score: number;
  reasons: string[];
  conflictWarning?: string;
  venueLab: string;
  equipment: string[];
}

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
}) => {
  const [scheduledEvents, setScheduledEvents] = useState<ScheduledLecture[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    apiFetch('/api/academics/timetables')
      .then((res) => {
        if (res.success && Array.isArray(res.timetables)) {
          setScheduledEvents(
            res.timetables.map((t: any) => ({
              id: t.id,
              courseCode: t.unitCode || t.courseCode || 'VATC-101',
              courseTitle: t.courseTitle || t.unitTitle || 'TVET Practical Session',
              lecturerName: t.lecturerName || 'Assigned Lecturer',
              venueLab: t.venueLab || t.room || LAB_FACILITIES[0].name,
              requiredEquipment: Array.isArray(t.requiredEquipment) ? t.requiredEquipment : [],
              dayOfWeek: t.dayOfWeek || 'Monday',
              timeSlot: t.timeSlot || '08:00 AM - 10:00 AM',
              studentCount: Number(t.studentCount || 30),
              status: t.status || 'Confirmed',
              isAiSuggested: Boolean(t.isAiSuggested),
            }))
          );
        }
      })
      .catch(() => {
        // fallback empty if unauthenticated
      });
  }, []);

  const [filterDay, setFilterDay] = useState<string>('All');
  const [filterLab, setFilterLab] = useState<string>('All');
  const [filterLecturer, setFilterLecturer] = useState<string>('All');

  const [selectedCourseTitle, setSelectedCourseTitle] = useState<string>(vbitCourses[0]?.title || '');
  const [selectedLecturerName, setSelectedLecturerName] = useState<string>(teachers[0]?.fullName || '');
  const [selectedLabName, setSelectedLabName] = useState<string>(LAB_FACILITIES[0].name);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([LAB_FACILITIES[0].equipment[0]]);
  const [targetStudentCount] = useState<number>(35);

  const [suggestedSlots, setSuggestedSlots] = useState<SuggestedSlot[] | null>(null);
  const [isGeneratingSlots, setIsGeneratingSlots] = useState<boolean>(false);
  const [manualAddModalOpen, setManualAddModalOpen] = useState<boolean>(false);

  const [manualCourseCode, setManualCourseCode] = useState(vbitCourses[0]?.code || '');
  const [manualCourseTitle, setManualCourseTitle] = useState(vbitCourses[0]?.title || '');
  const [manualLecturer, setManualLecturer] = useState(teachers[0]?.fullName || '');
  const [manualVenue, setManualVenue] = useState(LAB_FACILITIES[0].name);
  const [manualDay, setManualDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>('Monday');
  const [manualTime, setManualTime] = useState('08:00 AM - 10:00 AM');

  const toggleEquipmentSelection = (eqName: string) => {
    setSelectedEquipment(prev =>
      prev.includes(eqName) ? prev.filter(e => e !== eqName) : [...prev, eqName]
    );
  };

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
          const lecturerConflict = scheduledEvents.some(
            e => e.lecturerName === selectedLecturerName && e.dayOfWeek === day && e.timeSlot === time
          );
          const labConflict = scheduledEvents.some(
            e => e.venueLab === selectedLabName && e.dayOfWeek === day && e.timeSlot === time
          );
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
            conflictWarning = `Lecturer ${selectedLecturerName} already has a class in this window.`;
          } else {
            reasons.push(`Lecturer ${selectedLecturerName} has zero schedule overlap`);
          }

          if (labConflict) {
            score -= 40;
            conflictWarning = (conflictWarning ? conflictWarning + ' | ' : '') + `${selectedLabName} is reserved.`;
          } else {
            reasons.push(`${selectedLabName} is available`);
          }

          if (equipmentInUse) {
            score -= 30;
            conflictWarning = (conflictWarning ? conflictWarning + ' | ' : '') + `Selected equipment reserved in this slot.`;
          } else if (selectedEquipment.length > 0) {
            reasons.push(`Equipment (${selectedEquipment.join(', ')}) ready for calibration`);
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

      candidates.sort((a, b) => b.score - a.score);
      setSuggestedSlots(candidates.slice(0, 3));
      setIsGeneratingSlots(false);
    }, 350);
  };

  const persistSlot = async (newEvent: Omit<ScheduledLecture, 'id'>) => {
    setFeedback(null);
    try {
      const res = await apiFetch('/api/academics/timetables', {
        method: 'POST',
        body: JSON.stringify({
          unitCode: newEvent.courseCode,
          courseTitle: newEvent.courseTitle,
          lecturerName: newEvent.lecturerName,
          venueLab: newEvent.venueLab,
          requiredEquipment: newEvent.requiredEquipment,
          dayOfWeek: newEvent.dayOfWeek,
          timeSlot: newEvent.timeSlot,
          studentCount: newEvent.studentCount,
          status: newEvent.status,
          isAiSuggested: newEvent.isAiSuggested,
        }),
      });
      if (res.success && res.timetable) {
        const saved: ScheduledLecture = {
          ...newEvent,
          id: res.timetable.id,
        };
        setScheduledEvents(prev => [...prev, saved]);
        setFeedback({
          type: 'success',
          text: `Scheduled ${newEvent.courseTitle} (${newEvent.dayOfWeek} @ ${newEvent.timeSlot}) in VATC Master Timetable.`
        });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save timetable slot.' });
    }
  };

  const handleBookSuggestedSlot = (slot: SuggestedSlot) => {
    const courseObj = vbitCourses.find(c => c.title === selectedCourseTitle);
    persistSlot({
      courseCode: courseObj?.code || 'CBET-300',
      courseTitle: selectedCourseTitle || 'VATC Practical Session',
      lecturerName: selectedLecturerName,
      venueLab: slot.venueLab,
      requiredEquipment: slot.equipment,
      dayOfWeek: slot.dayOfWeek,
      timeSlot: slot.timeSlot,
      studentCount: targetStudentCount,
      status: 'AI Optimized',
      isAiSuggested: true
    });
  };

  const handleRemoveEvent = (id: string) => {
    setScheduledEvents(prev => prev.filter(e => e.id !== id));
    setFeedback({ type: 'success', text: 'Removed slot from active view.' });
  };

  const handleManualAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistSlot({
      courseCode: manualCourseCode,
      courseTitle: manualCourseTitle,
      lecturerName: manualLecturer,
      venueLab: manualVenue,
      requiredEquipment: ['General Lab Tools'],
      dayOfWeek: manualDay,
      timeSlot: manualTime,
      studentCount: 30,
      status: 'Confirmed'
    });
    setManualAddModalOpen(false);
  };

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
    <div className="space-y-6">
      <div className="p-5 bg-gradient-to-r from-[#4A2C11] via-slate-900 to-emerald-950 text-white rounded-2xl border border-amber-900/50 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
            <Zap className="w-4 h-4" />
            <span>VATC Academic Timetable Engine</span>
          </div>
          <h2 className="text-xl font-black text-white mt-0.5 tracking-tight">
            Intelligent Lecture & Laboratory Slot Finder
          </h2>
          <p className="text-xs text-amber-200/80 mt-1 max-w-2xl">
            Calculates zero-conflict laboratory windows across VATC workshops, cupping labs, and lecturer assignments.
          </p>
        </div>

        <button
          onClick={() => setManualAddModalOpen(true)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 border border-amber-300"
        >
          <Plus className="w-4 h-4" />
          <span>Manual Schedule Entry</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Smart Slot Finder */}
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
                Select VATC course parameters to evaluate zero-conflict laboratory windows
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Select VATC Course / Unit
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

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Required Laboratory Equipment:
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

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateSlots}
            disabled={isGeneratingSlots}
            className="px-6 py-3 bg-[#2E7D32] hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{isGeneratingSlots ? 'Checking Schedule Constraints...' : 'Find Zero-Conflict Slots'}</span>
          </button>
        </div>

        {suggestedSlots && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Recommended Slots</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestedSlots.map((slot, index) => (
                <div
                  key={slot.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                    index === 0
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 shadow-md'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-slate-100 flex items-center space-x-1">
                        <CalendarIcon className="w-3.5 h-3.5 text-amber-500" />
                        <span>{slot.dayOfWeek}</span>
                      </span>
                      <span className="px-2.5 py-0.5 font-black text-[11px] rounded-full bg-emerald-600 text-white">
                        {slot.score}% FIT
                      </span>
                    </div>

                    <div className="font-mono text-sm font-black text-slate-800 dark:text-slate-100 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{slot.timeSlot}</span>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-1">
                      {slot.reasons.map((r, i) => (
                        <div key={i} className="flex items-start space-x-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </div>
                      ))}
                      {slot.conflictWarning && (
                        <div className="p-2 bg-rose-100 text-rose-800 rounded-lg text-[10px] font-bold">
                          {slot.conflictWarning}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleBookSuggestedSlot(slot)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                  >
                    <span>Book & Persist Slot</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Master Timetable */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5 text-[#2E7D32] dark:text-emerald-400" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
              VATC Master Timetable & Lab Reservations ({filteredEvents.length} Sessions)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center space-x-1 text-slate-500 font-bold">
              <Filter className="w-3.5 h-3.5" />
              <span>Filters:</span>
            </div>

            <select
              value={filterDay}
              onChange={e => setFilterDay(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold"
            >
              <option value="All">All Days</option>
              {daysList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={filterLab}
              onChange={e => setFilterLab(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold max-w-[160px] truncate"
            >
              <option value="All">All Labs / Venues</option>
              {LAB_FACILITIES.map(l => (
                <option key={l.name} value={l.name}>{l.name}</option>
              ))}
            </select>

            <select
              value={filterLecturer}
              onChange={e => setFilterLecturer(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold max-w-[150px] truncate"
            >
              <option value="All">All Lecturers</option>
              {teachers.map(t => (
                <option key={t.id} value={t.fullName}>{t.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvents.length === 0 ? (
            <div className="col-span-full py-10 text-center text-slate-400 space-y-2">
              <Info className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">No scheduled lectures yet. Use the Slot Finder or Manual Entry to schedule sessions.</p>
            </div>
          ) : (
            filteredEvents.map(ev => (
              <div
                key={ev.id}
                className="p-4 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] rounded-lg">
                    {ev.courseCode}
                  </span>
                  <button
                    onClick={() => handleRemoveEvent(ev.id)}
                    className="text-slate-400 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Hide Slot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Saved in DB</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {manualAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-sm text-slate-900 dark:text-slate-100">Manual Schedule Entry</h3>
              <button onClick={() => setManualAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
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
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Day of Week</label>
                  <select
                    value={manualDay}
                    onChange={e => setManualDay(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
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
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Lecturer</label>
                <select
                  value={manualLecturer}
                  onChange={e => setManualLecturer(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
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
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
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
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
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
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md mt-2"
              >
                Save Slot to Database
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
