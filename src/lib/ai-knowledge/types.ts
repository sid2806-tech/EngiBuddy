import type { Branch, EngineeringYear } from "@/types";

export interface TopicMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicKnowledge {
  id: string;
  title: string;
  subject: string;
  unitHint: string;
  branches: (Branch | "FE")[];
  years: EngineeringYear[];
  subjectAliases: string[];
  keywords: string[];
  definition: string;
  intuition: string;
  corePoints: string[];
  formulasOrSpecs?: string[];
  diagram?: string;
  comparison?: {
    headers: string[];
    rows: string[][];
  };
  applications: string[];
  examTip: string;
  mcqs: TopicMcq[];
}

export interface CatalogSubjectEntry {
  key: string;
  subject: string;
  codes: string[];
  branches: string[];
  years: string[];
  semesters: number[];
  patterns: string[];
  examSessions: string[];
  paperCount: number;
  tokens: string[];
}
