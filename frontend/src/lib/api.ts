const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || res.statusText);
  }
  return res.json() as Promise<T>;
}

// ── Ingestion ─────────────────────────────────────────────────────────────────
export async function uploadFile(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/ingestion/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const processFile = (id: number) =>
  req(`/ingestion/${id}/process`, { method: "POST" });

export const listFiles = () => req<SourceFile[]>("/ingestion/files");

export const deleteFile = (id: number) =>
  req(`/ingestion/files/${id}`, { method: "DELETE" });

// ── Mapping ───────────────────────────────────────────────────────────────────
export const getFileMappings = (id: number) =>
  req<MappingDecision[]>(`/mapping/${id}/decisions`);

export const runMapping = (id: number) =>
  req(`/mapping/${id}/run`, { method: "POST" });

export const updateMapping = (
  mappingId: number,
  action: "accept" | "reject" | "edit",
  override_field?: string
) =>
  req(`/mapping/decisions/${mappingId}`, {
    method: "PATCH",
    body: JSON.stringify({ mapping_id: mappingId, action, override_field }),
  });

export const mappingStats = () => req<MappingStats>("/mapping/stats");
export const canonicalFields = () => req<{ fields: string[] }>("/mapping/canonical-fields");

// ── Quality ───────────────────────────────────────────────────────────────────
export const getFileIssues = (id: number) =>
  req<QualityIssue[]>(`/quality/${id}/issues`);

export const allIssues = () => req<QualityIssue[]>("/quality/issues/all");

export const resolveIssue = (id: number) =>
  req(`/quality/issues/${id}/resolve`, { method: "PATCH" });

export const qualityStats = () => req<QualityStats>("/quality/stats");

// ── Cases ─────────────────────────────────────────────────────────────────────
export const dashboardStats = () => req<DashboardStats>("/cases/dashboard/stats");
export const listCases = (skip = 0, limit = 50) =>
  req<CaseSummary[]>(`/cases/?skip=${skip}&limit=${limit}`);
export const getCase = (caseId: string) => req<CaseSummary>(`/cases/${caseId}`);
export const buildCases = () => req("/cases/build", { method: "POST" });

// ── Types ─────────────────────────────────────────────────────────────────────
export interface SourceFile {
  id: number;
  filename: string;
  original_filename: string;
  file_type: string;
  encoding: string;
  delimiter: string;
  row_count: number;
  col_count: number;
  null_density: number;
  duplicate_pct: number;
  inferred_category: string;
  header_corrupted: boolean;
  detected_language?: string;
  status: string;
  upload_time: string;
  profile_json: FileProfile | null;
  columns_json: ColumnInfo[] | null;
}

export interface ColumnInfo {
  name: string;
  normalized_name: string;
  dtype: string;
  null_pct: number;
  unique_count: number;
  sample_values: string[];
  is_possible_id: boolean;
  is_possible_date: boolean;
  is_numeric: boolean;
}

export interface FileProfile {
  row_count: number;
  col_count: number;
  encoding: string;
  delimiter: string;
  null_density: number;
  duplicate_pct: number;
  inferred_category: string;
  header_corrupted: boolean;
  key_columns: string[];
  columns: ColumnInfo[];
}

export interface MappingDecision {
  id: number;
  source_file_id: number;
  source_column: string;
  canonical_field: string | null;
  confidence: number;
  match_method: string;
  explanation: string;
  status: string;
  human_override: string | null;
}

export interface MappingStats {
  total: number;
  accepted: number;
  rejected: number;
  edited: number;
  suggested: number;
  avg_confidence: number;
}

export interface QualityIssue {
  id: number;
  source_file_id: number;
  issue_type: string;
  severity: string;
  affected_column: string | null;
  affected_rows: number;
  description: string;
  recommended_action: string;
  status: string;
}

export interface QualityStats {
  total_open_issues: number;
  critical: number;
  warnings: number;
  quality_score: number;
  files_checked: number;
  total_files: number;
}

export interface DashboardStats {
  total_files: number;
  total_rows: number;
  total_cases: number;
  open_issues: number;
  critical_issues: number;
  quality_score: number;
  avg_mapping_confidence: number;
  by_category: Record<string, number>;
  recent_issues: { id: number; type: string; severity: string; description: string }[];
}

export interface CaseSummary {
  id?: number;
  case_id: string;
  patient_id: string;
  trust_score: number;
  quality_issues: number;
  source_ids?: string[];
  labs?: Record<string, unknown> | null;
  medications?: Record<string, unknown> | null;
  nursing_notes?: Record<string, unknown> | null;
  icd_ops?: Record<string, unknown> | null;
  epa?: Record<string, unknown> | null;
  device?: Record<string, unknown> | null;
}
