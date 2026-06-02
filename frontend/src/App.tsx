import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Guards
import AuthGuard from './guards/AuthGuard';
import InstallGuard from './guards/InstallGuard';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import OTPVerificationPage from './pages/auth/OTPVerificationPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Installation
import InstallationWizard from './pages/installation/InstallationWizard';

// Dashboard
import DashboardPage from './pages/dashboard/DashboardPage';

// Students
import StudentListPage from './pages/students/StudentListPage';
import StudentDetailPage from './pages/students/StudentDetailPage';
import StudentFormPage from './pages/students/StudentFormPage';

// Staff
import StaffListPage from './pages/staff/StaffListPage';
import StaffDetailPage from './pages/staff/StaffDetailPage';

// Finance
const FeeStructureListPage = lazy(() => import('./pages/finance/FeeStructureListPage'));
const FeeStructureFormPage = lazy(() => import('./pages/finance/FeeStructureFormPage'));
const PaymentListPage = lazy(() => import('./pages/finance/PaymentListPage'));
const PaymentFormPage = lazy(() => import('./pages/finance/PaymentFormPage'));
const ExpenseListPage = lazy(() => import('./pages/finance/ExpenseListPage'));
const ExpenseFormPage = lazy(() => import('./pages/finance/ExpenseFormPage'));
const InvoiceListPage = lazy(() => import('./pages/finance/InvoiceListPage'));
const InvoiceDetailPage = lazy(() => import('./pages/finance/InvoiceDetailPage'));

// Exams
const ExamListPage = lazy(() => import('./pages/exams/ExamListPage'));
const ExamFormPage = lazy(() => import('./pages/exams/ExamFormPage'));
const ExamDetailPage = lazy(() => import('./pages/exams/ExamDetailPage'));
const MarksEntryPage = lazy(() => import('./pages/exams/MarksEntryPage'));
const ReportCardListPage = lazy(() => import('./pages/exams/ReportCardListPage'));
const ReportCardDetailPage = lazy(() => import('./pages/exams/ReportCardDetailPage'));

// Library
const BookListPage = lazy(() => import('./pages/library/BookListPage'));
const BookFormPage = lazy(() => import('./pages/library/BookFormPage'));
const BookDetailPage = lazy(() => import('./pages/library/BookDetailPage'));
const BorrowingListPage = lazy(() => import('./pages/library/BorrowingListPage'));
const IssueBookPage = lazy(() => import('./pages/library/IssueBookPage'));

// Academic
const ClassListPage = lazy(() => import('./pages/academic/ClassListPage'));
const ClassFormPage = lazy(() => import('./pages/academic/ClassFormPage'));
const SubjectListPage = lazy(() => import('./pages/academic/SubjectListPage'));
const SubjectFormPage = lazy(() => import('./pages/academic/SubjectFormPage'));

// Timetable
const TimetableViewPage = lazy(() => import('./pages/timetable/TimetableViewPage'));
const TimetableFormPage = lazy(() => import('./pages/timetable/TimetableFormPage'));

// Communication
const MessageListPage = lazy(() => import('./pages/communication/MessageListPage'));
const ComposeMessagePage = lazy(() => import('./pages/communication/ComposeMessagePage'));
const AnnouncementListPage = lazy(() => import('./pages/communication/AnnouncementListPage'));
const AnnouncementFormPage = lazy(() => import('./pages/communication/AnnouncementFormPage'));

// Discipline
const DisciplineListPage = lazy(() => import('./pages/discipline/DisciplineListPage'));
const DisciplineFormPage = lazy(() => import('./pages/discipline/DisciplineFormPage'));
const DisciplineDetailPage = lazy(() => import('./pages/discipline/DisciplineDetailPage'));

// Dormitory
const DormitoryListPage = lazy(() => import('./pages/dormitory/DormitoryListPage'));
const DormitoryDetailPage = lazy(() => import('./pages/dormitory/DormitoryDetailPage'));
const RoomAllocationPage = lazy(() => import('./pages/dormitory/RoomAllocationPage'));

// Transport
const VehicleListPage = lazy(() => import('./pages/transport/VehicleListPage'));
const VehicleFormPage = lazy(() => import('./pages/transport/VehicleFormPage'));
const RouteListPage = lazy(() => import('./pages/transport/RouteListPage'));
const RouteFormPage = lazy(() => import('./pages/transport/RouteFormPage'));

// Clinic
const ClinicVisitListPage = lazy(() => import('./pages/clinic/ClinicVisitListPage'));
const ClinicVisitFormPage = lazy(() => import('./pages/clinic/ClinicVisitFormPage'));
const MedicalRecordPage = lazy(() => import('./pages/clinic/MedicalRecordPage'));

// Inventory
const InventoryListPage = lazy(() => import('./pages/inventory/InventoryListPage'));
const InventoryFormPage = lazy(() => import('./pages/inventory/InventoryFormPage'));
const SupplierListPage = lazy(() => import('./pages/inventory/SupplierListPage'));
const ProcurementListPage = lazy(() => import('./pages/inventory/ProcurementListPage'));

// Visitors
const VisitorListPage = lazy(() => import('./pages/visitors/VisitorListPage'));
const VisitorFormPage = lazy(() => import('./pages/visitors/VisitorFormPage'));

// HR
const LeaveRequestListPage = lazy(() => import('./pages/hr/LeaveRequestListPage'));
const LeaveRequestFormPage = lazy(() => import('./pages/hr/LeaveRequestFormPage'));
const AppraisalListPage = lazy(() => import('./pages/hr/AppraisalListPage'));

// Payroll
const SalaryStructureListPage = lazy(() => import('./pages/payroll/SalaryStructureListPage'));
const PayrollRunPage = lazy(() => import('./pages/payroll/PayrollRunPage'));
const PayslipDetailPage = lazy(() => import('./pages/payroll/PayslipDetailPage'));

// Parent Portal
const ParentDashboardPage = lazy(() => import('./pages/parent/ParentDashboardPage'));
const ChildPerformancePage = lazy(() => import('./pages/parent/ChildPerformancePage'));

const LazyFallback = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
    <CircularProgress />
  </Box>
);

const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-otp" element={<OTPVerificationPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Installation Route */}
      <Route path="/install" element={<InstallationWizard />} />

      {/* Protected Routes */}
      <Route element={<AuthGuard />}>
        <Route element={<InstallGuard />}>
          <Route element={<MainLayout />}>
            {/* Dashboard */}
            <Route path="/" element={<DashboardPage />} />

            {/* Students */}
            <Route path="/students" element={<StudentListPage />} />
            <Route path="/students/new" element={<StudentFormPage />} />
            <Route path="/students/:id" element={<StudentDetailPage />} />
            <Route path="/students/:id/edit" element={<StudentFormPage />} />

            {/* Staff */}
            <Route path="/staff" element={<StaffListPage />} />
            <Route path="/staff/:id" element={<StaffDetailPage />} />

            {/* Finance */}
            <Route path="/fees" element={<Suspense fallback={<LazyFallback />}><FeeStructureListPage /></Suspense>} />
            <Route path="/fees/new" element={<Suspense fallback={<LazyFallback />}><FeeStructureFormPage /></Suspense>} />
            <Route path="/fees/:id/edit" element={<Suspense fallback={<LazyFallback />}><FeeStructureFormPage /></Suspense>} />
            <Route path="/payments" element={<Suspense fallback={<LazyFallback />}><PaymentListPage /></Suspense>} />
            <Route path="/payments/new" element={<Suspense fallback={<LazyFallback />}><PaymentFormPage /></Suspense>} />
            <Route path="/expenses" element={<Suspense fallback={<LazyFallback />}><ExpenseListPage /></Suspense>} />
            <Route path="/expenses/new" element={<Suspense fallback={<LazyFallback />}><ExpenseFormPage /></Suspense>} />
            <Route path="/invoices" element={<Suspense fallback={<LazyFallback />}><InvoiceListPage /></Suspense>} />
            <Route path="/invoices/:id" element={<Suspense fallback={<LazyFallback />}><InvoiceDetailPage /></Suspense>} />

            {/* Exams */}
            <Route path="/exams" element={<Suspense fallback={<LazyFallback />}><ExamListPage /></Suspense>} />
            <Route path="/exams/new" element={<Suspense fallback={<LazyFallback />}><ExamFormPage /></Suspense>} />
            <Route path="/exams/:id" element={<Suspense fallback={<LazyFallback />}><ExamDetailPage /></Suspense>} />
            <Route path="/exams/:id/edit" element={<Suspense fallback={<LazyFallback />}><ExamFormPage /></Suspense>} />
            <Route path="/exams/:id/marks" element={<Suspense fallback={<LazyFallback />}><MarksEntryPage /></Suspense>} />
            <Route path="/report-cards" element={<Suspense fallback={<LazyFallback />}><ReportCardListPage /></Suspense>} />
            <Route path="/report-cards/:id" element={<Suspense fallback={<LazyFallback />}><ReportCardDetailPage /></Suspense>} />

            {/* Library */}
            <Route path="/library" element={<Suspense fallback={<LazyFallback />}><BookListPage /></Suspense>} />
            <Route path="/library/books/new" element={<Suspense fallback={<LazyFallback />}><BookFormPage /></Suspense>} />
            <Route path="/library/books/:id" element={<Suspense fallback={<LazyFallback />}><BookDetailPage /></Suspense>} />
            <Route path="/library/books/:id/edit" element={<Suspense fallback={<LazyFallback />}><BookFormPage /></Suspense>} />
            <Route path="/library/borrowings" element={<Suspense fallback={<LazyFallback />}><BorrowingListPage /></Suspense>} />
            <Route path="/library/issue" element={<Suspense fallback={<LazyFallback />}><IssueBookPage /></Suspense>} />

            {/* Academic */}
            <Route path="/classes" element={<Suspense fallback={<LazyFallback />}><ClassListPage /></Suspense>} />
            <Route path="/classes/new" element={<Suspense fallback={<LazyFallback />}><ClassFormPage /></Suspense>} />
            <Route path="/classes/:id/edit" element={<Suspense fallback={<LazyFallback />}><ClassFormPage /></Suspense>} />
            <Route path="/subjects" element={<Suspense fallback={<LazyFallback />}><SubjectListPage /></Suspense>} />
            <Route path="/subjects/new" element={<Suspense fallback={<LazyFallback />}><SubjectFormPage /></Suspense>} />
            <Route path="/subjects/:id/edit" element={<Suspense fallback={<LazyFallback />}><SubjectFormPage /></Suspense>} />

            {/* Timetable */}
            <Route path="/timetable" element={<Suspense fallback={<LazyFallback />}><TimetableViewPage /></Suspense>} />
            <Route path="/timetable/new" element={<Suspense fallback={<LazyFallback />}><TimetableFormPage /></Suspense>} />
            <Route path="/timetable/:id" element={<Suspense fallback={<LazyFallback />}><TimetableViewPage /></Suspense>} />
            <Route path="/timetable/:id/edit" element={<Suspense fallback={<LazyFallback />}><TimetableFormPage /></Suspense>} />

            {/* Communication */}
            <Route path="/communication" element={<Suspense fallback={<LazyFallback />}><MessageListPage /></Suspense>} />
            <Route path="/communication/compose" element={<Suspense fallback={<LazyFallback />}><ComposeMessagePage /></Suspense>} />
            <Route path="/communication/announcements" element={<Suspense fallback={<LazyFallback />}><AnnouncementListPage /></Suspense>} />
            <Route path="/communication/announcements/new" element={<Suspense fallback={<LazyFallback />}><AnnouncementFormPage /></Suspense>} />
            <Route path="/communication/announcements/:id/edit" element={<Suspense fallback={<LazyFallback />}><AnnouncementFormPage /></Suspense>} />

            {/* Discipline */}
            <Route path="/discipline" element={<Suspense fallback={<LazyFallback />}><DisciplineListPage /></Suspense>} />
            <Route path="/discipline/new" element={<Suspense fallback={<LazyFallback />}><DisciplineFormPage /></Suspense>} />
            <Route path="/discipline/:id" element={<Suspense fallback={<LazyFallback />}><DisciplineDetailPage /></Suspense>} />

            {/* Dormitory */}
            <Route path="/dormitory" element={<Suspense fallback={<LazyFallback />}><DormitoryListPage /></Suspense>} />
            <Route path="/dormitory/new" element={<Suspense fallback={<LazyFallback />}><DormitoryDetailPage /></Suspense>} />
            <Route path="/dormitory/:id" element={<Suspense fallback={<LazyFallback />}><DormitoryDetailPage /></Suspense>} />
            <Route path="/dormitory/rooms/:id/allocate" element={<Suspense fallback={<LazyFallback />}><RoomAllocationPage /></Suspense>} />

            {/* Transport */}
            <Route path="/transport" element={<Suspense fallback={<LazyFallback />}><VehicleListPage /></Suspense>} />
            <Route path="/transport/vehicles/new" element={<Suspense fallback={<LazyFallback />}><VehicleFormPage /></Suspense>} />
            <Route path="/transport/vehicles/:id/edit" element={<Suspense fallback={<LazyFallback />}><VehicleFormPage /></Suspense>} />
            <Route path="/transport/routes" element={<Suspense fallback={<LazyFallback />}><RouteListPage /></Suspense>} />
            <Route path="/transport/routes/new" element={<Suspense fallback={<LazyFallback />}><RouteFormPage /></Suspense>} />
            <Route path="/transport/routes/:id/edit" element={<Suspense fallback={<LazyFallback />}><RouteFormPage /></Suspense>} />

            {/* Clinic */}
            <Route path="/clinic" element={<Suspense fallback={<LazyFallback />}><ClinicVisitListPage /></Suspense>} />
            <Route path="/clinic/visits/new" element={<Suspense fallback={<LazyFallback />}><ClinicVisitFormPage /></Suspense>} />
            <Route path="/clinic/records/:studentId" element={<Suspense fallback={<LazyFallback />}><MedicalRecordPage /></Suspense>} />

            {/* Inventory */}
            <Route path="/inventory" element={<Suspense fallback={<LazyFallback />}><InventoryListPage /></Suspense>} />
            <Route path="/inventory/new" element={<Suspense fallback={<LazyFallback />}><InventoryFormPage /></Suspense>} />
            <Route path="/inventory/:id/edit" element={<Suspense fallback={<LazyFallback />}><InventoryFormPage /></Suspense>} />
            <Route path="/inventory/suppliers" element={<Suspense fallback={<LazyFallback />}><SupplierListPage /></Suspense>} />
            <Route path="/inventory/procurement" element={<Suspense fallback={<LazyFallback />}><ProcurementListPage /></Suspense>} />

            {/* Visitors */}
            <Route path="/visitors" element={<Suspense fallback={<LazyFallback />}><VisitorListPage /></Suspense>} />
            <Route path="/visitors/new" element={<Suspense fallback={<LazyFallback />}><VisitorFormPage /></Suspense>} />

            {/* HR */}
            <Route path="/hr/leave" element={<Suspense fallback={<LazyFallback />}><LeaveRequestListPage /></Suspense>} />
            <Route path="/hr/leave/new" element={<Suspense fallback={<LazyFallback />}><LeaveRequestFormPage /></Suspense>} />
            <Route path="/hr/appraisals" element={<Suspense fallback={<LazyFallback />}><AppraisalListPage /></Suspense>} />

            {/* Payroll */}
            <Route path="/payroll/salary" element={<Suspense fallback={<LazyFallback />}><SalaryStructureListPage /></Suspense>} />
            <Route path="/payroll/runs" element={<Suspense fallback={<LazyFallback />}><PayrollRunPage /></Suspense>} />
            <Route path="/payroll/payslips/:id" element={<Suspense fallback={<LazyFallback />}><PayslipDetailPage /></Suspense>} />

            {/* Parent Portal */}
            <Route path="/parent" element={<Suspense fallback={<LazyFallback />}><ParentDashboardPage /></Suspense>} />
            <Route path="/parent/child/:id/performance" element={<Suspense fallback={<LazyFallback />}><ChildPerformancePage /></Suspense>} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
};

export default App;
