import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { db } from './services/persistenceAdapter';
import { computeFinancialStatements } from './services/accountingService';
import {
  AuthenticatedRequest,
  optionalAuth,
  recordAuditLog,
  requireAuth,
  requireRoles,
} from './middleware/authMiddleware';
import authRouter from './modules/auth/authRouter';
import studentsRouter from './modules/students/studentsRouter';
import admissionsRouter from './modules/admissions/admissionsRouter';
import academicsRouter from './modules/academics/academicsRouter';
import financeRouter from './modules/finance/financeRouter';
import paymentsRouter from './modules/payments/paymentsRouter';
import operationsRouter from './modules/operations/operationsRouter';
import aiRouter from './modules/ai/aiRouter';
import commsRouter from './modules/notifications/commsRouter';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false, // AI Studio preview runs inside an iframe
    })
  );

  const allowedOrigins = env.corsOrigin
    ? env.corsOrigin.split(',').map((s) => s.trim()).filter(Boolean)
    : [env.appUrl, 'http://localhost:3000', 'http://127.0.0.1:3000'];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          !env.isProd ||
          allowedOrigins.includes(origin) ||
          origin.endsWith('.run.app')
        ) {
          return callback(null, true);
        }
        return callback(new Error('CORS policy blocked origin'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '8mb' }));
  app.use(optionalAuth as any);

  // Health & DB Status
  app.get('/api/health', (_req, res) => {
    const status = db.getStatus();
    res.json({
      status: 'online',
      institution: 'Vibit Agricultural Training College (VATC)',
      timestamp: new Date().toISOString(),
      aiAvailable: !!env.geminiApiKey,
      mongo: {
        connected: status.connected,
        database: status.databaseName,
        uriConfigured: status.uriConfigured,
      },
    });
  });

  app.get('/api/db/status', async (_req, res) => {
    const status = db.getStatus();
    const userCount = await db.count('users');
    return res.json({
      ...status,
      mongoUserCount: userCount,
    });
  });

  // Mount Modular API Routers under both /api/* and /api/v1/*
  const mountApi = (prefix: string) => {
    app.use(`${prefix}/auth`, authRouter);
    app.use(`${prefix}/students`, studentsRouter);
    app.use(`${prefix}/admissions`, admissionsRouter);
    app.use(`${prefix}/academics`, academicsRouter);
    app.use(`${prefix}/finance`, financeRouter);
    app.use(`${prefix}/payments`, paymentsRouter);
    app.use(`${prefix}/operations`, operationsRouter);
    app.use(`${prefix}/ai`, aiRouter);
    app.use(`${prefix}/communications`, commsRouter);
  };

  mountApi('/api');
  mountApi('/api/v1');

  // Direct convenience aliases for teachers/courses/notifications/audit-logs
  app.get('/api/teachers', requireAuth, async (_req, res) => {
    const teachers = await db.list('teachers');
    return res.json({ success: true, count: teachers.length, teachers });
  });
  app.post('/api/teachers', requireAuth, requireRoles('Super Admin', 'Principal', 'Deputy Principal', 'Academic Registrar', 'HR Officer'), async (req: AuthenticatedRequest, res) => {
    const t = req.body;
    if (!t?.fullName || !t?.email) {
      return res.status(400).json({ success: false, message: 'fullName and email are required' });
    }
    const id = t.id || `tch-${Date.now()}`;
    const teacher = await db.upsert('teachers', { email: String(t.email).toLowerCase().trim() }, {
      ...t,
      id,
      email: String(t.email).toLowerCase().trim(),
      joinedDate: t.joinedDate || new Date().toISOString().slice(0, 10),
    });
    await recordAuditLog(req, `Saved teacher ${teacher.fullName}`, 'HR & Faculty');
    return res.status(201).json({ success: true, teacher });
  });

  // Authenticated Role-Scoped Bootstrap (replaces unauthenticated whole-DB sync)
  app.get('/api/bootstrap', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const role = req.authUser!.role;
      const [
        courses,
        departments,
        units,
        teachers,
        notifications,
      ] = await Promise.all([
        db.list('courses'),
        db.list('departments'),
        db.list('units'),
        db.list('teachers'),
        db.list('notifications'),
      ]);

      const isStudent = role === 'Student';
      let students = await db.list('students');
      if (isStudent) {
        students = students.filter(
          (s) =>
            s.userId === req.authUser!.sub ||
            s.email?.toLowerCase() === req.authUser!.email.toLowerCase() ||
            (req.authUser!.studentRegNo && s.regNo === req.authUser!.studentRegNo)
        );
      }

      const [
        admissions,
        nurseryBatches,
        cuppingRecords,
        agriFarmRecords,
        feeInvoices,
        paymentTransactions,
        attendance,
        examResults,
        courseNotes,
        courseAssessments,
        auditLogs,
        staffMembers,
        libraryBooks,
        hostelRooms,
        inventoryItems,
      ] = await Promise.all([
        isStudent
          ? db.list('admissions').then((l) => l.filter((a) => a.email === req.authUser!.email))
          : db.list('admissions'),
        db.list('nurseryBatches'),
        db.list('cuppingRecords'),
        db.list('agriFarmRecords'),
        isStudent
          ? db.list('feeInvoices').then((l) =>
              l.filter((i) => i.regNo === req.authUser!.studentRegNo || i.studentId === req.authUser!.sub)
            )
          : db.list('feeInvoices'),
        isStudent
          ? db.list('paymentTransactions').then((l) =>
              l.filter((t) => t.regNo === req.authUser!.studentRegNo || t.studentId === req.authUser!.sub)
            )
          : db.list('paymentTransactions'),
        isStudent
          ? db.list('attendance').then((l) =>
              l.filter((a) => a.regNo === req.authUser!.studentRegNo || a.studentId === req.authUser!.sub)
            )
          : db.list('attendance'),
        isStudent
          ? db.list('examResults').then((l) =>
              l.filter((e) => e.regNo === req.authUser!.studentRegNo || e.studentId === req.authUser!.sub)
            )
          : db.list('examResults'),
        db.list('courseNotes'),
        db.list('courseAssessments'),
        ['Super Admin', 'Principal', 'ICT Administrator'].includes(role)
          ? db.list('auditLogs')
          : Promise.resolve([]),
        db.list('staffMembers'),
        db.list('libraryBooks'),
        db.list('hostelRooms'),
        db.list('inventoryItems'),
      ]);

      const financeOverview = !isStudent
        ? await computeFinancialStatements()
        : null;

      return res.json({
        success: true,
        source: db.getStatus().storageType,
        data: {
          students,
          admissions,
          departments,
          units,
          nurseryBatches,
          cuppingRecords,
          agriFarmRecords,
          feeInvoices,
          transactions: paymentTransactions,
          attendance,
          examResults,
          auditLogs,
          vbitCourses: courses,
          teachers,
          courseNotes,
          courseAssessments,
          notifications,
          staffMembers,
          libraryBooks,
          hostelRooms,
          inventoryItems,
          financeOverview,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // Protected Baseline Seed (Super Admin only)
  app.post('/api/seed', requireAuth, requireRoles('Super Admin'), async (req: AuthenticatedRequest, res) => {
    await db.ensureBaselineSeedData();
    await recordAuditLog(req, 'Executed baseline institutional seed verification', 'Admin & System');
    return res.json({
      success: true,
      message: 'Baseline institutional data verified & seeded safely without overwriting existing records.',
    });
  });

  // Protected Operational Reset (Super Admin only + explicit confirmation string + disabled in prod)
  app.post('/api/clear-all-data', requireAuth, requireRoles('Super Admin'), async (req: AuthenticatedRequest, res) => {
    if (env.isProd) {
      return res.status(403).json({ success: false, message: 'Bulk clear is disabled in production.' });
    }
    if (req.body?.confirmReset !== 'CLEAR_VATC_OPERATIONAL_DATA') {
      return res.status(400).json({
        success: false,
        message: 'Confirmation token CLEAR_VATC_OPERATIONAL_DATA is required.',
      });
    }
    await db.clearAllOperationalData();
    await recordAuditLog(req, 'Cleared operational test records (dev mode)', 'Admin & System');
    return res.json({ success: true, message: 'Operational records cleared cleanly.' });
  });

  // Explicitly deprecate legacy whole-dataset overwrite endpoint
  app.post('/api/data/sync', (_req, res) => {
    return res.status(410).json({
      success: false,
      message: 'Legacy whole-dataset sync (/api/data/sync) has been retired. Use modular collection endpoints.',
    });
  });

  // Centralized Error Handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err.status || 500;
    return res.status(status).json({
      success: false,
      message: env.isProd && status === 500 ? 'Internal server error' : err.message || 'Server error',
    });
  });

  return app;
}
