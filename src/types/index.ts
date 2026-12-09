export type UserRole = "student" | "admin";
export type EngineeringYear = "FE" | "SE" | "TE" | "BE";
export type Branch =
  | "Computer"
  | "IT"
  | "AIDS"
  | "ENTC"
  | "Mechanical"
  | "Civil"
  | "Electrical";

export type MaterialType =
  | "Video Lectures"
  | "Notes"
  | "Question Papers"
  | "Solved Papers"
  | "Practical Manuals"
  | "Lab Assignments"
  | "PPTs"
  | "Reference PDFs";

export type MaterialStatus = "pending" | "approved" | "rejected";
export type SubscriptionTier = "free" | "monthly" | "yearly";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  university: string;
  college: string;
  branch: Branch;
  year: EngineeringYear;
  semester: number;
  contributorPoints: number;
  studyStreak: number;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  university: string;
  year: EngineeringYear;
  branch: Branch;
  semester: number;
  subject: string;
  subjectCode?: string;
  examSession?: string;
  pattern?: string;
  unit: string;
  materialType: MaterialType;
  fileName: string;
  fileMime: string;
  fileSize: number;
  storagePath: string;
  driveFileId?: string;
  hasFile?: boolean;
  videoUrl?: string;
  duration?: string;
  isOfficial?: boolean;
  uploaderId: string;
  uploaderName: string;
  status: MaterialStatus;
  reviewNote?: string;
  downloads: number;
  isPremium?: boolean;
  isDemo?: boolean;
  createdAt: string;
}

export interface MaterialReport {
  id: string;
  targetType: "material" | "post" | "comment";
  targetId: string;
  targetTitle?: string;
  reason: string;
  reporterId: string;
  reporterName: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export interface SyllabusUnit {
  unitNumber: number;
  title: string;
  hours: number;
  topics: string[];
  importantTopics: string[];
  pyqYears: string[];
}

export interface SyllabusSubject {
  id: string;
  university: string;
  pattern: string;
  year: EngineeringYear;
  branch: Branch;
  semester: number;
  code: string;
  name: string;
  credits: number;
  units: SyllabusUnit[];
  isSample: boolean;
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  summary: string;
}

export interface CourseProject {
  id: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type CourseLevel = "Basic" | "Intermediate" | "Advanced";

export interface Course {
  id: string;
  title: string;
  category: string;
  instructor: string;
  duration: string;
  level: CourseLevel;
  certificatePriceInr: 99 | 149 | 199;
  description: string;
  thumbnailTheme: "blue" | "orange" | "indigo" | "teal" | "slate";
  lessons: CourseLesson[];
  projects: CourseProject[];
  quiz: QuizQuestion[];
  isDemo: boolean;
}

export interface CourseProgress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  completedProjects: string[];
  quizScore: number | null;
  quizPassed: boolean;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  courseLevel: CourseLevel;
  issuedAt: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountInr: number;
}

export interface Internship {
  id: string;
  company: string;
  title: string;
  skills: string[];
  duration: string;
  stipendType: "Paid" | "Unpaid";
  stipendAmount?: string;
  workMode: "Remote" | "Onsite" | "Hybrid";
  location: string;
  deadline: string;
  description: string;
  isDemo: boolean;
  createdAt: string;
}

export interface InternshipAction {
  userId: string;
  internshipId: string;
  saved: boolean;
  applied: boolean;
  appliedAt?: string;
}

export interface MockTest {
  id: string;
  title: string;
  branch: Branch;
  semester: number;
  subject: string;
  subjectCode?: string;
  examSession?: string;
  unit: string;
  durationMinutes: number;
  questions: QuizQuestion[];
  isPremium?: boolean;
  createdAt: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  userId: string;
  userName: string;
  branch: Branch;
  score: number;
  total: number;
  accuracy: number;
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  branch: Branch;
  semester: number;
  category: "Doubt" | "Project" | "Hackathon" | "Event" | "Discussion";
  title: string;
  content: string;
  likes: number;
  likedBy: string[];
  savedBy: string[];
  comments: CommunityComment[];
  createdAt: string;
}

export interface Advertisement {
  id: string;
  title: string;
  sponsor: string;
  ctaText: string;
  targetUrl: string;
  placement: "dashboard" | "library" | "sidebar";
  active: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  purpose: "certificate" | "subscription_monthly" | "subscription_yearly";
  referenceId?: string;
  amountInr: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: "created" | "paid" | "failed";
  createdAt: string;
}
