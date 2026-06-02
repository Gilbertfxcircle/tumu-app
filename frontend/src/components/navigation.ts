import type { NavigationCategory } from '../types';
import { PERMISSIONS } from '../utils/constants';

export const NAVIGATION_ITEMS: NavigationCategory[] = [
  {
    id: 'main',
    label: 'Main',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/',
        icon: 'Dashboard',
        permission: PERMISSIONS.DASHBOARD_VIEW,
      },
    ],
  },
  {
    id: 'academic',
    label: 'Academic',
    items: [
      {
        id: 'students',
        label: 'Students',
        path: '/students',
        icon: 'School',
        permission: PERMISSIONS.STUDENTS_VIEW,
      },
      {
        id: 'classes',
        label: 'Classes',
        path: '/classes',
        icon: 'Class',
        permission: PERMISSIONS.CLASSES_VIEW,
      },
      {
        id: 'subjects',
        label: 'Subjects',
        path: '/subjects',
        icon: 'MenuBook',
        permission: PERMISSIONS.SUBJECTS_VIEW,
      },
      {
        id: 'timetable',
        label: 'Timetable',
        path: '/timetable',
        icon: 'Schedule',
        permission: PERMISSIONS.TIMETABLE_VIEW,
      },
      {
        id: 'exams',
        label: 'Exams',
        path: '/exams',
        icon: 'Quiz',
        permission: PERMISSIONS.EXAMS_VIEW,
      },
      {
        id: 'report-cards',
        label: 'Report Cards',
        path: '/report-cards',
        icon: 'Assessment',
        permission: PERMISSIONS.REPORT_CARDS_VIEW,
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      {
        id: 'fees',
        label: 'Fees',
        path: '/fees',
        icon: 'AccountBalance',
        permission: PERMISSIONS.FEES_VIEW,
      },
      {
        id: 'payments',
        label: 'Payments',
        path: '/payments',
        icon: 'Payment',
        permission: PERMISSIONS.PAYMENTS_VIEW,
      },
      {
        id: 'expenses',
        label: 'Expenses',
        path: '/expenses',
        icon: 'Receipt',
        permission: PERMISSIONS.EXPENSES_VIEW,
      },
      {
        id: 'invoices',
        label: 'Invoices',
        path: '/invoices',
        icon: 'Description',
        permission: PERMISSIONS.INVOICES_VIEW,
      },
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    items: [
      {
        id: 'staff-directory',
        label: 'Directory',
        path: '/staff',
        icon: 'People',
        permission: PERMISSIONS.STAFF_VIEW,
      },
      {
        id: 'staff-attendance',
        label: 'Attendance',
        path: '/staff/attendance',
        icon: 'FactCheck',
        permission: PERMISSIONS.ATTENDANCE_VIEW,
      },
      {
        id: 'staff-leave',
        label: 'Leave',
        path: '/staff/leave',
        icon: 'EventBusy',
        permission: PERMISSIONS.STAFF_VIEW,
      },
      {
        id: 'hr-leave',
        label: 'HR Leave',
        path: '/hr/leave',
        icon: 'EventBusy',
        permission: PERMISSIONS.HR_VIEW,
      },
      {
        id: 'hr-appraisals',
        label: 'Appraisals',
        path: '/hr/appraisals',
        icon: 'Star',
        permission: PERMISSIONS.HR_VIEW,
      },
    ],
  },
  {
    id: 'library',
    label: 'Library',
    items: [
      {
        id: 'library',
        label: 'Library',
        path: '/library',
        icon: 'LocalLibrary',
        permission: PERMISSIONS.LIBRARY_VIEW,
      },
    ],
  },
  {
    id: 'clinic',
    label: 'Clinic',
    items: [
      {
        id: 'clinic',
        label: 'Clinic',
        path: '/clinic',
        icon: 'LocalHospital',
        permission: PERMISSIONS.CLINIC_VIEW,
      },
    ],
  },
  {
    id: 'dormitory',
    label: 'Dormitory',
    items: [
      {
        id: 'dormitory',
        label: 'Dormitory',
        path: '/dormitory',
        icon: 'Hotel',
        permission: PERMISSIONS.DORMITORY_VIEW,
      },
    ],
  },
  {
    id: 'transport',
    label: 'Transport',
    items: [
      {
        id: 'transport',
        label: 'Transport',
        path: '/transport',
        icon: 'DirectionsBus',
        permission: PERMISSIONS.TRANSPORT_VIEW,
      },
    ],
  },
  {
    id: 'discipline',
    label: 'Discipline',
    items: [
      {
        id: 'discipline',
        label: 'Discipline',
        path: '/discipline',
        icon: 'Gavel',
        permission: PERMISSIONS.DISCIPLINE_VIEW,
      },
    ],
  },
  {
    id: 'visitors',
    label: 'Visitors',
    items: [
      {
        id: 'visitors',
        label: 'Visitors',
        path: '/visitors',
        icon: 'PersonAdd',
        permission: PERMISSIONS.VISITORS_VIEW,
      },
    ],
  },
  {
    id: 'communication',
    label: 'Communication',
    items: [
      {
        id: 'communication',
        label: 'Communication',
        path: '/communication',
        icon: 'Campaign',
        permission: PERMISSIONS.COMMUNICATION_VIEW,
      },
    ],
  },
  {
    id: 'payroll',
    label: 'Payroll',
    items: [
      {
        id: 'salary-structures',
        label: 'Salary Structures',
        path: '/payroll/salary',
        icon: 'AccountBalance',
        permission: PERMISSIONS.PAYROLL_VIEW,
      },
      {
        id: 'payroll-runs',
        label: 'Payroll Runs',
        path: '/payroll/runs',
        icon: 'PlayCircle',
        permission: PERMISSIONS.PAYROLL_VIEW,
      },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    items: [
      {
        id: 'inventory-stock',
        label: 'Stock',
        path: '/inventory',
        icon: 'Inventory',
        permission: PERMISSIONS.INVENTORY_VIEW,
      },
      {
        id: 'inventory-suppliers',
        label: 'Suppliers',
        path: '/inventory/suppliers',
        icon: 'LocalShipping',
        permission: PERMISSIONS.INVENTORY_VIEW,
      },
      {
        id: 'inventory-procurement',
        label: 'Procurement',
        path: '/inventory/procurement',
        icon: 'ShoppingCart',
        permission: PERMISSIONS.INVENTORY_VIEW,
      },
    ],
  },
  {
    id: 'parent-portal',
    label: 'Parent Portal',
    items: [
      {
        id: 'my-children',
        label: 'My Children',
        path: '/parent',
        icon: 'FamilyRestroom',
        permission: PERMISSIONS.PARENT_VIEW,
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        id: 'users',
        label: 'Users',
        path: '/admin/users',
        icon: 'ManageAccounts',
        permission: PERMISSIONS.USERS_VIEW,
      },
      {
        id: 'roles',
        label: 'Roles',
        path: '/admin/roles',
        icon: 'AdminPanelSettings',
        permission: PERMISSIONS.ROLES_VIEW,
      },
      {
        id: 'settings',
        label: 'Settings',
        path: '/admin/settings',
        icon: 'Settings',
        permission: PERMISSIONS.SETTINGS_VIEW,
      },
      {
        id: 'backup',
        label: 'Backup',
        path: '/admin/backup',
        icon: 'Backup',
        permission: PERMISSIONS.BACKUP_VIEW,
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        path: '/admin/audit',
        icon: 'History',
        permission: PERMISSIONS.AUDIT_VIEW,
      },
    ],
  },
];

export default NAVIGATION_ITEMS;
