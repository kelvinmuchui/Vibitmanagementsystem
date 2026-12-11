import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { db } from '../../services/persistenceAdapter';
import {
  checkLoginLockout,
  clearLoginFailures,
  consumePasswordResetToken,
  createPasswordResetToken,
  hashPassword,
  recordLoginFailure,
  revokeAuthToken,
  signAuthToken,
  verifyPassword,
} from '../../security/auth';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requireRoles,
  validateBody,
} from '../../middleware/authMiddleware';
import { ALL_ROLES, getRolePermissions, isValidRole } from '../../security/rbac';
import { UserRole } from '../../../src/types';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Full name is required'),
  role: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  studentRegNo: z.string().optional(),
  consentGiven: z.boolean().optional(),
});

const resetRequestSchema = z.object({
  email: z.string().email(),
});

const resetConfirmSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6),
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const lowerEmail = req.body.email.toLowerCase().trim();
    const lockKey = `${lowerEmail}:${req.ip || 'local'}`;
    const lockout = checkLoginLockout(lockKey);
    if (lockout.locked) {
      return res.status(429).json({
        success: false,
        message: `Account temporarily locked after repeated failed attempts. Retry in ${Math.ceil(lockout.retryAfterSeconds / 60)} minutes.`,
      });
    }

    const found = await db.findOne('users', { email: lowerEmail });
    if (!found || !(await verifyPassword(req.body.password, found.passwordHash || ''))) {
      const failResult = recordLoginFailure(lockKey);
      await recordAuditLog(req, `Failed login attempt for ${lowerEmail}`, 'Auth & Security');
      return res.status(401).json({
        success: false,
        message: failResult.locked
          ? 'Too many failed login attempts. Account locked for 15 minutes.'
          : `Invalid email or password (${failResult.remainingAttempts} attempts remaining).`,
      });
    }

    if (found.status !== 'Active') {
      return res.status(403).json({
        success: false,
        message: `Account status is '${found.status}'. Contact ICT Administrator.`,
      });
    }

    clearLoginFailures(lockKey);
    await db.updateById('users', found.id, { lastLoginAt: new Date().toISOString() });

    const role = (isValidRole(found.role) ? found.role : 'Student') as UserRole;
    const token = signAuthToken({
      id: found.id,
      email: found.email,
      name: found.name,
      role,
      department: found.department,
      studentRegNo: found.studentRegNo,
    });

    const userObj = {
      id: found.id,
      email: found.email,
      name: found.name,
      role,
      phone: found.phone,
      department: found.department,
      studentRegNo: found.studentRegNo,
      status: found.status,
    };

    req.authUser = {
      sub: found.id,
      email: found.email,
      name: found.name,
      role,
      department: found.department,
      studentRegNo: found.studentRegNo,
      jti: 'login',
      iat: 0,
      exp: 0,
    };
    await recordAuditLog(req, `Successful login (${role})`, 'Auth & Security');

    return res.json({
      success: true,
      message: `Welcome back, ${found.name}.`,
      user: userObj,
      token,
      permissions: getRolePermissions(role),
      dbType: db.isMongoActive() ? 'MongoDB Atlas' : 'Local Persistent Collections Engine',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Login failed' });
  }
});

router.post('/register', authLimiter, validateBody(registerSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const lowerEmail = req.body.email.toLowerCase().trim();
    const existing = await db.findOne('users', { email: lowerEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Security rule: public registration can ONLY create Student, Parent / Guardian, or Guest accounts.
    // Privileged staff/admin roles require an authenticated Super Admin or ICT Administrator.
    const requestedRole = req.body.role || 'Student';
    const publicAllowedRoles: UserRole[] = ['Student', 'Parent / Guardian', 'Guest'];
    let assignedRole: UserRole = 'Student';

    if (isValidRole(requestedRole)) {
      if (publicAllowedRoles.includes(requestedRole)) {
        assignedRole = requestedRole;
      } else if (
        req.authUser &&
        ['Super Admin', 'ICT Administrator'].includes(req.authUser.role)
      ) {
        assignedRole = requestedRole;
      } else {
        return res.status(403).json({
          success: false,
          message: `Self-registration is restricted to Student, Parent / Guardian, or Guest. Role '${requestedRole}' requires Super Admin authorization.`,
        });
      }
    }

    const passwordHash = await hashPassword(req.body.password);
    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const userDoc = await db.insert('users', {
      id,
      email: lowerEmail,
      passwordHash,
      name: req.body.name.trim(),
      role: assignedRole,
      phone: req.body.phone || '+254 700 000 000',
      department: req.body.department || 'Coffee Technology & Agronomy',
      studentRegNo: req.body.studentRegNo || '',
      status: 'Active',
      consentGiven: req.body.consentGiven !== false,
      consentAt: new Date().toISOString(),
    });

    const userObj = {
      id: userDoc.id,
      email: userDoc.email,
      name: userDoc.name,
      role: assignedRole,
      phone: userDoc.phone,
      department: userDoc.department,
      studentRegNo: userDoc.studentRegNo,
      status: userDoc.status,
    };

    const token = signAuthToken(userObj);
    await recordAuditLog(req, `Registered account ${userObj.email} as ${assignedRole}`, 'Auth & Security');

    return res.status(201).json({
      success: true,
      message: 'Account registered securely.',
      user: userObj,
      token,
      permissions: getRolePermissions(assignedRole),
      dbType: db.isMongoActive() ? 'MongoDB Atlas' : 'Local Persistent Collections Engine',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Registration failed' });
  }
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = await db.findById('users', req.authUser!.sub);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const role = user.role as UserRole;
  const customRoleDoc = await db.findOne('rolePermissions', { role });
  return res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role,
      phone: user.phone,
      department: user.department,
      studentRegNo: user.studentRegNo,
      status: user.status,
    },
    permissions: customRoleDoc?.permissions || getRolePermissions(role),
  });
});

router.post('/logout', requireAuth, async (req: AuthenticatedRequest, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (token) revokeAuthToken(token);
  await recordAuditLog(req, `User ${req.authUser?.email} logged out`, 'Auth & Security');
  return res.json({ success: true, message: 'Logged out and session revoked.' });
});

router.post('/request-reset', authLimiter, validateBody(resetRequestSchema), async (req, res) => {
  const lowerEmail = req.body.email.toLowerCase().trim();
  const user = await db.findOne('users', { email: lowerEmail });
  if (!user) {
    // Prevent email enumeration
    return res.json({
      success: true,
      message: 'If an account matches that email, a password reset instruction has been generated.',
    });
  }
  const resetToken = createPasswordResetToken(lowerEmail);
  return res.json({
    success: true,
    message: 'Password reset token generated (valid for 15 minutes).',
    // Only expose token directly in non-production when SMTP is not configured
    ...(process.env.NODE_ENV !== 'production' ? { devResetToken: resetToken } : {}),
  });
});

router.post('/reset-password', authLimiter, validateBody(resetConfirmSchema), async (req: AuthenticatedRequest, res) => {
  const email = consumePasswordResetToken(req.body.token);
  if (!email) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
  }
  const user = await db.findOne('users', { email });
  if (!user) {
    return res.status(404).json({ success: false, message: 'Account not found.' });
  }
  const passwordHash = await hashPassword(req.body.newPassword);
  await db.updateById('users', user.id, { passwordHash });
  await recordAuditLog(req, `Password reset completed for ${email}`, 'Auth & Security');
  return res.json({ success: true, message: 'Password updated securely. Please sign in.' });
});

router.get('/users', requireAuth, requireRoles('Super Admin', 'ICT Administrator', 'Principal'), async (_req, res) => {
  const users = await db.list('users');
  return res.json({
    success: true,
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      phone: u.phone,
      department: u.department,
      studentRegNo: u.studentRegNo,
      status: u.status,
      lastLoginAt: u.lastLoginAt,
    })),
  });
});

router.put('/users/:id', requireAuth, requireRoles('Super Admin', 'ICT Administrator'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('users', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'User account not found' });

  const { name, role, phone, department, status, studentRegNo, password } = req.body || {};
  if (role && !isValidRole(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role specified' });
  }
  if (role && role !== 'Super Admin' && existing.role === 'Super Admin') {
    const allSuperAdmins = (await db.list('users')).filter((u) => u.role === 'Super Admin' && u.status === 'Active');
    if (allSuperAdmins.length <= 1 && allSuperAdmins[0]?.id === existing.id) {
      return res.status(400).json({ success: false, message: 'Cannot demote the last active Super Admin account.' });
    }
  }
  if (status === 'Suspended' && existing.id === req.authUser!.sub) {
    return res.status(400).json({ success: false, message: 'Cannot suspend your own currently signed-in account.' });
  }

  const updates: Record<string, any> = {};
  if (typeof name === 'string' && name.trim()) updates.name = name.trim();
  if (role) updates.role = role;
  if (typeof phone === 'string') updates.phone = phone.trim();
  if (typeof department === 'string') updates.department = department.trim();
  if (status && ['Active', 'Suspended'].includes(status)) updates.status = status;
  if (typeof studentRegNo === 'string') updates.studentRegNo = studentRegNo.trim();
  if (typeof password === 'string' && password.length >= 6) {
    updates.passwordHash = await hashPassword(password);
  }

  const updated = await db.updateById('users', existing.id, updates);
  await recordAuditLog(req, `Updated user account ${updated.email} (${updated.role}, ${updated.status})`, 'Auth & Security');
  return res.json({
    success: true,
    user: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      phone: updated.phone,
      department: updated.department,
      studentRegNo: updated.studentRegNo,
      status: updated.status,
      lastLoginAt: updated.lastLoginAt,
    },
  });
});

router.delete('/users/:id', requireAuth, requireRoles('Super Admin'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('users', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'User account not found' });
  if (existing.id === req.authUser!.sub) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own active Super Admin session.' });
  }
  if (existing.role === 'Super Admin') {
    const allSuperAdmins = (await db.list('users')).filter((u) => u.role === 'Super Admin');
    if (allSuperAdmins.length <= 1) {
      return res.status(400).json({ success: false, message: 'Cannot delete the last remaining Super Admin account.' });
    }
  }
  await db.deleteById('users', existing.id);
  await recordAuditLog(req, `Deleted user account ${existing.email} (${existing.role})`, 'Auth & Security');
  return res.json({ success: true, message: `User account ${existing.email} removed.` });
});

router.get('/roles/matrix', requireAuth, async (_req, res) => {
  const overrides = await db.list('rolePermissions');
  const matrix: Record<string, any> = {};
  for (const role of ALL_ROLES) {
    const found = overrides.find((o) => o.role === role);
    matrix[role] = found?.permissions || getRolePermissions(role);
  }
  return res.json({ success: true, roles: ALL_ROLES, matrix });
});

router.put('/roles/matrix/:role', requireAuth, requireRoles('Super Admin'), async (req: AuthenticatedRequest, res) => {
  const roleName = decodeURIComponent(req.params.role);
  if (!isValidRole(roleName)) {
    return res.status(400).json({ success: false, message: 'Unknown institutional role' });
  }
  const updated = await db.upsert(
    'rolePermissions',
    { role: roleName },
    {
      id: `rp-${roleName}`,
      role: roleName,
      permissions: req.body.permissions,
      updatedBy: req.authUser!.name,
    }
  );
  await recordAuditLog(req, `Updated RBAC matrix for role '${roleName}'`, 'Auth & Security');
  return res.json({ success: true, rolePermission: updated });
});

export default router;
