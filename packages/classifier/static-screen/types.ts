export const STATIC_SCREEN_VERSION = "static-screen-1";

export type StaticScreenMode = "off" | "shadow" | "enforce";
export type StaticScreenDecision = "keep" | "borderline" | "drop";
export type StaticScreenOverride = "keep" | "drop";
export type StaticScreenGate =
  | "hard-promo"
  | "hard-event"
  | "hard-award-pr"
  | "hard-interview-pr"
  | "hard-model-release"
  | "hard-explainer"
  | "hard-thin-body"
  | null;

export interface StaticScreenEvidence {
  zone: string;
  text: string;
}

export interface StaticScreenScores {
  aiRelevance: number;
  engineeringDepth: number;
  fluffPenalty: number;
}

export interface StaticScreenMetrics {
  textLength: number;
  headingCount: number;
  preCount: number;
  codeChars: number;
  tableCount: number;
  imgCount: number;
  bodyStatus: string;
}

export interface StaticScreenResult {
  decision: StaticScreenDecision;
  gate: StaticScreenGate;
  reason: string;
  basis: "full-body" | "title-description";
  scores: StaticScreenScores;
  metrics: StaticScreenMetrics;
  evidence: StaticScreenEvidence[];
  version: string;
}

export interface StaticScreenReportEntry {
  id: string;
  companyId: string;
  publisherId: string;
  title: string;
  canonicalUrl: string;
  publishedAt?: string;
  effectiveDecision: StaticScreenDecision;
  override?: StaticScreenOverride;
  result: StaticScreenResult;
}

export interface StaticScreenReport {
  schemaVersion: 1;
  version: string;
  mode: StaticScreenMode;
  generatedAt: string;
  stats: {
    total: number;
    keep: number;
    borderline: number;
    drop: number;
    overridden: number;
  };
  byCompany: Record<
    string,
    { total: number; keep: number; borderline: number; drop: number }
  >;
  byReason: Record<string, number>;
  entries: StaticScreenReportEntry[];
}
