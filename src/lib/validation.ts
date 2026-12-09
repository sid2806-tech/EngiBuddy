import { z } from "zod";
import { BRANCHES, MATERIAL_TYPES } from "@/lib/constants";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password is too long")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[a-z]/, "Password must include at least one lowercase letter")
  .regex(/[0-9]/, "Password must include at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character");

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(160).toLowerCase(),
  password: strongPasswordSchema,
  university: z.string().trim().min(2).max(120).default("SPPU"),
  college: z.string().trim().max(120).default(""),
  branch: z.enum(BRANCHES as [string, ...string[]]),
  year: z.enum(["FE", "SE", "TE", "BE"]),
  semester: z.coerce.number().int().min(1).max(8),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160).toLowerCase(),
  password: z.string().min(1, "Password is required").max(100),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160).toLowerCase(),
});

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    university: z.string().trim().min(2).max(120).optional(),
    college: z.string().trim().max(120).optional(),
    branch: z.enum(BRANCHES as [string, ...string[]]).optional(),
    year: z.enum(["FE", "SE", "TE", "BE"]).optional(),
    semester: z.coerce.number().int().min(1).max(8).optional(),
  })
  .strict();

export const uploadMaterialSchema = z.object({
  title: z.string().trim().min(4, "Title is too short").max(160),
  description: z.string().trim().max(600).default(""),
  university: z.string().trim().min(2).max(100).default("SPPU"),
  year: z.enum(["FE", "SE", "TE", "BE"]),
  branch: z.enum(BRANCHES as [string, ...string[]]),
  semester: z.coerce.number().int().min(1).max(8),
  subject: z.string().trim().min(2, "Subject is required").max(120),
  subjectCode: z.string().trim().max(30).optional().default(""),
  examSession: z.string().trim().max(40).optional().default(""),
  unit: z.string().trim().min(1, "Unit is required").max(60),
  materialType: z.enum(MATERIAL_TYPES as [string, ...string[]]),
  videoUrl: z.string().trim().max(500).url("Enter a valid video URL").optional().or(z.literal("")),
  duration: z.string().trim().max(40).optional(),
});

export const reportSchema = z.object({
  targetType: z.enum(["material", "post", "comment"]),
  targetId: z.string().trim().min(1).max(80),
  reason: z.string().trim().min(5, "Please describe the issue (min 5 chars)").max(500),
});

export const communityPostSchema = z.object({
  branch: z.enum(BRANCHES as [string, ...string[]]),
  semester: z.coerce.number().int().min(1).max(8),
  category: z.enum(["Doubt", "Project", "Hackathon", "Event", "Discussion"]),
  title: z.string().trim().min(5).max(160),
  content: z.string().trim().min(10).max(2000),
});

export const communityActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("like"),
    postId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("save"),
    postId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("comment"),
    postId: z.string().trim().min(1).max(80),
    content: z.string().trim().min(2, "Comment cannot be empty").max(1000),
  }),
]);

export const internshipCreateSchema = z.object({
  company: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(140),
  skills: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
  duration: z.string().trim().min(2).max(60),
  stipendType: z.enum(["Paid", "Unpaid"]),
  stipendAmount: z.string().trim().max(60).optional(),
  workMode: z.enum(["Remote", "Onsite", "Hybrid"]),
  location: z.string().trim().min(2).max(100),
  deadline: z.string().trim().min(4).max(30),
  description: z.string().trim().min(10).max(1000),
  isDemo: z.boolean().default(false),
});

export const internshipActionSchema = z.object({
  type: z.enum(["save", "apply"]),
});

export const courseProgressSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_lesson"),
    lessonId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("toggle_project"),
    projectId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("submit_quiz"),
    answers: z.array(z.coerce.number().int().min(-1).max(20)).max(100),
  }),
]);

export const examCreateSchema = z.object({
  action: z.literal("create_test"),
  title: z.string().trim().min(3).max(160),
  branch: z.enum(BRANCHES as [string, ...string[]]),
  semester: z.coerce.number().int().min(1).max(8),
  subject: z.string().trim().min(2).max(120),
  unit: z.string().trim().min(1).max(60),
  durationMinutes: z.coerce.number().int().min(1).max(180).default(15),
  isPremium: z.boolean().default(false),
  questions: z
    .array(
      z.object({
        id: z.string().trim().max(60).optional(),
        question: z.string().trim().min(3).max(500),
        options: z.array(z.string().trim().min(1).max(200)).min(2).max(6),
        correctIndex: z.coerce.number().int().min(0).max(5),
        explanation: z.string().trim().max(500).default(""),
      })
    )
    .max(100)
    .default([]),
});

export const examAddQuestionSchema = z.object({
  action: z.literal("add_question"),
  testId: z.string().trim().min(1).max(80),
  question: z.string().trim().min(3).max(500),
  options: z.array(z.string().trim().min(1).max(200)).min(2).max(6),
  correctIndex: z.coerce.number().int().min(0).max(5),
  explanation: z.string().trim().max(500).default(""),
});

export const examSubmitSchema = z.object({
  testId: z.string().trim().min(1).max(80),
  answers: z.array(z.coerce.number().int().min(-1).max(10)).max(100),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1, "Message is required").max(2000),
  mode: z
    .enum(["explain", "exam", "notes", "mcq", "diagram", "timetable", "summarize"])
    .default("explain"),
  pdfText: z.string().max(6000).optional().default(""),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

export const createOrderSchema = z.object({
  purpose: z.enum(["certificate", "subscription_monthly", "subscription_yearly"]),
  courseId: z.string().trim().min(1).max(80).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(4).max(100),
  razorpay_payment_id: z.string().trim().min(4).max(100),
  razorpay_signature: z.string().trim().regex(/^[a-f0-9]{64}$/i, "Invalid signature format"),
});

export const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("review_material"),
    materialId: z.string().trim().min(1).max(80),
    status: z.enum(["approved", "rejected"]),
    reviewNote: z.string().trim().max(400).optional(),
  }),
  z.object({
    action: z.literal("delete_material"),
    materialId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("resolve_report"),
    reportId: z.string().trim().min(1).max(80),
    status: z.enum(["resolved", "dismissed"]),
  }),
  z.object({
    action: z.literal("toggle_ad"),
    adId: z.string().trim().min(1).max(80),
  }),
  z.object({
    action: z.literal("create_ad"),
    title: z.string().trim().min(2).max(200),
    sponsor: z.string().trim().min(1).max(100),
    ctaText: z.string().trim().min(1).max(40).default("Learn More"),
    targetUrl: z
      .string()
      .trim()
      .max(200)
      .refine((u) => u.startsWith("/"), "Ad targetUrl must be an internal relative path")
      .default("/pricing"),
    placement: z.enum(["dashboard", "library", "sidebar"]).default("dashboard"),
  }),
  z.object({
    action: z.literal("create_course"),
    title: z.string().trim().min(3).max(160),
    category: z.string().trim().min(2).max(80).default("Web Development"),
    instructor: z.string().trim().min(2).max(80).default("EngiBuddy Faculty"),
    duration: z.string().trim().min(2).max(40).default("6 Hours"),
    level: z.enum(["Basic", "Intermediate", "Advanced"]).default("Basic"),
    description: z.string().trim().max(600).default("Structured skill-building track."),
    lessonTitle: z.string().trim().max(160).optional(),
  }),
]);

export const syllabusCreateSchema = z.object({
  pattern: z.string().trim().min(2).max(80).default("2019 Pattern"),
  year: z.enum(["FE", "SE", "TE", "BE"]),
  branch: z.enum(BRANCHES as [string, ...string[]]),
  semester: z.coerce.number().int().min(1).max(8),
  code: z.string().trim().min(2).max(20),
  name: z.string().trim().min(2).max(160),
  credits: z.coerce.number().int().min(1).max(10).default(3),
  units: z
    .array(
      z.object({
        unitNumber: z.coerce.number().int().min(1).max(12),
        title: z.string().trim().min(2).max(160),
        hours: z.coerce.number().int().min(1).max(40).default(6),
        topics: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
        importantTopics: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
        pyqYears: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
      })
    )
    .max(12)
    .default([]),
});
