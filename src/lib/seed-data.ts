import type {
  Advertisement,
  CommunityPost,
  Course,
  Internship,
  MockTest,
  StudyMaterial,
  SyllabusSubject,
  TestAttempt,
  UserProfile,
} from "@/types";

export const SEED_USERS: (UserProfile & { passwordHash: string })[] = [
  {
    id: "usr-student-demo",
    email: "aarav.patil@engibuddy.edu",
    name: "Aarav Patil",
    role: "student",
    university: "SPPU",
    college: "PICT Pune",
    branch: "Computer",
    year: "SE",
    semester: 3,
    contributorPoints: 125,
    studyStreak: 7,
    subscriptionTier: "free",
    subscriptionExpiresAt: null,
    emailVerified: true,
    createdAt: "2026-11-10T09:00:00.000Z",
    passwordHash: "",
  },
  {
    id: "usr-admin-demo",
    email: "admin@engibuddy.edu",
    name: "Dr. Meera Kulkarni (Admin)",
    role: "admin",
    university: "SPPU",
    college: "EngiBuddy Academic Ops",
    branch: "Computer",
    year: "BE",
    semester: 8,
    contributorPoints: 500,
    studyStreak: 30,
    subscriptionTier: "yearly",
    subscriptionExpiresAt: "2027-12-31T23:59:59.000Z",
    emailVerified: true,
    createdAt: "2026-10-01T09:00:00.000Z",
    passwordHash: "",
  },
];

export const SEED_SYLLABUS: SyllabusSubject[] = [];
export const SEED_MATERIALS: StudyMaterial[] = [];
export const SEED_COURSES: Course[] = [];
export const SEED_INTERNSHIPS: Internship[] = [];
export const SEED_MOCK_TESTS: MockTest[] = [];
export const SEED_ATTEMPTS: TestAttempt[] = [];
export const SEED_POSTS: CommunityPost[] = [];
export const SEED_ADS: Advertisement[] = [];
