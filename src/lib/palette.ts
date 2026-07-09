import type { Domain, ImpactScore, ReadingStage } from "@/types";

// Categorical slots (fixed order, validated for CVD separation) — one per domain.
export const DOMAIN_COLOR: Record<Domain, string> = {
  "Computer Science": "#2a78d6",
  Biology: "#1baf7a",
  Physics: "#eda100",
  Chemistry: "#008300",
  Mathematics: "#4a3aa7",
  "Social Sciences": "#e34948",
};

// Single-hue ordinal ramp (light -> dark), one step per reading stage in order.
// Validated: monotone lightness, adjacent OKLCH ΔL >= 0.06, light end clears 2:1 contrast.
export const STAGE_COLOR: Record<ReadingStage, string> = {
  "Abstract Read": "#86b6ef",
  "Introduction Done": "#5598e7",
  "Methodology Done": "#2a78d6",
  "Results Analyzed": "#1c5cab",
  "Fully Read": "#104281",
  "Notes Completed": "#072a57",
};

// Impact score: ordinal ramp for High/Medium/Low (same hue family as stages),
// neutral gray for the non-ordinal "Unknown" bucket.
export const IMPACT_COLOR: Record<ImpactScore, string> = {
  "High Impact": "#104281",
  "Medium Impact": "#2a78d6",
  "Low Impact": "#86b6ef",
  Unknown: "#898781",
};

export const CHART_TEXT = {
  primary: "#0b0b0b",
  secondary: "#52514e",
  muted: "#898781",
  grid: "#e1e0d9",
  axis: "#c3c2b7",
  surface: "#fcfcfb",
};
