import type { Branch, EngineeringYear, MaterialType } from "@/types";

export const UNIVERSITIES = ["SPPU (Savitribai Phule Pune University)"] as const;

export const ENGINEERING_YEARS: { value: EngineeringYear; label: string; semesters: number[] }[] = [
  { value: "FE", label: "First Year (FE)", semesters: [1, 2] },
  { value: "SE", label: "Second Year (SE)", semesters: [3, 4] },
  { value: "TE", label: "Third Year (TE)", semesters: [5, 6] },
  { value: "BE", label: "Final Year (BE)", semesters: [7, 8] },
];

export const BRANCHES: Branch[] = [
  "Computer",
  "IT",
  "AIDS",
  "ENTC",
  "Mechanical",
  "Civil",
  "Electrical",
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const STUDENT_MATERIAL_TYPES: MaterialType[] = [
  "Notes",
  "Question Papers",
  "Solved Papers",
  "Practical Manuals",
  "Lab Assignments",
  "PPTs",
  "Reference PDFs",
];

export const MATERIAL_TYPES: MaterialType[] = [
  "Video Lectures",
  ...STUDENT_MATERIAL_TYPES,
];

export const OTHER_MATERIAL_TYPES: MaterialType[] = [
  "Question Papers",
  "Solved Papers",
  "Practical Manuals",
  "Lab Assignments",
  "PPTs",
  "Reference PDFs",
];

export const UNITS = [
  "Unit 1",
  "Unit 2",
  "Unit 3",
  "Unit 4",
  "Unit 5",
  "Unit 6",
  "Full Subject",
] as const;

export const COURSE_CATEGORIES = [
  "Python Programming",
  "Java Programming",
  "Web Development",
  "Java Full Stack",
  "Data Analytics",
  "Artificial Intelligence",
  "Machine Learning",
  "Cloud Computing",
  "Cybersecurity",
  "UI/UX Design",
] as const;

export const CONTRIBUTOR_POINTS_PER_APPROVAL = 25;

export const SUBSCRIPTION_PLANS = {
  monthly: {
    id: "monthly" as const,
    name: "EngiBuddy Pro Monthly",
    priceInr: 59,
    period: "month",
    badge: "Popular",
  },
  yearly: {
    id: "yearly" as const,
    name: "EngiBuddy Pro Yearly",
    priceInr: 499,
    period: "year",
    badge: "Save 30%",
  },
};
