// Core Types for ProERP SaaS System

export interface Institution {
  id: number;
  name: string;
  code: string;
  type: 'school' | 'college' | 'university';
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  subscriptionPlan: 'basic' | 'premium' | 'enterprise';
  subscriptionStatus: 'active' | 'inactive' | 'suspended';
  subscriptionExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: number;
  tenantId: number;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailVerified: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'super_admin' | 'institution_admin' | 'faculty' | 'student' | 'parent';

export interface Student {
  id: number;
  tenantId: number;
  userId: number;
  studentId: string;
  courseId: number;
  batchYear: number;
  currentSemester: number;
  admissionDate: Date;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  emergencyContact?: string;
  status: 'active' | 'inactive' | 'graduated' | 'dropped';
  user?: User;
  course?: Course;
}

export interface Faculty {
  id: number;
  tenantId: number;
  userId: number;
  employeeId: string;
  departmentId: number;
  designation?: string;
  qualification?: string;
  experienceYears: number;
  specialization?: string;
  joiningDate: Date;
  salary?: number;
  status: 'active' | 'inactive' | 'on_leave';
  user?: User;
  department?: Department;
}

export interface Department {
  id: number;
  tenantId: number;
  name: string;
  code: string;
  headId?: number;
  description?: string;
  head?: User;
}

export interface Course {
  id: number;
  tenantId: number;
  departmentId: number;
  name: string;
  code: string;
  durationYears: number;
  totalSemesters: number;
  description?: string;
  department?: Department;
}

export interface Subject {
  id: number;
  tenantId: number;
  courseId: number;
  name: string;
  code: string;
  semester: number;
  credits: number;
  type: 'theory' | 'practical' | 'project';
  description?: string;
  course?: Course;
}

export interface Attendance {
  id: number;
  tenantId: number;
  classId: number;
  studentId: number;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedBy: number;
  markedAt: Date;
  notes?: string;
  student?: Student;
  class?: Class;
}

export interface Class {
  id: number;
  tenantId: number;
  subjectId: number;
  facultyId: number;
  courseId: number;
  semester: number;
  batchYear: number;
  academicYear: string;
  roomNumber?: string;
  subject?: Subject;
  faculty?: Faculty;
  course?: Course;
}

export interface Exam {
  id: number;
  tenantId: number;
  name: string;
  type: 'internal' | 'external' | 'final' | 'quiz';
  courseId: number;
  semester: number;
  academicYear: string;
  startDate: Date;
  endDate: Date;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdBy: number;
  course?: Course;
}

export interface ExamResult {
  id: number;
  tenantId: number;
  examId: number;
  studentId: number;
  subjectId: number;
  marksObtained: number;
  maxMarks: number;
  grade?: string;
  remarks?: string;
  exam?: Exam;
  student?: Student;
  subject?: Subject;
}

export interface FeeStructure {
  id: number;
  tenantId: number;
  courseId: number;
  semester: number;
  academicYear: string;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  sportsFee: number;
  otherFees: number;
  totalFee: number;
  dueDate: Date;
  course?: Course;
}

export interface FeePayment {
  id: number;
  tenantId: number;
  studentId: number;
  feeStructureId: number;
  amountPaid: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'online';
  transactionId?: string;
  paymentDate: Date;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  receiptNumber?: string;
  notes?: string;
  student?: Student;
  feeStructure?: FeeStructure;
}

export interface Notification {
  id: number;
  tenantId: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  targetRole: 'all' | 'faculty' | 'student' | 'parent';
  targetUserId?: number;
  isRead: boolean;
  createdBy: number;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterForm {
  institutionName: string;
  institutionCode: string;
  institutionType: 'school' | 'college' | 'university';
  adminFirstName: string;
  adminLastName: string;
  adminEmail: string;
  adminPhone: string;
  password: string;
  confirmPassword: string;
}

export interface StudentForm {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  studentId: string;
  courseId: number;
  batchYear: number;
  admissionDate: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  emergencyContact?: string;
}

export interface FacultyForm {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  employeeId: string;
  departmentId: number;
  designation?: string;
  qualification?: string;
  experienceYears: number;
  specialization?: string;
  joiningDate: string;
  salary?: number;
}

// Dashboard Types
export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  totalCourses: number;
  totalDepartments: number;
  attendanceToday: number;
  pendingFees: number;
  upcomingExams: number;
  recentNotifications: number;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
  percentage: number;
}

export interface FinancialStats {
  totalCollected: number;
  totalPending: number;
  totalDue: number;
  collectionRate: number;
  monthlyCollection: Array<{
    month: string;
    amount: number;
  }>;
}

// Chart Data Types
export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }>;
}

// Filter Types
export interface StudentFilter {
  courseId?: number;
  semester?: number;
  batchYear?: number;
  status?: string;
  search?: string;
}

export interface AttendanceFilter {
  courseId?: number;
  semester?: number;
  batchYear?: number;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
}

export interface ExamFilter {
  courseId?: number;
  semester?: number;
  type?: string;
  status?: string;
  academicYear?: string;
}

// Session Types
export interface SessionUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: number;
  institutionName: string;
  avatarUrl?: string;
}

export interface AuthSession {
  user: SessionUser;
  expires: string;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  validationErrors?: ValidationError[];
}