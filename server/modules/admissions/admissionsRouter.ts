import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../services/persistenceAdapter';
import {
  AuthenticatedRequest,
  optionalAuth,
  recordAuditLog,
  requireAuth,
  requirePermission,
  validateBody,
} from '../../middleware/authMiddleware';
import { generateNextVatcRegNo } from '../students/studentsRouter';
import { postJournalEntry } from '../../services/accountingService';

const router = Router();

const admissionBaseSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  nationalId: z.string().min(4),
  cbetLevel: z.string(),
  program: z.string().min(2),
  kcseGrade: z.string().optional(),
  applicationFeePaid: z.boolean().optional(),
  mpesaReceipt: z.string().optional(),
  notes: z.string().optional(),
});

const createAdmissionSchema = admissionBaseSchema.extend({
  cbetLevel: z.string().default('Level 5 (Craft Certificate)'),
});

const updateAdmissionSchema = admissionBaseSchema.partial();

const statusUpdateSchema = z.object({
  status: z.enum(['Submitted', 'Under Review', 'Interview Scheduled', 'Accepted', 'Enrolled', 'Rejected']),
  interviewDate: z.string().optional(),
  notes: z.string().optional(),
});

router.get('/', requireAuth, requirePermission('admissions', 'canView'), async (req: AuthenticatedRequest, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 50);
  const status = String(req.query.status || '');
  const search = String(req.query.search || '');
  const filter: Record<string, any> = {};
  if (status && status !== 'all') filter.status = status;

  const result = await db.queryPaginated('admissions', {
    filter,
    search,
    searchFields: ['fullName', 'appNumber', 'email', 'nationalId', 'program'],
    page,
    limit,
  });

  const items =
    req.authUser?.role === 'Student' || req.authUser?.role === 'Guest'
      ? result.items.filter((a) => a.email?.toLowerCase() === req.authUser?.email.toLowerCase())
      : result.items;

  return res.json({
    success: true,
    admissions: items,
    total: items.length,
    page: result.page,
    totalPages: result.totalPages,
  });
});

// Allows applicants/guests or Admissions Officer to submit an application
router.post('/', optionalAuth, validateBody(createAdmissionSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const existing = await db.findOne('admissions', {
      nationalId: req.body.nationalId.trim(),
      program: req.body.program,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `An application for '${req.body.program}' already exists for National ID ${req.body.nationalId} (${existing.appNumber}).`,
      });
    }

    const count = await db.count('admissions');
    const appNumber = `VATC-APP-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const application = await db.insert('admissions', {
      id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      appNumber,
      fullName: req.body.fullName.trim(),
      email: req.body.email.toLowerCase().trim(),
      phone: req.body.phone.trim(),
      nationalId: req.body.nationalId.trim(),
      cbetLevel: req.body.cbetLevel,
      program: req.body.program,
      kcseGrade: req.body.kcseGrade || 'C-',
      status: 'Submitted',
      applicationFeePaid: Boolean(req.body.applicationFeePaid),
      mpesaReceipt: req.body.mpesaReceipt || '',
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: req.body.notes || '',
    });

    await db.insert('notifications', {
      id: `notif-${Date.now()}`,
      title: 'New Admission Application Received',
      message: `${application.fullName} applied for ${application.program} (${application.appNumber}).`,
      type: 'admission',
      timestamp: new Date().toISOString(),
      read: false,
    });

    await recordAuditLog(req, `Submitted admission application ${appNumber}`, 'Admissions');
    return res.status(201).json({ success: true, admission: application });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.patch(
  '/:id/status',
  requireAuth,
  requirePermission('admissions', 'canApprove'),
  validateBody(statusUpdateSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const app = await db.findById('admissions', req.params.id);
      if (!app) return res.status(404).json({ success: false, message: 'Admission application not found' });

      const nextStatus = req.body.status;
      let enrolledStudent: any = null;

      // Automatic Enrollment Transition: Accepted/Enrolled creates student & fee invoice if not yet enrolled
      if (nextStatus === 'Enrolled' && !app.enrolledStudentId) {
        const dupStudent = await db.findOne('students', { nationalId: app.nationalId });
        if (dupStudent) {
          enrolledStudent = dupStudent;
        } else {
          const courses = await db.list('courses');
          const course = courses.find((c) => c.title.toLowerCase() === app.program.toLowerCase());
          const regNo = await generateNextVatcRegNo(app.program);
          const totalFees = course?.totalFee ?? 68000;
          const stdId = `std-${Date.now()}`;

          enrolledStudent = await db.insert('students', {
            id: stdId,
            regNo,
            fullName: app.fullName,
            cohort: `${new Date().getFullYear()} Intake`,
            gender: 'Female',
            nationalId: app.nationalId,
            phone: app.phone,
            email: app.email,
            dateOfBirth: '2003-01-01',
            cbetLevel: app.cbetLevel,
            program: app.program,
            department: course?.department || 'Coffee Technology & Agronomy',
            semester: 'Year 1 - Semester 1',
            status: 'Active',
            totalFees,
            paidFees: 0,
            feeBalance: totalFees,
            gpa: 0,
            photoUrl: '',
            guardianName: '',
            guardianPhone: '',
            medicalConditions: 'None',
            admissionDate: new Date().toISOString().slice(0, 10),
            qrCodeData: `VATC:${regNo}:${stdId}`,
            assignedCourses: [app.program],
          });

          const invCount = await db.count('feeInvoices');
          const invoiceNo = `INV-${new Date().getFullYear()}-${String(invCount + 1).padStart(4, '0')}`;
          const inv = await db.insert('feeInvoices', {
            id: `inv-${Date.now()}`,
            invoiceNo,
            studentId: enrolledStudent.id,
            studentName: enrolledStudent.fullName,
            regNo: enrolledStudent.regNo,
            semester: enrolledStudent.semester,
            amount: totalFees,
            paidAmount: 0,
            balance: totalFees,
            dueDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
            status: 'Overdue',
            items: [{ description: `${app.program} Tuition & Materials`, cost: totalFees }],
          });

          await postJournalEntry({
            date: new Date().toISOString().slice(0, 10),
            reference: `ENROLL-${invoiceNo}`,
            particulars: `Enrollment tuition billing for ${enrolledStudent.fullName} (${regNo})`,
            sourceModule: 'Admissions Enrollment',
            sourceRecordId: inv.id,
            postedBy: req.authUser!.name,
            drAccountCode: '1130',
            crAccountCode: '4100',
            amount: totalFees,
          });
        }
      }

      const updated = await db.updateById('admissions', app.id, {
        status: nextStatus,
        interviewDate: req.body.interviewDate ?? app.interviewDate,
        notes: req.body.notes ?? app.notes,
        enrolledStudentId: enrolledStudent?.id ?? app.enrolledStudentId,
      });

      await recordAuditLog(req, `Updated admission ${app.appNumber} status to ${nextStatus}`, 'Admissions');
      return res.json({
        success: true,
        admission: updated,
        enrolledStudent,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

router.put(
  '/:id',
  requireAuth,
  requirePermission('admissions', 'canEdit'),
  validateBody(updateAdmissionSchema),
  async (req: AuthenticatedRequest, res) => {
    const existing = await db.findById('admissions', req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Admission application not found' });
    const updates = { ...req.body } as Record<string, any>;
    delete updates.id;
    const updated = await db.updateById('admissions', existing.id, updates);
    await recordAuditLog(req, `Edited admission ${existing.appNumber}`, 'Admissions');
    return res.json({ success: true, admission: updated });
  }
);

router.delete('/:id', requireAuth, requirePermission('admissions', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('admissions', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Admission application not found' });
  await db.deleteById('admissions', existing.id);
  await recordAuditLog(req, `Deleted admission ${existing.appNumber} (${existing.fullName})`, 'Admissions');
  return res.json({ success: true, message: `Application ${existing.appNumber} deleted.` });
});

export default router;
