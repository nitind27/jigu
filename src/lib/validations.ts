import { z } from 'zod';

// Common validation schemas
export const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .min(1, 'Email is required');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  );

export const phoneSchema = z
  .string()
  .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
  .optional()
  .or(z.literal(''));

// Authentication schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});

export const registerSchema = z.object({
  institutionName: z
    .string()
    .min(2, 'Institution name must be at least 2 characters')
    .max(255, 'Institution name must not exceed 255 characters'),
  institutionCode: z
    .string()
    .min(2, 'Institution code must be at least 2 characters')
    .max(50, 'Institution code must not exceed 50 characters')
    .regex(/^[A-Z0-9]+$/, 'Institution code must contain only uppercase letters and numbers'),
  institutionType: z.enum(['school', 'college', 'university']),
  adminFirstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must not exceed 100 characters'),
  adminLastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must not exceed 100 characters'),
  adminEmail: emailSchema,
  adminPhone: phoneSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// User management schemas
export const userSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must not exceed 100 characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must not exceed 100 characters'),
  email: emailSchema,
  phone: phoneSchema,
  role: z.enum(['institution_admin', 'faculty', 'student', 'parent']),
  isActive: z.boolean().default(true),
});

// Student schemas
export const studentSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must not exceed 100 characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must not exceed 100 characters'),
  email: emailSchema,
  phone: phoneSchema,
  studentId: z
    .string()
    .min(1, 'Student ID is required')
    .max(50, 'Student ID must not exceed 50 characters'),
  courseId: z.number().min(1, 'Please select a course'),
  batchYear: z
    .number()
    .min(2000, 'Batch year must be valid')
    .max(new Date().getFullYear() + 5, 'Batch year cannot be too far in the future'),
  admissionDate: z.string().min(1, 'Admission date is required'),
  dateOfBirth: z.string().optional().or(z.literal('')),
  gender: z.enum(['male', 'female', 'other']).optional(),
  bloodGroup: z.string().max(5).optional().or(z.literal('')),
  address: z.string().max(1000).optional().or(z.literal('')),
  guardianName: z.string().max(255).optional().or(z.literal('')),
  guardianPhone: phoneSchema,
  guardianEmail: z.string().email().optional().or(z.literal('')),
  emergencyContact: phoneSchema,
});

// Faculty schemas
export const facultySchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must not exceed 100 characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must not exceed 100 characters'),
  email: emailSchema,
  phone: phoneSchema,
  employeeId: z
    .string()
    .min(1, 'Employee ID is required')
    .max(50, 'Employee ID must not exceed 50 characters'),
  departmentId: z.number().min(1, 'Please select a department'),
  designation: z.string().max(100).optional().or(z.literal('')),
  qualification: z.string().max(255).optional().or(z.literal('')),
  experienceYears: z
    .number()
    .min(0, 'Experience years cannot be negative')
    .max(50, 'Experience years seems too high'),
  specialization: z.string().max(1000).optional().or(z.literal('')),
  joiningDate: z.string().min(1, 'Joining date is required'),
  salary: z.number().min(0).optional(),
});

// Department schemas
export const departmentSchema = z.object({
  name: z
    .string()
    .min(2, 'Department name must be at least 2 characters')
    .max(255, 'Department name must not exceed 255 characters'),
  code: z
    .string()
    .min(2, 'Department code must be at least 2 characters')
    .max(50, 'Department code must not exceed 50 characters')
    .regex(/^[A-Z0-9]+$/, 'Department code must contain only uppercase letters and numbers'),
  headId: z.number().optional(),
  description: z.string().max(1000).optional().or(z.literal('')),
});

// Course schemas
export const courseSchema = z.object({
  name: z
    .string()
    .min(2, 'Course name must be at least 2 characters')
    .max(255, 'Course name must not exceed 255 characters'),
  code: z
    .string()
    .min(2, 'Course code must be at least 2 characters')
    .max(50, 'Course code must not exceed 50 characters')
    .regex(/^[A-Z0-9]+$/, 'Course code must contain only uppercase letters and numbers'),
  departmentId: z.number().min(1, 'Please select a department'),
  durationYears: z
    .number()
    .min(1, 'Duration must be at least 1 year')
    .max(10, 'Duration cannot exceed 10 years'),
  totalSemesters: z
    .number()
    .min(1, 'Total semesters must be at least 1')
    .max(20, 'Total semesters cannot exceed 20'),
  description: z.string().max(1000).optional().or(z.literal('')),
});

// Subject schemas
export const subjectSchema = z.object({
  name: z
    .string()
    .min(2, 'Subject name must be at least 2 characters')
    .max(255, 'Subject name must not exceed 255 characters'),
  code: z
    .string()
    .min(2, 'Subject code must be at least 2 characters')
    .max(50, 'Subject code must not exceed 50 characters')
    .regex(/^[A-Z0-9]+$/, 'Subject code must contain only uppercase letters and numbers'),
  courseId: z.number().min(1, 'Please select a course'),
  semester: z
    .number()
    .min(1, 'Semester must be at least 1')
    .max(20, 'Semester cannot exceed 20'),
  credits: z
    .number()
    .min(0, 'Credits cannot be negative')
    .max(10, 'Credits cannot exceed 10'),
  type: z.enum(['theory', 'practical', 'project']),
  description: z.string().max(1000).optional().or(z.literal('')),
});

// Attendance schemas
export const attendanceSchema = z.object({
  classId: z.number().min(1, 'Class is required'),
  studentId: z.number().min(1, 'Student is required'),
  date: z.string().min(1, 'Date is required'),
  status: z.enum(['present', 'absent', 'late', 'excused']),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

export const bulkAttendanceSchema = z.object({
  classId: z.number().min(1, 'Class is required'),
  date: z.string().min(1, 'Date is required'),
  attendance: z.array(z.object({
    studentId: z.number().min(1),
    status: z.enum(['present', 'absent', 'late', 'excused']),
  })).min(1, 'At least one student attendance is required'),
});

// Exam schemas
export const examSchema = z.object({
  name: z
    .string()
    .min(2, 'Exam name must be at least 2 characters')
    .max(255, 'Exam name must not exceed 255 characters'),
  type: z.enum(['internal', 'external', 'final', 'quiz']),
  courseId: z.number().min(1, 'Please select a course'),
  semester: z
    .number()
    .min(1, 'Semester must be at least 1')
    .max(20, 'Semester cannot exceed 20'),
  academicYear: z
    .string()
    .regex(/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
}).refine((data) => {
  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);
  return endDate >= startDate;
}, {
  message: "End date must be after start date",
  path: ["endDate"],
});

export const examResultSchema = z.object({
  examId: z.number().min(1, 'Exam is required'),
  studentId: z.number().min(1, 'Student is required'),
  subjectId: z.number().min(1, 'Subject is required'),
  marksObtained: z
    .number()
    .min(0, 'Marks obtained cannot be negative'),
  maxMarks: z
    .number()
    .min(1, 'Maximum marks must be at least 1'),
  grade: z.string().max(5).optional().or(z.literal('')),
  remarks: z.string().max(1000).optional().or(z.literal('')),
}).refine((data) => data.marksObtained <= data.maxMarks, {
  message: "Marks obtained cannot exceed maximum marks",
  path: ["marksObtained"],
});

// Fee schemas
export const feeStructureSchema = z.object({
  courseId: z.number().min(1, 'Please select a course'),
  semester: z
    .number()
    .min(1, 'Semester must be at least 1')
    .max(20, 'Semester cannot exceed 20'),
  academicYear: z
    .string()
    .regex(/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'),
  tuitionFee: z.number().min(0, 'Tuition fee cannot be negative'),
  labFee: z.number().min(0, 'Lab fee cannot be negative'),
  libraryFee: z.number().min(0, 'Library fee cannot be negative'),
  sportsFee: z.number().min(0, 'Sports fee cannot be negative'),
  otherFees: z.number().min(0, 'Other fees cannot be negative'),
  dueDate: z.string().min(1, 'Due date is required'),
});

export const feePaymentSchema = z.object({
  studentId: z.number().min(1, 'Student is required'),
  feeStructureId: z.number().min(1, 'Fee structure is required'),
  amountPaid: z.number().min(0.01, 'Amount paid must be greater than 0'),
  paymentMethod: z.enum(['cash', 'card', 'upi', 'bank_transfer', 'online']),
  transactionId: z.string().max(255).optional().or(z.literal('')),
  paymentDate: z.string().min(1, 'Payment date is required'),
  receiptNumber: z.string().max(100).optional().or(z.literal('')),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

// Notification schemas
export const notificationSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must not exceed 255 characters'),
  message: z
    .string()
    .min(1, 'Message is required')
    .max(1000, 'Message must not exceed 1000 characters'),
  type: z.enum(['info', 'warning', 'success', 'error']),
  targetRole: z.enum(['all', 'faculty', 'student', 'parent']),
  targetUserId: z.number().optional(),
});

// Search and filter schemas
export const searchSchema = z.object({
  query: z.string().max(255).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const studentFilterSchema = searchSchema.extend({
  courseId: z.number().optional(),
  semester: z.number().optional(),
  batchYear: z.number().optional(),
  status: z.enum(['active', 'inactive', 'graduated', 'dropped']).optional(),
});

export const attendanceFilterSchema = searchSchema.extend({
  courseId: z.number().optional(),
  semester: z.number().optional(),
  batchYear: z.number().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  status: z.enum(['present', 'absent', 'late', 'excused']).optional(),
});

export const examFilterSchema = searchSchema.extend({
  courseId: z.number().optional(),
  semester: z.number().optional(),
  type: z.enum(['internal', 'external', 'final', 'quiz']).optional(),
  status: z.enum(['scheduled', 'ongoing', 'completed', 'cancelled']).optional(),
  academicYear: z.string().optional(),
});

// Institution settings schema
export const institutionSettingsSchema = z.object({
  name: z
    .string()
    .min(2, 'Institution name must be at least 2 characters')
    .max(255, 'Institution name must not exceed 255 characters'),
  address: z.string().max(1000).optional().or(z.literal('')),
  phone: phoneSchema,
  email: z.string().email().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
});

// Profile update schema
export const profileUpdateSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must not exceed 100 characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must not exceed 100 characters'),
  phone: phoneSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Type exports for form validation
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type StudentFormData = z.infer<typeof studentSchema>;
export type FacultyFormData = z.infer<typeof facultySchema>;
export type DepartmentFormData = z.infer<typeof departmentSchema>;
export type CourseFormData = z.infer<typeof courseSchema>;
export type SubjectFormData = z.infer<typeof subjectSchema>;
export type AttendanceFormData = z.infer<typeof attendanceSchema>;
export type ExamFormData = z.infer<typeof examSchema>;
export type ExamResultFormData = z.infer<typeof examResultSchema>;
export type FeeStructureFormData = z.infer<typeof feeStructureSchema>;
export type FeePaymentFormData = z.infer<typeof feePaymentSchema>;
export type NotificationFormData = z.infer<typeof notificationSchema>;