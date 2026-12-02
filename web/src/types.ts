// The shape of public/cases.json, written by `toutoule.site` (ADR-012). The engine decides
// every value here; the app only displays it.

export type Span = [number, number] | null;

export interface Field {
  name: string;
  value: string | null;
  stated: boolean;
  evidence: string | null;
  span: Span;
}

export type Severity = 'HARD' | 'SCARCE' | 'URGENT';

export interface Flag {
  rule_id: string;
  severity: Severity;
  evidence: string | null;
  span: Span;
}

export interface Dimension {
  score: number;
  reason: string;
}

export interface Pair {
  requirement: string;
  experience: string;
  span: Span;
}

export interface Score {
  resume_version: string;
  score: number;
  dimensions: Record<string, Dimension>;
  verified_pairs: Pair[];
  unverified_pairs: number;
  gaps: string[];
}

export interface View {
  company: string;
  title: string;
  url: string;
  critical: Field[];
  other: Field[];
  flags: Flag[];
  has_hard_flag: boolean;
  scores: Score[];
  recommended_version: string | null;
}

export interface Case {
  id: string;
  market: 'US' | 'CN' | null;
  built_on: string;
  extraction_model: string;
  score_model: string;
  resume_language?: 'en' | 'zh';
  source: string;
  view: View;
}

export interface Data {
  cases: Case[];
  weights: Record<string, number>;
  rules: Record<string, string>;
}

export interface Decision {
  action: 'approved' | 'rejected';
  reason?: string;
}
