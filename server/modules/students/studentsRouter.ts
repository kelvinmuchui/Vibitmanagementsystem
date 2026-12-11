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
import { postJournalEntry } from '../../services/accountingService';

const router = Router();

const studentBaseSchema = z.object({
  id: z.string().optional(),
  regNo: z.string().optional(),
  fullName: z.string().min(2, 'Full name is required'),
  cohort: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other']),
  nationalId: z.string().min(4, 'National ID / Birth Cert No is required'),
  phone: z.string().min(6),
  email: z.string().email(),
  dateOfBirth: z.string().optional(),
  cbetLevel: z.string(),
  program: z.string().min(2),
  department: z.string(),
  semester: z.string(),
  status: z.enum(['Active', 'Suspended', 'Expelled', 'Graduated', 'Transferred', 'Alumni']),
  totalFees: z.number().min(0).optional(),
  paidFees: z.number().min(0).optional(),
  gpa: z.number().min(0).max(4).optional(),
  photoUrl: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  medicalConditions: z.string().optional(),
  admissionDate: z.string().optional(),
  assignedCourses: z.array(z.string()).optional(),
});

const createStudentSchema = studentBaseSchema.extend({
  gender: z.enum(['Male', 'Female', 'Other']).default('Female'),
  cbetLevel: z.string().default('Level 6 (Diploma)'),
  department: z.string().default('Coffee Technology & Agronomy'),
  semester: z.string().default('Year 1 - Semester 1'),
  status: z
    .enum(['Active', 'Suspended', 'Expelled', 'Graduated', 'Transferred', 'Alumni'])
    .default('Active'),
});

const updateStudentSchema = studentBaseSchema.partial();

export async function generateNextVatcRegNo(programTitle: string): Promise<string> {
  const courses = await db.list('courses');
  const matched = courses.find(
    (c) =>
      c.title.toLowerCase() === programTitle.toLowerCase() ||
      c.code.toLowerCase() === programTitle.toLowerCase()
  );
  const courseCode = (matched?.code || 'GEN').toUpperCase();
  const year = new Date().getFullYear();
  const existing = await db.list('students');
  const seq = String(existing.length + 1).padStart(4, '0');
  return `VATC/${courseCode}/${seq}/${year}`;
}

function applyStudentAbac(user: AuthenticatedRequest['authUser'], students: any[]) {
  if (!user) return [];
  if (user.role === 'Student') {
    return students.filter(
      (s) =>
        s.userId === user.sub ||
        s.email?.toLowerCase() === user.email.toLowerCase() ||
        (user.studentRegNo && s.regNo === user.studentRegNo)
    );
  }
  if (user.role === 'Parent / Guardian') {
    return students.filter(
      (s) =>
        s.guardianName?.toLowerCase().includes(user.name.toLowerCase()) ||
        s.email?.toLowerCase() === user.email.toLowerCase()
    );
  }
  return students;
}

router.get('/', requireAuth, requirePermission('students', 'canView'), async (req: AuthenticatedRequest, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 50);
    const search = String(req.query.search || '');
    const status = String(req.query.status || '');
    const program = String(req.query.program || '');

    const filter: Record<string, any> = {};
    if (status && status !== 'all') filter.status = status;
    if (program && program !== 'all') filter.program = program;

    const all = await db.queryPaginated('students', {
      filter,
      search,
      searchFields: ['fullName', 'regNo', 'email', 'nationalId', 'program'],
      page,
      limit,
    });

    const scopedItems = applyStudentAbac(req.authUser, all.items);

    return res.json({
      success: true,
      source: db.isMongoActive() ? 'MongoDB Atlas' : 'Local Persistent Collections Engine',
      count: scopedItems.length,
      total: req.authUser?.role === 'Student' ? scopedItems.length : all.total,
      page: all.page,
      limit: all.limit,
      totalPages: all.totalPages,
      students: scopedItems,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', requireAuth, requirePermission('students', 'canView'), async (req: AuthenticatedRequest, res) => {
  const student = await db.findById('students', req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const visible = applyStudentAbac(req.authUser, [student]);
  if (visible.length === 0) {
    return res.status(403).json({ success: false, message: 'Access denied to this student record' });
  }
  return res.json({ success: true, student });
});

router.post('/', requireAuth, requirePermission('students', 'canEdit'), validateBody(createStudentSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const payload = req.body;
    const allStudents = await db.list('students');

    // Duplicate detection on National ID and Email (unless explicit update by id)
    if (!payload.id) {
      const dup = allStudents.find(
        (s) =>
          (payload.nationalId && s.nationalId === payload.nationalId) ||
          (payload.email && s.email?.toLowerCase() === payload.email.toLowerCase()) ||
          (payload.regNo && s.regNo === payload.regNo)
      );
      if (dup) {
        return res.status(409).json({
          success: false,
          message: `Duplicate student detected (${dup.fullName} — ${dup.regNo}). Registration blocked to preserve registry integrity.`,
          existingStudent: dup,
        });
      }
    }

    const courses = await db.list('courses');
    const matchedCourse = courses.find(
      (c) => c.title.toLowerCase() === payload.program.toLowerCase()
    );

    const regNo = payload.regNo?.trim() || (await generateNextVatcRegNo(payload.program));
    const totalFees = payload.totalFees ?? matchedCourse?.totalFee ?? 68000;
    const paidFees = payload.paidFees ?? 0;
    const feeBalance = Math.max(0, totalFees - paidFees);
    const id = payload.id || `std-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    const studentRecord = await db.upsert(
      'students',
      { id },
      {
        id,
        regNo,
        fullName: payload.fullName.trim(),
        cohort: payload.cohort || `${new Date().getFullYear()} Intake`,
        gender: payload.gender,
        nationalId: payload.nationalId.trim(),
        phone: payload.phone.trim(),
        email: payload.email.toLowerCase().trim(),
        dateOfBirth: payload.dateOfBirth || '2003-01-01',
        cbetLevel: payload.cbetLevel,
        program: payload.program,
        department: matchedCourse?.department || payload.department,
        semester: payload.semester,
        status: payload.status,
        totalFees,
        paidFees,
        feeBalance,
        gpa: payload.gpa ?? 0,
        photoUrl: payload.photoUrl || '',
        guardianName: payload.guardianName || '',
        guardianPhone: payload.guardianPhone || '',
        medicalConditions: payload.medicalConditions || 'None',
        admissionDate: payload.admissionDate || new Date().toISOString().slice(0, 10),
        qrCodeData: `VATC:${regNo}:${id}`,
        assignedCourses:
          payload.assignedCourses && payload.assignedCourses.length > 0
            ? payload.assignedCourses
            : [payload.program],
      }
    );

    // Create initial invoice + double-entry receivable journal for newly registered students
    if (!payload.id && totalFees > 0) {
      const invoiceCount = await db.count('feeInvoices');
      const invoiceNo = `INV-${new Date().getFullYear()}-${String(invoiceCount + 1).padStart(4, '0')}`;
      const inv = await db.insert('feeInvoices', {
        id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        invoiceNo,
        studentId: studentRecord.id,
        studentName: studentRecord.fullName,
        regNo: studentRecord.regNo,
        semester: studentRecord.semester,
        amount: totalFees,
        paidAmount: paidFees,
        balance: feeBalance,
        dueDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
        status: feeBalance === 0 ? 'Paid' : paidFees > 0 ? 'Partial' : 'Overdue',
        items: [{ description: `${studentRecord.program} Tuition & Materials`, cost: totalFees }],
      });

      await postJournalEntry({
        date: new Date().toISOString().slice(0, 10),
        reference: `BILL-${invoiceNo}`,
        particulars: `Fee billing invoice ${invoiceNo} for ${studentRecord.fullName} (${studentRecord.regNo})`,
        sourceModule: 'Student Fee Billing',
        sourceRecordId: inv.id,
        postedBy: req.authUser!.name,
        drAccountCode: '1130',
        crAccountCode: '4100',
        amount: totalFees,
      });

      await db.insert('cohortEnrollments', {
        id: `enr-${Date.now()}`,
        studentId: studentRecord.id,
        regNo: studentRecord.regNo,
        courseCode: matchedCourse?.code || 'GEN',
        courseTitle: studentRecord.program,
        cohort: studentRecord.cohort,
        semester: studentRecord.semester,
        status: 'Active',
      });
    }

    await recordAuditLog(req, `Registered/Updated student ${studentRecord.fullName} (${studentRecord.regNo})`, 'Student SIS');

    return res.status(201).json({
      success: true,
      message: `Student '${studentRecord.fullName}' (${studentRecord.regNo}) saved directly to database.`,
      student: studentRecord,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put(
  '/:id',
  requireAuth,
  requirePermission('students', 'canEdit'),
  validateBody(updateStudentSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const existing = await db.findById('students', req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: 'Student not found' });

      const updates = { ...req.body } as Record<string, any>;
      delete updates.id;
      if (updates.email) updates.email = String(updates.email).toLowerCase().trim();
      const totalFees = updates.totalFees ?? existing.totalFees ?? 0;
      const paidFees = updates.paidFees ?? existing.paidFees ?? 0;
      updates.feeBalance = Math.max(0, totalFees - paidFees);

      const updated = await db.updateById('students', req.params.id, updates);
      await recordAuditLog(req, `Updated student ${updated.fullName} (${updated.regNo})`, 'Student SIS');
      return res.json({ success: true, student: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

router.delete('/:id', requireAuth, requirePermission('students', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  try {
    const existing = await db.findById('students', req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Student not found' });

    // Clean up unpaid draft/open invoices and enrollments linked solely to this student
    const invoices = await db.list('feeInvoices', { studentId: existing.id });
    for (const inv of invoices) {
      if (Number(inv.paidAmount || 0) === 0) {
        await db.deleteById('feeInvoices', inv.id);
      }
    }
    const enrollments = await db.list('cohortEnrollments', { studentId: existing.id });
    for (const enr of enrollments) {
      await db.deleteById('cohortEnrollments', enr.id);
    }

    await db.deleteById('students', existing.id);
    await recordAuditLog(req, `Deleted student ${existing.fullName} (${existing.regNo})`, 'Student SIS');
    return res.json({ success: true, message: `Student ${existing.fullName} removed from registry.` });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/assign-course', requireAuth, requirePermission('students', 'canAssign'), async (req: AuthenticatedRequest, res) => {
  const { courseTitle } = req.body;
  if (!courseTitle) return res.status(400).json({ success: false, message: 'courseTitle is required' });
  const student = await db.findById('students', req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const current = Array.isArray(student.assignedCourses) ? student.assignedCourses : [];
  const nextCourses = current.includes(courseTitle) ? current : [...current, courseTitle];
  const updated = await db.updateById('students', student.id, { assignedCourses: nextCourses });
  await recordAuditLog(req, `Assigned course '${courseTitle}' to ${student.regNo}`, 'Student SIS');
  return res.json({ success: true, student: updated });
});

// Kenya Data Protection Act (2019) Subject Data Access Export
router.get('/:id/dpa-export', requireAuth, requirePermission('students', 'canView'), async (req: AuthenticatedRequest, res) => {
  const student = await db.findById('students', req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const visible = applyStudentAbac(req.authUser, [student]);
  if (visible.length === 0) return res.status(403).json({ success: false, message: 'Access denied' });

  const [invoices, payments, attendance, exams] = await Promise.all([
    db.list('feeInvoices', { studentId: student.id }),
    db.list('paymentTransactions', { studentId: student.id }),
    db.list('attendance', { studentId: student.id }),
    db.list('examResults', { studentId: student.id }),
  ]);

  await recordAuditLog(req, `DPA 2019 subject data export for ${student.regNo}`, 'Data Protection');
  return res.json({
    success: true,
    exportedAt: new Date().toISOString(),
    compliance: 'Kenya Data Protection Act, 2019 (Section 26 - Right of Access)',
    student,
    invoices,
    payments,
    attendance,
    examResults: exams,
  });
});

export default router;
