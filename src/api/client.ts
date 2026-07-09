import type { AnalyticsData, NewPaper, Paper } from "@/types";

// In dev, Vite proxies relative "/api" to the local backend (see vite.config.ts).
// In production (e.g. Vercel), there's no backend on the same origin, so
// VITE_API_URL must point at the deployed backend's base URL.
const BASE = `${import.meta.env.VITE_API_URL ?? ""}/api`;

export interface PaperFilters {
  readingStage?: string[];
  domain?: string[];
  impactScore?: string[];
  dateRange?: string;
}

function buildQuery(filters: PaperFilters) {
  const params = new URLSearchParams();
  filters.readingStage?.forEach((v) => params.append("readingStage", v));
  filters.domain?.forEach((v) => params.append("domain", v));
  filters.impactScore?.forEach((v) => params.append("impactScore", v));
  if (filters.dateRange && filters.dateRange !== "all_time") {
    params.append("dateRange", filters.dateRange);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchPapers(filters: PaperFilters = {}): Promise<Paper[]> {
  const res = await fetch(`${BASE}/papers${buildQuery(filters)}`);
  if (!res.ok) throw new Error("Failed to fetch papers");
  return res.json();
}

export async function createPaper(paper: NewPaper): Promise<Paper> {
  const res = await fetch(`${BASE}/papers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(paper),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to create paper");
  }
  return res.json();
}

export async function deletePaper(id: string): Promise<void> {
  const res = await fetch(`${BASE}/papers/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete paper");
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const res = await fetch(`${BASE}/analytics`);
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}
