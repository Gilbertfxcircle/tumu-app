export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: Role;
  isActive: boolean;
  lastLogin: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  permissions: string[];
}

export interface School {
  id: string;
  name: string;
  motto: string;
  logoUrl: string;
  address: string;
  email: string;
  phone: string;
  registrationNumber: string;
  academicYearStart: string;
  academicYearEnd: string;
}

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  nationality: string;
  religion: string;
  classId: string;
  className: string;
  streamId: string;
  streamName: string;
  parentId: string;
  photoUrl: string;
  enrollmentDate: string;
  status: string;
}

export interface Staff {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  department: string;
  designation: string;
  qualification: string;
  dateJoined: string;
  status: string;
  contractType: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks: string;
}

export interface AcademicStatsData {
  totalStudents: number;
  todayAttendance: number;
  averagePassRate: number;
  activeClasses: number;
}

export interface FinanceOverviewData {
  totalRevenue: number;
  outstandingFees: number;
  monthlyExpenses: number;
  collectionRate: number;
}

export interface StaffStatusData {
  totalStaff: number;
  presentToday: number;
  onLeave: number;
  openPositions: number;
}

export interface LibraryStatsData {
  totalBooks: number;
  borrowedBooks: number;
  overdueBooks: number;
  membersActive: number;
}

export interface DashboardStats {
  academicStats: AcademicStatsData;
  financeOverview: FinanceOverviewData;
  staffStatus: StaffStatusData;
  libraryStats: LibraryStatsData;
  clinicAlerts: number;
  disciplineCases: number;
  transportStatus: number;
  visitorCount: number;
  securityAlerts: number;
  upcomingEvents: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  detail?: string;
  statusCode: number;
}

export interface InstallationData {
  schoolInfo: {
    name: string;
    motto: string;
    address: string;
    email: string;
    phone: string;
    registrationNumber: string;
    logo?: File | null;
  };
  academicConfig: {
    academicYearStart: string;
    academicYearEnd: string;
    numberOfTerms: number;
    gradingSystem: string;
  };
  adminAccounts: AdminAccountEntry[];
}

export interface AdminAccountEntry {
  role: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  permission?: string;
  children?: NavigationItem[];
}

export interface NavigationCategory {
  id: string;
  label: string;
  items: NavigationItem[];
}

export interface FeeStructure {
  id: string;
  schoolId: string;
  classId: string;
  term: string;
  year: number;
  amount: number;
  description: string;
  feeType: string;
}

export interface Payment {
  id: string;
  schoolId: string;
  studentId: string;
  feeStructureId: string;
  amount: number;
  paymentMethod: string;
  transactionRef: string;
  paymentDate: string;
  receivedBy: string;
  status: string;
}

export interface Expense {
  id: string;
  schoolId: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  approvedBy: string;
  receiptUrl: string;
  status: string;
}

export interface Invoice {
  id: string;
  schoolId: string;
  studentId: string;
  term: string;
  year: number;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: string;
}

export interface Examination {
  id: string;
  schoolId: string;
  name: string;
  examType: string;
  term: string;
  year: number;
  startDate: string;
  endDate: string;
  status: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  subjectId: string;
  marks: number;
  grade: string;
  remarks: string;
  gradedBy: string;
}

export interface ReportCard {
  id: string;
  schoolId: string;
  studentId: string;
  term: string;
  year: number;
  classId: string;
  totalMarks: number;
  average: number;
  rank: number;
  teacherRemarks: string;
  headRemarks: string;
  generatedAt: string;
}

export interface RankingEntry {
  studentId: string;
  studentName: string;
  totalMarks: number;
  average: number;
  rank: number;
}

export interface RankingResponse {
  examId: string;
  classId: string;
  rankings: RankingEntry[];
}

export interface Book {
  id: string;
  schoolId: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  yearPublished: number;
  totalCopies: number;
  availableCopies: number;
}

export interface Borrowing {
  id: string;
  schoolId: string;
  bookId: string;
  borrowerId: string;
  borrowerType: string;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  fineAmount: number | null;
}

export interface LibraryStats {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCount: number;
  overdueCount: number;
}

export interface Stream {
  id: string;
  classId: string;
  name: string;
}

export interface ClassInfo {
  id: string;
  schoolId: string;
  name: string;
  level: number | null;
  capacity: number | null;
  classTeacherId: string | null;
  streams: Stream[];
}

export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  code: string | null;
  department: string | null;
  isElective: boolean;
}

export interface Curriculum {
  id: string;
  schoolId: string;
  subjectId: string;
  classId: string;
  term: string | null;
  year: number | null;
  syllabusUrl: string | null;
}

export interface TimetableSlot {
  id: string;
  timetableId: string;
  dayOfWeek: number;
  startTime: string | null;
  endTime: string | null;
  subjectId: string | null;
  teacherId: string | null;
  room: string | null;
}

export interface TimetableInfo {
  id: string;
  schoolId: string;
  classId: string;
  term: string | null;
  year: number | null;
  isActive: boolean;
  slots: TimetableSlot[];
}

export interface Message {
  id: string;
  schoolId: string;
  senderId: string;
  recipientId: string;
  subject: string | null;
  body: string | null;
  isRead: boolean;
  sentAt: string;
}

export interface Announcement {
  id: string;
  schoolId: string;
  title: string;
  content: string | null;
  targetAudience: string | null;
  priority: string;
  createdBy: string | null;
  publishDate: string | null;
  expiryDate: string | null;
  isActive: boolean;
}

export interface DisciplineCase {
  id: string;
  schoolId: string;
  studentId: string;
  reportedBy: string | null;
  incidentDate: string | null;
  category: string | null;
  description: string | null;
  severity: string | null;
  actionTaken: string | null;
  status: string;
  resolvedDate: string | null;
  parentNotified: boolean;
}

export interface DormitoryInfo {
  id: string;
  schoolId: string;
  name: string;
  gender: string | null;
  capacity: number | null;
  wardenId: string | null;
  floorCount: number | null;
  rooms: Room[];
}

export interface Room {
  id: string;
  dormitoryId: string;
  roomNumber: string;
  capacity: number | null;
  currentOccupancy: number;
  floor: number | null;
}

export interface BedAllocation {
  id: string;
  roomId: string;
  studentId: string;
  bedNumber: string | null;
  allocatedDate: string | null;
  vacatedDate: string | null;
  status: string;
}

export interface OccupancyStats {
  totalCapacity: number;
  totalOccupied: number;
  occupancyPercentage: number;
  byDormitory: DormitoryOccupancyStat[];
}

export interface DormitoryOccupancyStat {
  dormitoryId: string;
  dormitoryName: string;
  totalCapacity: number;
  totalOccupied: number;
  occupancyPercentage: number;
}

export interface Vehicle {
  id: string;
  schoolId: string;
  registration: string;
  makeModel: string | null;
  capacity: number | null;
  driverName: string | null;
  driverPhone: string | null;
  insuranceExpiry: string | null;
  status: string;
}

export interface TransportRoute {
  id: string;
  schoolId: string;
  name: string;
  description: string | null;
  vehicleId: string | null;
  departureTime: string | null;
  returnTime: string | null;
  feePerTerm: number | null;
  stops: RouteStop[];
}

export interface RouteStop {
  id: string;
  routeId: string;
  stopName: string;
  stopOrder: number;
  pickupTime: string | null;
}

export interface StudentTransport {
  id: string;
  studentId: string;
  routeId: string;
  stopId: string | null;
  term: string | null;
  year: number | null;
}

export interface ClinicVisit {
  id: string;
  schoolId: string;
  patientId: string;
  patientType: string;
  complaint: string | null;
  diagnosis: string | null;
  treatment: string | null;
  prescribedMedication: string | null;
  visitDate: string;
  attendedBy: string | null;
  followUpDate: string | null;
  status: string;
}

export interface MedicalRecord {
  id: string;
  schoolId: string;
  studentId: string;
  bloodType: string | null;
  allergies: string | null;
  chronicConditions: string | null;
  vaccinations: Record<string, unknown> | null;
  emergencyContact: string | null;
  insuranceProvider: string | null;
  insuranceNumber: string | null;
}

export interface Supplier {
  id: string;
  schoolId: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  category: string | null;
}

export interface InventoryItem {
  id: string;
  schoolId: string;
  name: string;
  category: string | null;
  quantity: number;
  unit: string | null;
  unitCost: number | null;
  reorderLevel: number | null;
  location: string | null;
  supplierId: string | null;
  lastRestocked: string | null;
}

export interface ProcurementRecord {
  id: string;
  schoolId: string;
  itemId: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  requestedBy: string | null;
  approvedBy: string | null;
  status: string;
  deliveryDate: string | null;
}

export interface Visitor {
  id: string;
  schoolId: string;
  name: string;
  phone: string | null;
  purpose: string | null;
  whomToSee: string | null;
  idNumber: string | null;
  vehicleRegistration: string | null;
  checkIn: string | null;
  checkOut: string | null;
  badgeNumber: string | null;
  approvedBy: string | null;
}

export interface LeaveRequest {
  id: string;
  schoolId: string;
  staffId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: string;
  approvedBy: string | null;
  createdAt: string;
}

export interface StaffAppraisal {
  id: string;
  schoolId: string;
  staffId: string;
  period: string | null;
  score: number | null;
  reviewerId: string | null;
  comments: string | null;
  status: string;
  createdAt: string;
}

export interface SalaryStructure {
  id: string;
  schoolId: string;
  staffId: string;
  basicSalary: number;
  allowances: Record<string, number> | null;
  deductions: Record<string, number> | null;
  netSalary: number;
}

export interface PayrollRun {
  id: string;
  schoolId: string;
  month: number;
  year: number;
  status: string;
  totalAmount: number | null;
  processedBy: string | null;
  processedAt: string | null;
}

export interface Payslip {
  id: string;
  payrollRunId: string;
  staffId: string;
  basicSalary: number;
  allowances: Record<string, number> | null;
  deductions: Record<string, number> | null;
  netSalary: number;
  status: string;
}

export interface ChildSummary {
  studentId: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
  className: string | null;
  status: string;
}
