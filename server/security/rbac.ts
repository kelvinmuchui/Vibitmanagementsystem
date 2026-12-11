import { UserRole } from '../../src/types';
import {
  ModuleId,
  PermissionAction,
  ModulePermission,
  ROLE_PERMISSION_MATRIX,
} from '../../src/utils/rbacAbacMatrix';

export type { ModuleId, PermissionAction, ModulePermission };

export const ALL_ROLES = Object.keys(ROLE_PERMISSION_MATRIX) as UserRole[];

export const PRIVILEGED_ADMIN_ROLES: UserRole[] = [
  'Super Admin',
  'Principal',
  'Deputy Principal',
  'ICT Administrator',
];

export const FINANCE_ROLES: UserRole[] = [
  'Super Admin',
  'Principal',
  'Finance Officer',
  'Accountant',
  'Cashier',
];

export const REGISTRAR_ROLES: UserRole[] = [
  'Super Admin',
  'Principal',
  'Deputy Principal',
  'Registrar',
  'Admissions Officer',
  'Academic Registrar',
];

export function isValidRole(role: string): role is UserRole {
  return role in ROLE_PERMISSION_MATRIX;
}

export function getRolePermissions(role: UserRole): Record<ModuleId, ModulePermission> {
  return ROLE_PERMISSION_MATRIX[role] || ROLE_PERMISSION_MATRIX['Guest'];
}

export function hasModulePermission(
  role: UserRole,
  moduleId: ModuleId,
  action: PermissionAction
): boolean {
  const matrix = getRolePermissions(role);
  const perms = matrix[moduleId];
  if (!perms) return false;
  return Boolean(perms[action]);
}
