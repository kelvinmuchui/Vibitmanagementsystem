import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../services/persistenceAdapter';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
  validateBody,
} from '../../middleware/authMiddleware';

const router = Router();

const courseBaseSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2),
  title: z.string().min(2),
  department: z.string().optional(),
  cbetLevel: z.string().optional(),
  duration: z.string().min(2),
  tuitionFee: z.number().min(0),
  materialsFee: z.number().min(0),
  description: z.string(),
  assignedTeachers: z.array(z.string()),
  requirements: z.array(z.string()),
});

const courseSchema = courseBaseSchema.extend({
  materialsFee: z.number().min(0).default(0),
  description: z.string().default(''),
  assignedTeachers: z.array(z.string()).default([]),
  requirements: z.array(z.string()).default([]),
});

const updateCourseSchema = courseBaseSchema.partial();

const teacherBaseSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string(),
  department: z.string().min(2),
  qualification: z.string(),
  assignedCourses: z.array(z.string()),
  status: z.enum(['Active', 'On Leave']),
  joinedDate: z.string().optional(),
});

const teacherSchema = teacherBaseSchema.extend({
  phone: z.string().default(''),
  qualification: z.string().default('TVET Certified Trainer'),
  assignedCourses: z.array(z.string()).default([]),
  status: z.enum(['Active', 'On Leave']).default('Active'),
});

const updateTeacherSchema = teacherBaseSchema.partial();

const unitBaseSchema = z.object({
  id: z.string().optional(),
  unitCode: z.string().min(2),
  title: z.string().min(2),
  courseCode: z.string().min(2),
  cbetLevel: z.string(),
  creditHours: z.number().min(1),
  catMax: z.number().min(0),
  practicalMax: z.number().min(0),
  examMax: z.number().min(0),
  passThreshold: z.number().min(1).max(100),
});

const unitSchema = unitBaseSchema.extend({
  cbetLevel: z.string().default('Level 6 (Diploma)'),
  creditHours: z.number().min(1).default(40),
  catMax: z.number().min(0).default(30),
  practicalMax: z.number().min(0).default(40),
  examMax: z.number().min(0).default(30),
  passThreshold: z.number().min(1).max(100).default(50),
});

const updateUnitSchema = unitBaseSchema.partial();

const examResultBaseSchema = z.object({
  id: z.string().optional(),
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  regNo: z.string().min(1),
  unitCode: z.string().min(1),
  unitTitle: z.string().min(1),
  cbetLevel: z.string(),
  catScore: z.number().min(0),
  practicalScore: z.number().min(0),
  finalExamScore: z.number().min(0),
  attemptNumber: z.number().min(1),
  assessorFeedback: z.string().optional(),
  status: z.enum(['Draft', 'Approved', 'Published']),
});

const examResultSchema = examResultBaseSchema.extend({
  cbetLevel: z.string().default('Level 6 (Diploma)'),
  attemptNumber: z.number().min(1).default(1),
  status: z.enum(['Draft', 'Approved', 'Published']).default('Published'),
});

const updateExamResultSchema = examResultBaseSchema.partial();

// Helper: Check if lecturer is authorized for a course
async function isLecturerAuthorizedForCourse(
  user: AuthenticatedRequest['authUser'],
  courseTitle: string
): Promise<boolean> {
  if (!user) return false;
  if (['Super Admin', 'Principal', 'Deputy Principal', 'Academic Registrar', 'Head of Department', 'Exam Officer'].includes(user.role)) {
    return true;
  }
  if (user.role === 'Trainer / Lecturer') {
    const teacher = await db.findOne('teachers', { email: user.email.toLowerCase() });
    if (teacher?.assignedCourses?.some((c: string) => c.toLowerCase() === courseTitle.toLowerCase())) {
      return true;
    }
    const course = await db.findOne('courses', { title: courseTitle });
    if (course?.assignedTeachers?.some((t: string) => t.toLowerCase().includes(user.name.toLowerCase()))) {
      return true;
    }
    return false;
  }
  return false;
}

// Helper: Enrolled courses for a student user
async function getStudentEnrolledCourseTitles(user: AuthenticatedRequest['authUser']): Promise<string[]> {
  if (!user) return [];
  const students = await db.list('students');
  const match = students.find(
    (s) =>
      s.userId === user.sub ||
      s.email?.toLowerCase() === user.email.toLowerCase() ||
      (user.studentRegNo && s.regNo === user.studentRegNo)
  );
  if (!match) return [];
  const list = Array.isArray(match.assignedCourses) ? [...match.assignedCourses] : [];
  if (match.program && !list.includes(match.program)) list.push(match.program);
  return list;
}

// Courses
router.get('/courses', requireAuth, async (_req, res) => {
  const courses = await db.list('courses');
  return res.json({ success: true, courses });
});

router.post('/courses', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(courseSchema), async (req: AuthenticatedRequest, res) => {
  const data = req.body;
  const totalFee = data.tuitionFee + (data.materialsFee || 0);
  const id = data.id || `crs-${Date.now()}`;
  const course = await db.upsert('courses', { id }, { ...data, id, totalFee });
  await recordAuditLog(req, `Saved course ${course.code} - ${course.title}`, 'Academic & CBET');
  return res.status(201).json({ success: true, course });
});

router.put('/courses/:id', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(updateCourseSchema), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('courses', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Course not found' });
  const updates = { ...req.body } as Record<string, any>;
  delete updates.id;
  const tuitionFee = updates.tuitionFee ?? existing.tuitionFee ?? 0;
  const materialsFee = updates.materialsFee ?? existing.materialsFee ?? 0;
  updates.totalFee = tuitionFee + materialsFee;
  const course = await db.updateById('courses', existing.id, updates);
  await recordAuditLog(req, `Updated course ${course.code} - ${course.title}`, 'Academic & CBET');
  return res.json({ success: true, course });
});

router.delete('/courses/:id', requireAuth, requirePermission('academic-cbet', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('courses', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Course not found' });
  await db.deleteById('courses', existing.id);
  await recordAuditLog(req, `Deleted course ${existing.code} - ${existing.title}`, 'Academic & CBET');
  return res.json({ success: true, message: `Course ${existing.title} deleted.` });
});

// Departments
router.get('/departments', requireAuth, async (_req, res) => {
  const departments = await db.list('departments');
  return res.json({ success: true, departments });
});

router.post('/departments', requireAuth, requirePermission('academic-cbet', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { code, name, headOfDepartment, description } = req.body;
  if (!code || !name) return res.status(400).json({ success: false, message: 'Department code and name are required' });
  const dept = await db.upsert('departments', { code }, {
    id: `dept-${Date.now()}`,
    code: code.toUpperCase(),
    name,
    headOfDepartment: headOfDepartment || '',
    description: description || '',
  });
  await recordAuditLog(req, `Saved department ${dept.name}`, 'Academic & CBET');
  return res.status(201).json({ success: true, department: dept });
});

router.delete('/departments/:id', requireAuth, requirePermission('academic-cbet', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('departments', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Department not found' });
  await db.deleteById('departments', existing.id);
  await recordAuditLog(req, `Deleted department ${existing.name}`, 'Academic & CBET');
  return res.json({ success: true, message: `Department ${existing.name} deleted.` });
});

// Configurable CBET Units
router.get('/units', requireAuth, async (_req, res) => {
  const units = await db.list('units');
  return res.json({ success: true, units });
});

router.post('/units', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(unitSchema), async (req: AuthenticatedRequest, res) => {
  const d = req.body;
  if (d.catMax + d.practicalMax + d.examMax !== 100) {
    return res.status(400).json({
      success: false,
      message: 'Assessment component weights (CAT + Practical + Final Exam) must total 100.',
    });
  }
  const unit = await db.upsert('units', { unitCode: d.unitCode }, {
    id: d.id || `unit-${Date.now()}`,
    ...d,
  });
  await recordAuditLog(req, `Configured CBET unit ${unit.unitCode}`, 'Academic & CBET');
  return res.status(201).json({ success: true, unit });
});

router.put('/units/:id', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(updateUnitSchema), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('units', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'CBET unit not found' });
  const catMax = req.body.catMax ?? existing.catMax;
  const practicalMax = req.body.practicalMax ?? existing.practicalMax;
  const examMax = req.body.examMax ?? existing.examMax;
  if (catMax + practicalMax + examMax !== 100) {
    return res.status(400).json({
      success: false,
      message: 'Assessment component weights (CAT + Practical + Final Exam) must total 100.',
    });
  }
  const updates = { ...req.body } as Record<string, any>;
  delete updates.id;
  const unit = await db.updateById('units', existing.id, updates);
  await recordAuditLog(req, `Updated CBET unit ${unit.unitCode}`, 'Academic & CBET');
  return res.json({ success: true, unit });
});

router.delete('/units/:id', requireAuth, requirePermission('academic-cbet', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('units', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'CBET unit not found' });
  await db.deleteById('units', existing.id);
  await recordAuditLog(req, `Deleted CBET unit ${existing.unitCode}`, 'Academic & CBET');
  return res.json({ success: true, message: `Unit ${existing.unitCode} deleted.` });
});

// Teachers / Lecturers
router.get('/teachers', requireAuth, async (req, res) => {
  const search = String(req.query.search || '');
  const result = await db.queryPaginated('teachers', {
    search,
    searchFields: ['fullName', 'email', 'department', 'qualification'],
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 100),
  });
  return res.json({ success: true, teachers: result.items, count: result.total });
});

router.post('/teachers', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(teacherSchema), async (req: AuthenticatedRequest, res) => {
  const d = req.body;
  const email = d.email.toLowerCase().trim();
  const id = d.id || `tch-${Date.now()}`;
  const teacher = await db.upsert('teachers', { email }, {
    ...d,
    id,
    email,
    joinedDate: d.joinedDate || new Date().toISOString().slice(0, 10),
  });
  await recordAuditLog(req, `Saved trainer/lecturer ${teacher.fullName}`, 'HR & Faculty');
  return res.status(201).json({ success: true, teacher });
});

router.put('/teachers/:id', requireAuth, requirePermission('academic-cbet', 'canEdit'), validateBody(updateTeacherSchema), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('teachers', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Teacher not found' });
  const updates = { ...req.body } as Record<string, any>;
  delete updates.id;
  if (updates.email) updates.email = String(updates.email).toLowerCase().trim();
  const updated = await db.updateById('teachers', existing.id, updates);
  await recordAuditLog(req, `Updated trainer/lecturer ${updated.fullName}`, 'HR & Faculty');
  return res.json({ success: true, teacher: updated });
});

router.put('/teachers/:id/courses', requireAuth, requirePermission('academic-cbet', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const assignedCourses = Array.isArray(req.body.assignedCourses) ? req.body.assignedCourses : [];
  const updated = await db.updateById('teachers', req.params.id, { assignedCourses });
  if (!updated) return res.status(404).json({ success: false, message: 'Teacher not found' });
  await recordAuditLog(req, `Updated assigned courses for ${updated.fullName}`, 'HR & Faculty');
  return res.json({ success: true, teacher: updated });
});

router.delete('/teachers/:id', requireAuth, requirePermission('academic-cbet', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('teachers', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Teacher not found' });
  await db.deleteById('teachers', existing.id);
  await recordAuditLog(req, `Deleted trainer/lecturer ${existing.fullName}`, 'HR & Faculty');
  return res.json({ success: true, message: `Trainer ${existing.fullName} deleted.` });
});

// Timetables
router.get('/timetables', requireAuth, async (_req, res) => {
  const timetables = await db.list('timetables');
  return res.json({ success: true, timetables });
});

router.post('/timetables', requireAuth, requirePermission('academic-cbet', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const slot = await db.insert('timetables', {
    id: `tt-${Date.now()}`,
    ...req.body,
  });
  await recordAuditLog(req, `Created timetable slot ${slot.unitCode} (${slot.dayOfWeek})`, 'Academic & CBET');
  return res.status(201).json({ success: true, timetable: slot });
});

router.delete('/timetables/:id', requireAuth, requirePermission('academic-cbet', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('timetables', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Timetable slot not found' });
  await db.deleteById('timetables', existing.id);
  await recordAuditLog(req, `Deleted timetable slot ${existing.unitCode || existing.id}`, 'Academic & CBET');
  return res.json({ success: true, message: 'Timetable slot deleted.' });
});

// LMS Notes (Course-Scoped Access!)
router.get('/lms/notes', requireAuth, requirePermission('lms', 'canView'), async (req: AuthenticatedRequest, res) => {
  let notes = await db.list('courseNotes');
  if (req.authUser?.role === 'Student') {
    const enrolled = await getStudentEnrolledCourseTitles(req.authUser);
    notes = notes.filter((n) =>
      enrolled.some((c) => c.toLowerCase() === String(n.courseTitle).toLowerCase())
    );
  }
  return res.json({ success: true, courseNotes: notes });
});

router.post('/lms/notes', requireAuth, requirePermission('lms', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { courseTitle, title, moduleTopic, content, fileType, unitCode, attachmentUrl } = req.body;
  if (!courseTitle || !title) {
    return res.status(400).json({ success: false, message: 'courseTitle and title are required' });
  }
  const allowed = await isLecturerAuthorizedForCourse(req.authUser, courseTitle);
  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: `Lecturers may only publish resources to their assigned courses ('${courseTitle}' is not assigned).`,
    });
  }
  const note = await db.insert('courseNotes', {
    id: `note-${Date.now()}`,
    courseTitle,
    unitCode: unitCode || '',
    title,
    moduleTopic: moduleTopic || 'Module 1',
    authorName: req.authUser!.name,
    authorEmail: req.authUser!.email,
    content: content || '',
    attachmentUrl: attachmentUrl || '',
    fileType: fileType || 'Document',
    createdDate: new Date().toISOString().slice(0, 10),
  });
  await recordAuditLog(req, `Published LMS note '${title}' for ${courseTitle}`, 'LMS');
  return res.status(201).json({ success: true, note });
});

router.delete('/lms/notes/:id', requireAuth, requirePermission('lms', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('courseNotes', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'LMS note not found' });
  await db.deleteById('courseNotes', existing.id);
  await recordAuditLog(req, `Deleted LMS note '${existing.title}'`, 'LMS');
  return res.json({ success: true, message: 'LMS note deleted.' });
});

// LMS Assessments (Course-Scoped Access!)
router.get('/lms/assessments', requireAuth, requirePermission('lms', 'canView'), async (req: AuthenticatedRequest, res) => {
  let assessments = await db.list('courseAssessments');
  if (req.authUser?.role === 'Student') {
    const enrolled = await getStudentEnrolledCourseTitles(req.authUser);
    assessments = assessments.filter((a) =>
      enrolled.some((c) => c.toLowerCase() === String(a.courseTitle).toLowerCase())
    );
  }
  return res.json({ success: true, courseAssessments: assessments });
});

router.post('/lms/assessments', requireAuth, requirePermission('lms', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { courseTitle, title, type, totalScore, dueDate, instructions, unitCode, questions } = req.body;
  if (!courseTitle || !title) {
    return res.status(400).json({ success: false, message: 'courseTitle and title are required' });
  }
  const allowed = await isLecturerAuthorizedForCourse(req.authUser, courseTitle);
  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: `You are not assigned to manage assessments for '${courseTitle}'.`,
    });
  }
  const assessment = await db.insert('courseAssessments', {
    id: `asm-${Date.now()}`,
    courseTitle,
    unitCode: unitCode || '',
    title,
    type: type || 'CAT',
    totalScore: Number(totalScore || 30),
    dueDate: dueDate || new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10),
    instructions: instructions || '',
    trainerName: req.authUser!.name,
    trainerEmail: req.authUser!.email,
    createdDate: new Date().toISOString().slice(0, 10),
    questions: Array.isArray(questions) ? questions : [],
    submissionsCount: 0,
  });
  await recordAuditLog(req, `Created assessment '${title}' for ${courseTitle}`, 'LMS');
  return res.status(201).json({ success: true, assessment });
});

router.delete('/lms/assessments/:id', requireAuth, requirePermission('lms', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('courseAssessments', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Assessment not found' });
  await db.deleteById('courseAssessments', existing.id);
  await recordAuditLog(req, `Deleted LMS assessment '${existing.title}'`, 'LMS');
  return res.json({ success: true, message: 'Assessment deleted.' });
});

// Attendance
router.get('/attendance', requireAuth, requirePermission('attendance', 'canView'), async (req: AuthenticatedRequest, res) => {
  const result = await db.queryPaginated('attendance', {
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 100),
    search: String(req.query.search || ''),
    searchFields: ['studentName', 'regNo', 'unitCode', 'unitTitle'],
  });
  const records =
    req.authUser?.role === 'Student'
      ? result.items.filter((a) => a.regNo === req.authUser?.studentRegNo || a.studentId === req.authUser?.sub)
      : result.items;
  return res.json({ success: true, attendance: records, total: records.length });
});

router.post('/attendance', requireAuth, requirePermission('attendance', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { studentId, studentName, regNo, unitCode, unitTitle, status, verifiedBy, date, time } = req.body;
  if (!studentId || !regNo || !unitCode) {
    return res.status(400).json({ success: false, message: 'studentId, regNo, and unitCode are required' });
  }
  const record = await db.insert('attendance', {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    studentId,
    studentName: studentName || 'Student',
    regNo,
    unitCode,
    unitTitle: unitTitle || unitCode,
    date: date || new Date().toISOString().slice(0, 10),
    time: time || new Date().toTimeString().slice(0, 5),
    status: status || 'Present',
    verifiedBy: verifiedBy || 'Manual Rollcall',
  });
  await recordAuditLog(req, `Marked attendance (${record.status}) for ${regNo} in ${unitCode}`, 'Attendance');
  return res.status(201).json({ success: true, record });
});

router.delete('/attendance/:id', requireAuth, requirePermission('attendance', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('attendance', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Attendance record not found' });
  await db.deleteById('attendance', existing.id);
  await recordAuditLog(req, `Deleted attendance record for ${existing.regNo} (${existing.unitCode})`, 'Attendance');
  return res.json({ success: true, message: 'Attendance record deleted.' });
});

// CBET Examinations & Transcripts (Configurable Unit Weights + 30/40/30 Default + Reassessment)
router.get('/examinations', requireAuth, requirePermission('examinations', 'canView'), async (req: AuthenticatedRequest, res) => {
  const all = await db.list('examResults');
  const results =
    req.authUser?.role === 'Student'
      ? all.filter((e) => e.regNo === req.authUser?.studentRegNo || e.studentId === req.authUser?.sub)
      : all;
  return res.json({ success: true, examResults: results });
});

router.post('/examinations', requireAuth, requirePermission('examinations', 'canEdit'), validateBody(examResultSchema), async (req: AuthenticatedRequest, res) => {
  const d = req.body;
  const configuredUnit = await db.findOne('units', { unitCode: d.unitCode });
  const catMax = configuredUnit?.catMax ?? 30;
  const practicalMax = configuredUnit?.practicalMax ?? 40;
  const examMax = configuredUnit?.examMax ?? 30;
  const passThreshold = configuredUnit?.passThreshold ?? 50;

  if (d.catScore > catMax || d.practicalScore > practicalMax || d.finalExamScore > examMax) {
    return res.status(400).json({
      success: false,
      message: `Scores exceed configured unit limits (CAT max ${catMax}, Practical max ${practicalMax}, Exam max ${examMax}).`,
    });
  }

  const totalScore = Math.round((d.catScore + d.practicalScore + d.finalExamScore) * 100) / 100;
  const cbetGrade: 'Competent (C)' | 'Not Yet Competent (NYC)' =
    totalScore >= passThreshold ? 'Competent (C)' : 'Not Yet Competent (NYC)';

  const result = await db.insert('examResults', {
    id: d.id || `exm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    ...d,
    totalScore,
    cbetGrade,
    moderatedBy: req.authUser!.name,
  });

  // Update student GPA summary (scale 0..4 derived from average CBET results)
  const studentExams = await db.list('examResults', { studentId: d.studentId });
  if (studentExams.length > 0) {
    const avgPct = studentExams.reduce((s, e) => s + (e.totalScore || 0), 0) / studentExams.length;
    const gpa = Math.min(4, Math.round(((avgPct / 100) * 4) * 100) / 100);
    await db.updateById('students', d.studentId, { gpa });
  }

  await recordAuditLog(req, `Recorded CBET score ${totalScore}% (${cbetGrade}) for ${d.regNo} - ${d.unitCode}`, 'Examinations');
  return res.status(201).json({ success: true, examResult: result });
});

router.put('/examinations/:id', requireAuth, requirePermission('examinations', 'canEdit'), validateBody(updateExamResultSchema), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('examResults', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Exam result not found' });

  const catScore = req.body.catScore ?? existing.catScore ?? 0;
  const practicalScore = req.body.practicalScore ?? existing.practicalScore ?? 0;
  const finalExamScore = req.body.finalExamScore ?? existing.finalExamScore ?? 0;
  const unitCode = req.body.unitCode || existing.unitCode;
  const configuredUnit = await db.findOne('units', { unitCode });
  const catMax = configuredUnit?.catMax ?? 30;
  const practicalMax = configuredUnit?.practicalMax ?? 40;
  const examMax = configuredUnit?.examMax ?? 30;
  const passThreshold = configuredUnit?.passThreshold ?? 50;

  if (catScore > catMax || practicalScore > practicalMax || finalExamScore > examMax) {
    return res.status(400).json({
      success: false,
      message: `Scores exceed configured unit limits (CAT max ${catMax}, Practical max ${practicalMax}, Exam max ${examMax}).`,
    });
  }

  const totalScore = Math.round((catScore + practicalScore + finalExamScore) * 100) / 100;
  const cbetGrade: 'Competent (C)' | 'Not Yet Competent (NYC)' =
    totalScore >= passThreshold ? 'Competent (C)' : 'Not Yet Competent (NYC)';

  const updated = await db.updateById('examResults', existing.id, {
    ...req.body,
    catScore,
    practicalScore,
    finalExamScore,
    totalScore,
    cbetGrade,
    moderatedBy: req.authUser!.name,
  });

  const studentExams = await db.list('examResults', { studentId: existing.studentId });
  if (studentExams.length > 0) {
    const avgPct = studentExams.reduce((s, e) => s + (e.totalScore || 0), 0) / studentExams.length;
    const gpa = Math.min(4, Math.round(((avgPct / 100) * 4) * 100) / 100);
    await db.updateById('students', existing.studentId, { gpa });
  }

  await recordAuditLog(req, `Updated CBET score ${totalScore}% for ${existing.regNo} - ${unitCode}`, 'Examinations');
  return res.json({ success: true, examResult: updated });
});

router.delete('/examinations/:id', requireAuth, requirePermission('examinations', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('examResults', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Exam result not found' });
  await db.deleteById('examResults', existing.id);

  const remainingExams = await db.list('examResults', { studentId: existing.studentId });
  const gpa = remainingExams.length > 0
    ? Math.min(4, Math.round(((remainingExams.reduce((s, e) => s + (e.totalScore || 0), 0) / remainingExams.length) / 100 * 4) * 100) / 100)
    : 0;
  await db.updateById('students', existing.studentId, { gpa });

  await recordAuditLog(req, `Deleted CBET exam result for ${existing.regNo} - ${existing.unitCode}`, 'Examinations');
  return res.json({ success: true, message: 'Exam result deleted and student GPA recalculated.' });
});

router.get('/transcript/:studentId', requireAuth, requirePermission('examinations', 'canView'), async (req: AuthenticatedRequest, res) => {
  const student = await db.findById('students', req.params.studentId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  if (req.authUser?.role === 'Student' && student.regNo !== req.authUser.studentRegNo && student.email !== req.authUser.email) {
    return res.status(403).json({ success: false, message: 'Students can only view their own transcript.' });
  }
  const results = await db.list('examResults', { studentId: student.id });
  const competentCount = results.filter((r) => r.cbetGrade === 'Competent (C)').length;
  const graduationEligible = results.length > 0 && competentCount === results.length && (student.feeBalance || 0) <= 0;
  return res.json({
    success: true,
    student,
    results,
    summary: {
      unitsAssessed: results.length,
      competentCount,
      nycCount: results.length - competentCount,
      gpa: student.gpa || 0,
      graduationEligible,
    },
  });
});

export default router;
