/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  text: string;
  type: 'essay' | 'multiple-choice';
  options?: string[]; // For 4-choice questions
  correctOption?: number; // Index of correct option (0-3)
}

export interface StudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  grade: '7' | '8' | '9';
  answers: { [questionId: string]: string }; // Maps question ID to student's answer text or selected option index
  isCorrect?: { [questionId: string]: boolean };
  scores?: { [questionId: string]: number };
  explanations?: { [questionId: string]: string };
  status: 'pending' | 'graded';
  finalGrade?: number;
  submittedAt: string;
  isLockedOut: boolean; // True if they exited during test
  timeSpentSeconds?: number;
  gradedBy?: string; // Teacher name or "ربات هوش مصنوعی (DeepSeek)" or "ربات هوش مصنوعی (Gemini)"
}

export interface Exam {
  id: string;
  name: string; // e.g. "امتحان فیزیک نوبت اول"
  description?: string;
  courseSubject: string;
  targetGrade: '7' | '8' | '9';
  timeLimit: number; // in minutes
  createdDate: string;
  questions: Question[];
  submissions: StudentSubmission[];
  teacherName: string;
  theme?: 'math' | 'science' | 'persian' | 'default';
  status: 'pending' | 'graded'; // General exam level status
  antiCheatRandomizeQuestions?: boolean;
  antiCheatDisableBacktrack?: boolean;
  antiCheatLockBrowser?: boolean;
  startDate?: string;
  endDate?: string;
  autoExtendMinutes?: number;
}

export type UserRole = 
  | 'admin' 
  | 'principal' 
  | 'vice_principal_edu' 
  | 'vice_principal_discipline' 
  | 'vice_principal_cultural' 
  | 'teacher' 
  | 'student';

export interface WeeklyStudyGoal {
  id: string;
  studentId: string;
  title: string;
  category: 'science' | 'math' | 'literature' | 'general';
  targetDays: number;
  completedDays: number;
  isCompleted: boolean;
  dueDate?: string;
}

export interface UserAccount {
  id: string;
  username: string; // Passcode used to log in (e.g., "123654", "159951", "7001")
  name: string;
  role: UserRole;
  deputyTitle?: string; // Optional custom title e.g. "معاون آموزشی و آزمون‌ها"
  subject?: string; // For teachers
  teacherType?: string; // e.g. "رسمی", "حق‌التدریس"
  grade?: '7' | '8' | '9'; // For students
  passwordHistory?: { timestamp: string; oldVal: string; newVal: string }[];
  points?: number;
  assetsValue?: number; // Total points earned/invested
  purchasedItems?: string[]; // Arrays of item IDs
  activeThemeId?: string;
  activeEffectId?: string; // e.g. 'rain', 'cosmic'
  isOnline?: boolean;
  lastActiveAt?: string; // ISO string
}

export interface ShopItem {
  id: string;
  title: string;
  description: string;
  price: number;
  type: 'effect' | 'theme' | 'badge';
  effectClass?: string;
  iconName: string;
}

export interface MicroLesson {
  id: string;
  title: string;
  content: string; // The lesson text/markdown
  courseSubject: string;
  targetGrade: '7' | '8' | '9';
  createdAt: string;
  creatorName: string;
  creatorId: string;
}

export interface MicroQuestion {
  id: string;
  lessonId?: string; // Optional: linked to a lesson
  title: string;
  text: string;
  type: 'essay' | 'multiple-choice';
  options?: string[]; // For 4-choice questions
  correctOption?: number; // Index of correct option (0-3)
  pointsReward: number; // Daily question reward points
  createdAt: string;
  creatorName: string;
  targetGrade: '7' | '8' | '9';
  answeredBy?: string[]; // IDs of students who answered correctly
}

export interface SystemConfig {
  adminPasscode: string; // Default: 'ahmadkianx1401'
  principalPasscode: string; // Default: '999888'
  deepseekKeys: string[]; // Up to 5 keys config
  activeKeyIndex: number;
  allowedPasscodeMin?: number; // Minimum range of allowed registration codes
  allowedPasscodeMax?: number; // Maximum range of allowed registration codes
  enableAssignments?: boolean; // Toggle state for Assignments feature
  customSubjects?: string[]; // Dynamical subjects like 'تفکر و سبک زندگی', etc.
  customThemes?: any[]; // Dynamic themes created by supreme admin
}

export interface AccessLog {
  id: string;
  username: string;
  role: 'admin' | 'principal' | 'teacher' | 'student' | 'anonymous';
  action: 'login' | 'logout' | 'initial_visit' | 'view_exam' | 'save_grade' | 'cheat_attempt' | 'password_changed' | 'user_created' | 'user_deleted' | 'exam_started' | 'exam_submitted' | 'ai_question_generation' | 'assignment_created' | 'assignment_submitted' | 'assignment_graded';
  timestamp: string; // Persian formatted date and time
  ip: string;
  location: string;
  referrer: string;
  userAgent: string;
  details?: string; // Custom log message
}

export interface Announcement {
  id: string;
  title: string;
  text: string;
  importance: 'urgent' | 'normal';
  date: string;
  authorName: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: '7' | '8' | '9';
  subject: string;
  classSessionId: string;
  status: 'present' | 'absent' | 'late';
  entryTime: string; // ISO string
  isLate: boolean;
  lateSeconds?: number;
  markedBy: string; // 'system' or 'teacher'
}

export interface ClassSession {
  id: string;
  subject: string;
  grade: '7' | '8' | '9';
  startTime: string; // ISO string (e.g., "2026-06-06T08:00:00Z")
  teacherId: string;
  isActive: boolean;
}

export interface AssignmentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  studentGrade: '7' | '8' | '9';
  submittedText: string;
  submittedAt: string;
  attachmentName?: string;
  attachmentData?: string; // simulation file
  teacherFeedback?: string;
  grade?: number; // score out of 20
  status: 'pending' | 'reviewed';
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  deadline: string; // Persian date e.g. "1405/03/25"
  courseSubject: string;
  targetGrade: '7' | '8' | '9';
  createdAt: string;
  creatorName: string;
  submissions: AssignmentSubmission[];
}

