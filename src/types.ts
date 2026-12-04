import { ReactNode } from "react";

export type ViewMode = "default" | "recruiter" | "founder" | "creative";
export type CaseStudyTopic = "aegis" | "deoyani" | "anamika";

export type SkillCategory =
  | "AI / Development"
  | "Automation / Systems"
  | "Multimedia / Design"
  | "Marketing / Growth";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  tools: string[];
  level: number; // 1-100 proficiency score
  tierLabel?: string;
  relatedTopic?: CaseStudyTopic;
  relatedProjectId?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location?: string;
  duration: string;
  highlights: string[];
  icons?: ("google" | "aws" | string)[];
  link?: string;
}

export interface Project {
  id: string;
  title: string;
  shortDesc: string;
  problem: string;
  solution: string;
  result: string;
  tools: string[];
  link?: string;
  category: string;
  accent?: "cyan" | "gold" | "emerald" | "violet";
  metricBadge?: string;
  relatedTopic?: CaseStudyTopic;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  duration: string;
  details?: string;
  score?: string;
  icon?: string;
}

export interface PromptChip {
  id: string;
  text: string;
  response: ReactNode;
}
