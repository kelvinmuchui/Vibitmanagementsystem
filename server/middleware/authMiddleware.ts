import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { verifyAuthToken, AuthTokenPayload } from '../security/auth';
import { hasModulePermission, ModuleId, PermissionAction, isValidRole } from '../security/rbac';
import { UserRole } from '../../src/types';
import { db } from '../services/persistenceAdapter';

export interface AuthenticatedRequest extends Request {
  authUser?: AuthTokenPayload;
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return null;
  return parts[1].trim() || null;
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyAuthToken(token);
    if (payload && isValidRole(payload.role)) {
      const user = await db.findById('users', payload.sub);
      if (user && user.status === 'Active') {
        req.authUser = {
          ...payload,
          role: user.role as UserRole,
          name: user.name,
          department: user.department,
          studentRegNo: user.studentRegNo,
        };
      }
    }
  }
  next();
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in to continue.',
    });
    return;
  }

  const payload = verifyAuthToken(token);
  if (!payload || !isValidRole(payload.role)) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session.',
    });
    return;
  }

  const user = await db.findById('users', payload.sub);
  if (!user || user.status !== 'Active') {
    res.status(403).json({
      success: false,
      message: 'Account is inactive or no longer authorized.',
    });
    return;
  }

  // Always derive authoritative role & attributes from the database, never from client claims
  req.authUser = {
    ...payload,
    role: user.role as UserRole,
    name: user.name,
    department: user.department,
    studentRegNo: user.studentRegNo,
  };
  next();
}

export function requirePermission(moduleId: ModuleId, action: PermissionAction) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.authUser) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    // Super Admin always retains full institutional CRUD & governance authority
    let allowed =
      req.authUser.role === 'Super Admin'
        ? true
        : hasModulePermission(req.authUser.role, moduleId, action);
    if (req.authUser.role !== 'Super Admin') {
      const customRoleDoc = await db.findOne('rolePermissions', { role: req.authUser.role });
      if (customRoleDoc?.permissions?.[moduleId]?.[action] !== undefined) {
        allowed = Boolean(customRoleDoc.permissions[moduleId][action]);
      }
    }

    if (!allowed) {
      await recordAuditLog(req, `Denied ${action} on ${moduleId}`, 'Security & RBAC', {
        attemptedModule: moduleId,
        attemptedAction: action,
      });
      res.status(403).json({
        success: false,
        message: `Access denied: role '${req.authUser.role}' lacks '${action}' permission for '${moduleId}'.`,
      });
      return;
    }

    next();
  };
}

export function requireRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied: requires one of [${roles.join(', ')}].`,
      });
      return;
    }
    next();
  };
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export async function recordAuditLog(
  req: AuthenticatedRequest,
  action: string,
  moduleName: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]) ||
      req.ip ||
      '127.0.0.1';
    await db.insert('auditLogs', {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: req.authUser?.sub || 'anonymous',
      userName: req.authUser?.name || 'Anonymous Request',
      role: req.authUser?.role || 'Guest',
      action,
      module: moduleName,
      timestamp: new Date().toISOString(),
      ipAddress: String(ip).trim(),
      metadata,
    });
  } catch {
    // Non-blocking audit persistence
  }
}
