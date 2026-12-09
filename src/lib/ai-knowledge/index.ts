import type { TopicKnowledge } from "@/lib/ai-knowledge/types";
import { FE_MATHS_TOPICS } from "@/lib/ai-knowledge/fe-maths";
import { CS_CORE_TOPICS } from "@/lib/ai-knowledge/cs-core";
import { CS_SYSTEMS_AI_TOPICS } from "@/lib/ai-knowledge/cs-systems-ai";
import { ENTC_ECE_TOPICS } from "@/lib/ai-knowledge/entc-ece";
import { MECHANICAL_TOPICS } from "@/lib/ai-knowledge/mechanical";
import { CIVIL_ELECTRICAL_TOPICS } from "@/lib/ai-knowledge/civil-electrical";

export const ALL_TOPIC_KNOWLEDGE: TopicKnowledge[] = [
  ...FE_MATHS_TOPICS,
  ...CS_CORE_TOPICS,
  ...CS_SYSTEMS_AI_TOPICS,
  ...ENTC_ECE_TOPICS,
  ...MECHANICAL_TOPICS,
  ...CIVIL_ELECTRICAL_TOPICS,
];

export * from "@/lib/ai-knowledge/types";
