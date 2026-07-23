import { UserRole, User, Student, ExamResult, FeeInvoice, LMSCourse, CourseAssessment } from '../types';

export type ModuleId =
  | 'dashboard'
  | 'students'
  | 'admissions'
  | 'coffee-agri'
  | 'academic-cbet'
  | 'lms'
  | 'examinations'
  | 'attendance'
  | 'finance'
  | 'hr-inventory'
  | 'crm-comm'
  | 'ai-studio'
  | 'audit-settings';

export type PermissionAction =
  | 'canView'
  | 'canEdit'
  | 'canDelete'
  | 'canExport'
  | 'canApprove'
  | 'canReject'
  | 'canPublish'
  | 'canArchive'
  | 'canRestore'
  | 'canPrint'
  | 'canDownload'
  | 'canAssign'
  | 'canGenerateReports';

export interface ModulePermission {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
  canApprove: boolean;
  canReject: boolean;
  canPublish: boolean;
  canArchive: boolean;
  canRestore: boolean;
  canPrint: boolean;
  canDownload: boolean;
  canAssign: boolean;
  canGenerateReports: boolean;
}

/**
 * DEFAULT ROLE PERMISSION MATRIX
 * Defines base RBAC capabilities for each role across all system modules.
 */
export const ROLE_PERMISSION_MATRIX: Record<UserRole, Record<ModuleId, ModulePermission>> = {
  'Super Admin': createFullPermissions(true),
  'Principal': {
    'dashboard': createModulePerms({ canView: true, canExport: true, canPrint: true, canGenerateReports: true }),
    'students': createModulePerms({ canView: true, canExport: true, canPrint: true, canGenerateReports: true }),
    'admissions': createModulePerms({ canView: true, canApprove: true, canReject: true, canExport: true, canGenerateReports: true }),
    'coffee-agri': createModulePerms({ canView: true, canExport: true, canGenerateReports: true }),
    'academic-cbet': createModulePerms({ canView: true, canApprove: true, canExport: true, canGenerateReports: true }),
    'lms': createModulePerms({ canView: true, canExport: true }),
    'examinations': createModulePerms({ canView: true, canApprove: true, canPublish: true, canExport: true, canGenerateReports: true }),
    'attendance': createModulePerms({ canView: true, canExport: true, canGenerateReports: true }),
    'finance': createModulePerms({ canView: true, canExport: true, canPrint: true, canGenerateReports: true }),
    'hr-inventory': createModulePerms({ canView: true, canApprove: true, canExport: true, canGenerateReports: true }),
    'crm-comm': createModulePerms({ canView: true, canExport: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: true, canExport: true, canGenerateReports: true })
  },
  'Deputy Principal': {
    'dashboard': createModulePerms({ canView: true, canExport: true, canGenerateReports: true }),
    'students': createModulePerms({ canView: true, canExport: true, canGenerateReports: true }),
    'admissions': createModulePerms({ canView: true, canApprove: true, canReject: true, canExport: true }),
    'coffee-agri': createModulePerms({ canView: true, canExport: true }),
    'academic-cbet': createModulePerms({ canView: true, canApprove: true, canEdit: true, canExport: true }),
    'lms': createModulePerms({ canView: true, canExport: true }),
    'examinations': createModulePerms({ canView: true, canApprove: true, canExport: true, canGenerateReports: true }),
    'attendance': createModulePerms({ canView: true, canExport: true }),
    'finance': createModulePerms({ canView: true, canExport: true }),
    'hr-inventory': createModulePerms({ canView: true, canExport: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: true })
  },
  'Registrar': {
    'dashboard': createModulePerms({ canView: true, canExport: true }),
    'students': createModulePerms({ canView: true, canEdit: true, canAssign: true, canExport: true, canPrint: true }),
    'admissions': createModulePerms({ canView: true, canEdit: true, canApprove: true, canReject: true, canExport: true, canAssign: true }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: true, canEdit: true, canExport: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: true, canPrint: true, canDownload: true }),
    'attendance': createModulePerms({ canView: true, canExport: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Admissions Officer': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true, canEdit: true }),
    'admissions': createModulePerms({ canView: true, canEdit: true, canApprove: true, canReject: true, canExport: true }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Finance Officer': {
    'dashboard': createModulePerms({ canView: true, canExport: true, canGenerateReports: true }),
    'students': createModulePerms({ canView: true, canExport: true }),
    'admissions': createModulePerms({ canView: true }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: true, canEdit: true, canApprove: true, canExport: true, canPrint: true, canGenerateReports: true }),
    'hr-inventory': createModulePerms({ canView: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Accountant': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: true, canEdit: true, canExport: true, canPrint: true }),
    'hr-inventory': createModulePerms({ canView: true }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Cashier': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: true, canEdit: true, canPrint: true }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Academic Registrar': {
    'dashboard': createModulePerms({ canView: true, canExport: true }),
    'students': createModulePerms({ canView: true, canEdit: true, canExport: true }),
    'admissions': createModulePerms({ canView: true }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: true, canEdit: true, canApprove: true, canPublish: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: true, canEdit: true, canApprove: true, canPublish: true, canPrint: true }),
    'attendance': createModulePerms({ canView: true, canExport: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Dean': {
    'dashboard': createModulePerms({ canView: true, canExport: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: true }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: true, canApprove: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: true, canApprove: true }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Head of Department': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: true, canEdit: true, canApprove: true }),
    'lms': createModulePerms({ canView: true, canEdit: true, canPublish: true }),
    'examinations': createModulePerms({ canView: true, canEdit: true, canApprove: true }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Trainer / Lecturer': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: true, canEdit: true }),
    'academic-cbet': createModulePerms({ canView: true, canEdit: true }),
    'lms': createModulePerms({ canView: true, canEdit: true, canPublish: true }),
    'examinations': createModulePerms({ canView: true, canEdit: true }),
    'attendance': createModulePerms({ canView: true, canEdit: true, canAssign: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Exam Officer': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: true, canEdit: true, canApprove: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: true, canEdit: true, canApprove: true, canPublish: true, canPrint: true }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Lab Technician': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: true, canEdit: true }),
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true, canEdit: true }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Library Staff': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true, canEdit: true }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'ICT Administrator': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true, canEdit: true }),
    'admissions': createModulePerms({ canView: true }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: true, canEdit: true }),
    'examinations': createModulePerms({ canView: true }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: true, canEdit: true })
  },
  'HR Officer': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: false }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: true, canEdit: true, canApprove: true }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Procurement Officer': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: false }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: false }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: true }),
    'hr-inventory': createModulePerms({ canView: true, canEdit: true }),
    'crm-comm': createModulePerms({ canView: false }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Student': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }), // ABAC restricted to self
    'admissions': createModulePerms({ canView: true }), // ABAC restricted to own application
    'coffee-agri': createModulePerms({ canView: true }), // Read only lab notes
    'academic-cbet': createModulePerms({ canView: true, canPrint: true, canDownload: true }), // ABAC restricted to own units
    'lms': createModulePerms({ canView: true, canDownload: true }),
    'examinations': createModulePerms({ canView: true, canPrint: true, canDownload: true }), // ABAC restricted to own grades
    'attendance': createModulePerms({ canView: true }), // ABAC restricted to self
    'finance': createModulePerms({ canView: true, canPrint: true, canDownload: true }), // ABAC restricted to own fee statement
    'hr-inventory': createModulePerms({ canView: true }), // Library book search only
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: true }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Parent / Guardian': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }), // ABAC restricted to ward
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: true }), // ABAC ward report
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: true, canPrint: true }), // ABAC ward transcript
    'attendance': createModulePerms({ canView: true }), // ABAC ward attendance
    'finance': createModulePerms({ canView: true, canPrint: true }), // ABAC ward fee statement & payment
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Sponsor': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }),
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: false }),
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: true }),
    'attendance': createModulePerms({ canView: true }),
    'finance': createModulePerms({ canView: true, canPrint: true, canExport: true }), // Sponsored students fee statements
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Industry Partner': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: true }), // Placement candidates
    'admissions': createModulePerms({ canView: false }),
    'coffee-agri': createModulePerms({ canView: true }),
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: true }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  },
  'Guest': {
    'dashboard': createModulePerms({ canView: true }),
    'students': createModulePerms({ canView: false }),
    'admissions': createModulePerms({ canView: true }), // Can apply online
    'coffee-agri': createModulePerms({ canView: true }), // Public course info
    'academic-cbet': createModulePerms({ canView: true }),
    'lms': createModulePerms({ canView: false }),
    'examinations': createModulePerms({ canView: false }),
    'attendance': createModulePerms({ canView: false }),
    'finance': createModulePerms({ canView: false }),
    'hr-inventory': createModulePerms({ canView: false }),
    'crm-comm': createModulePerms({ canView: true }),
    'ai-studio': createModulePerms({ canView: false }),
    'audit-settings': createModulePerms({ canView: false })
  }
};

/**
 * Helper to construct a full module permission record
 */
function createModulePerms(overrides: Partial<ModulePermission>): ModulePermission {
  return {
    canView: false,
    canEdit: false,
    canDelete: false,
    canExport: false,
    canApprove: false,
    canReject: false,
    canPublish: false,
    canArchive: false,
    canRestore: false,
    canPrint: false,
    canDownload: false,
    canAssign: false,
    canGenerateReports: false,
    ...overrides
  };
}

function createFullPermissions(enabled: boolean): Record<ModuleId, ModulePermission> {
  const modules: ModuleId[] = [
    'dashboard', 'students', 'admissions', 'coffee-agri', 'academic-cbet',
    'lms', 'examinations', 'attendance', 'finance', 'hr-inventory',
    'crm-comm', 'ai-studio', 'audit-settings'
  ];
  const result: any = {};
  modules.forEach(m => {
    result[m] = {
      canView: enabled,
      canEdit: enabled,
      canDelete: enabled,
      canExport: enabled,
      canApprove: enabled,
      canReject: enabled,
      canPublish: enabled,
      canArchive: enabled,
      canRestore: enabled,
      canPrint: enabled,
      canDownload: enabled,
      canAssign: enabled,
      canGenerateReports: enabled
    };
  });
  return result;
}

/**
 * ATTRIBUTE-BASED ACCESS CONTROL (ABAC) EVALUATORS
 * Enforces dynamic runtime contextual constraints (e.g., student ownership, course assignment, department match)
 */
export class ABACEvaluator {
  /**
   * Evaluates whether a student record is accessible by the active user
   */
  static canAccessStudent(user: User, student: Student): boolean {
    if (user.role === 'Super Admin' || user.role === 'Principal' || user.role === 'Registrar') return true;
    if (user.role === 'Student') return student.id === user.id || student.regNo === user.studentRegNo;
    if (user.role === 'Parent / Guardian') return student.guardianName.toLowerCase().includes(user.name.toLowerCase());
    if (user.role === 'Trainer / Lecturer') return student.department === user.department;
    return true;
  }

  /**
   * Evaluates whether a lecturer can modify a course assessment
   */
  static canManageCourseAssessment(user: User, courseTitle: string, assignedTeachers: string[] = []): boolean {
    if (user.role === 'Super Admin' || user.role === 'Principal' || user.role === 'Academic Registrar') return true;
    if (user.role === 'Trainer / Lecturer') {
      return assignedTeachers.some(t => t.toLowerCase().includes(user.name.toLowerCase()) || user.name.toLowerCase().includes(t.toLowerCase()));
    }
    return false;
  }

  /**
   * Evaluates fee statement / invoice access
   */
  static canAccessInvoice(user: User, invoice: FeeInvoice): boolean {
    if (['Super Admin', 'Principal', 'Finance Officer', 'Accountant', 'Cashier'].includes(user.role)) return true;
    if (user.role === 'Student') return invoice.studentId === user.id || invoice.regNo === user.studentRegNo;
    return false;
  }
}
