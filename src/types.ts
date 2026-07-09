export const DOMAINS = [
  "Computer Science",
  "Biology",
  "Physics",
  "Chemistry",
  "Mathematics",
  "Social Sciences",
] as const;

export const READING_STAGES = [
  "Abstract Read",
  "Introduction Done",
  "Methodology Done",
  "Results Analyzed",
  "Fully Read",
  "Notes Completed",
] as const;

export const IMPACT_SCORES = ["High Impact", "Medium Impact", "Low Impact", "Unknown"] as const;

export const DATE_RANGES = [
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_3_months", label: "Last 3 Months" },
  { value: "all_time", label: "All Time" },
] as const;

export type Domain = (typeof DOMAINS)[number];
export type ReadingStage = (typeof READING_STAGES)[number];
export type ImpactScore = (typeof IMPACT_SCORES)[number];
export type DateRangeValue = (typeof DATE_RANGES)[number]["value"];

export interface Paper {
  id: string;
  title: string;
  first_author: string;
  domain: Domain;
  reading_stage: ReadingStage;
  citation_count: number;
  impact_score: ImpactScore;
  date_added: string;
  created_at: string;
}

export interface NewPaper {
  title: string;
  firstAuthor: string;
  domain: Domain | "";
  readingStage: ReadingStage | "";
  citationCount: string;
  impactScore: ImpactScore | "";
  dateAdded: string;
}

export interface AnalyticsData {
  funnel: { stage: ReadingStage; count: number }[];
  scatter: { id: string; title: string; citationCount: number; impactScore: ImpactScore }[];
  stackedByDomain: Record<string, number | string>[];
  summary: {
    papersByStage: Record<ReadingStage, number>;
    avgCitationsPerDomain: { domain: Domain; avgCitations: number }[];
    completionRate: number;
    totalPapers: number;
    fullyReadCount: number;
  };
}
