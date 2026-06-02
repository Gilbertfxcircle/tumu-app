export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  DIRECTOR: 'director',
  HEADTEACHER: 'headteacher',
  DOS: 'dos',
  BURSAR: 'bursar',
  TEACHER: 'teacher',
  LIBRARIAN: 'librarian',
  NURSE: 'nurse',
  SECRETARY: 'secretary',
  SECURITY: 'security',
  PARENT: 'parent',
  STUDENT: 'student',
} as const;

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard.view',

  // Students
  STUDENTS_VIEW: 'students.view',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_EDIT: 'students.edit',
  STUDENTS_DELETE: 'students.delete',

  // Staff
  STAFF_VIEW: 'staff.view',
  STAFF_CREATE: 'staff.create',
  STAFF_EDIT: 'staff.edit',
  STAFF_DELETE: 'staff.delete',

  // Academic
  CLASSES_VIEW: 'classes.view',
  CLASSES_MANAGE: 'classes.manage',
  SUBJECTS_VIEW: 'subjects.view',
  SUBJECTS_MANAGE: 'subjects.manage',
  TIMETABLE_VIEW: 'timetable.view',
  TIMETABLE_MANAGE: 'timetable.manage',
  EXAMS_VIEW: 'exams.view',
  EXAMS_MANAGE: 'exams.manage',
  REPORT_CARDS_VIEW: 'report_cards.view',
  REPORT_CARDS_MANAGE: 'report_cards.manage',

  // Finance
  FEES_VIEW: 'fees.view',
  FEES_MANAGE: 'fees.manage',
  PAYMENTS_VIEW: 'payments.view',
  PAYMENTS_RECORD: 'payments.record',
  EXPENSES_VIEW: 'expenses.view',
  EXPENSES_MANAGE: 'expenses.manage',
  INVOICES_VIEW: 'invoices.view',
  INVOICES_MANAGE: 'invoices.manage',

  // Attendance
  ATTENDANCE_VIEW: 'attendance.view',
  ATTENDANCE_RECORD: 'attendance.record',

  // Library
  LIBRARY_VIEW: 'library.view',
  LIBRARY_MANAGE: 'library.manage',

  // Clinic
  CLINIC_VIEW: 'clinic.view',
  CLINIC_MANAGE: 'clinic.manage',

  // Dormitory
  DORMITORY_VIEW: 'dormitory.view',
  DORMITORY_MANAGE: 'dormitory.manage',

  // Transport
  TRANSPORT_VIEW: 'transport.view',
  TRANSPORT_MANAGE: 'transport.manage',

  // Discipline
  DISCIPLINE_VIEW: 'discipline.view',
  DISCIPLINE_MANAGE: 'discipline.manage',

  // Visitors
  VISITORS_VIEW: 'visitors.view',
  VISITORS_MANAGE: 'visitors.manage',

  // Communication
  COMMUNICATION_VIEW: 'communication.view',
  COMMUNICATION_MANAGE: 'communication.manage',

  // HR
  HR_VIEW: 'hr.view',
  HR_MANAGE: 'hr.manage',

  // Payroll
  PAYROLL_VIEW: 'payroll.view',
  PAYROLL_MANAGE: 'payroll.manage',

  // Inventory
  INVENTORY_VIEW: 'inventory.view',
  INVENTORY_MANAGE: 'inventory.manage',

  // Parent Portal
  PARENT_VIEW: 'parent.view',

  // Administration
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  ROLES_VIEW: 'roles.view',
  ROLES_MANAGE: 'roles.manage',
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_MANAGE: 'settings.manage',
  BACKUP_VIEW: 'backup.view',
  BACKUP_MANAGE: 'backup.manage',
  AUDIT_VIEW: 'audit.view',
} as const;

export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'graduated', label: 'Graduated' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'expelled', label: 'Expelled' },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export const ACADEMIC_TERMS = [
  { value: 1, label: 'Term 1' },
  { value: 2, label: 'Term 2' },
  { value: 3, label: 'Term 3' },
  { value: 4, label: 'Term 4' },
];

export const GRADING_SYSTEMS = [
  { value: 'percentage', label: 'Percentage (0-100%)' },
  { value: 'grade', label: 'Letter Grade (A-F)' },
  { value: 'gpa', label: 'Grade Point Average (0-4.0)' },
];

export const CONTRACT_TYPES = [
  { value: 'permanent', label: 'Permanent' },
  { value: 'contract', label: 'Contract' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'intern', label: 'Intern' },
];

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const APP_NAME = 'Delta Plax ScholarGrid';
export const COMPANY_NAME = 'Delta Plax Technologies';
export const SLOGAN = 'Building Smart Solutions for Smart Institutions';
export const COPYRIGHT = '\u00A9 2026-2035 Delta Plax Technologies';
export const FOUNDER = 'Tumusiime Gilbert';
