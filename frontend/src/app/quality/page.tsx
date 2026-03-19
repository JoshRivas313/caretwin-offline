// View 4 — Data Quality & Anomalies
"use client";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, XCircle, CheckCircle, ShieldCheck, Loader2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import { allIssues, qualityStats, resolveIssue, type QualityIssue, type QualityStats } from "@/lib/api";

const ISSUE_TYPE_LABELS: Record<string, string> = {
  missing_id: "Missing ID",
  duplicate_rows: "Duplicates",
  malformed_date: "Bad Date",
  outlier: "Outlier",
  high_null_density: "High Nulls",
  inconsistent_id_format: "ID Format",
  parse_error: "Parse Error",
  cross_source: "Cross-Source",
};

const SEVERITY_STYLES: Record<string, { icon: React.ReactNode; bg: string; text: string; border: string }> = {
  critical: { icon: <XCircle size={14} />, bg: "#93000a20", text: "#ffb4ab", border: "#93000a" },
  warning: { icon: <AlertTriangle size={14} />, bg: "#78350f20", text: "#fbbf24", border: "#78350f" },
  info: { icon: <CheckCircle size={14} />, bg: "#1e3a5f20", text: "#60a5fa", border: "#1e3a5f" },
};

export default function QualityPage() {
  const [issues, setIssues] = useState<QualityIssue[]>([]);
  const [stats, setStats] = useState<QualityStats | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const [i, s] = await Promise.all([allIssues(), qualityStats()]); setIssues(i); setStats(s); } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleResolve = async (id: number) => {
    setResolvingId(id);
    await resolveIssue(id);
    await load();
    setResolvingId(null);
  };

  const filtered = filter === "all" ? issues : issues.filter(i => i.severity === filter);
  const open = issues.filter(i => i.status === "open");
  const resolved = issues.filter(i => i.status === "resolved");

  return (
    <>
      <TopBar title="Data Quality & Anomalies" />
      <main className="pt-16 p-8 space-y-6">
        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="col-span-2 lg:col-span-1 rounded-xl p-5 flex flex-col items-center justify-center" style={{ background: "#171f33", border: "1px solid #22c55e40" }}>
            <ShieldCheck size={28} className="text-green-400 mb-2" />
            <p className="text-3xl font-bold text-white">{stats?.quality_score ?? "—"}%</p>
            <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: "#8d90a0" }}>Quality Score</p>
          </div>
          <StatCard label="Open Issues" value={open.length} color="#f59e0b" />
          <StatCard label="Critical" value={stats?.critical ?? 0} color="#ef4444" />
          <StatCard label="Warnings" value={stats?.warnings ?? 0} color="#fbbf24" />
          <StatCard label="Resolved" value={resolved.length} color="#22c55e" />
        </div>

        {/* Issue breakdown by type */}
        {stats && (
          <div className="rounded-xl p-6" style={{ background: "#171f33" }}>
            <h3 className="font-bold text-white mb-4">Issue Breakdown</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(
                issues.reduce<Record<string, number>>((acc, i) => {
                  acc[i.issue_type] = (acc[i.issue_type] ?? 0) + 1; return acc;
                }, {})
              ).map(([type, count]) => (
                <div key={type} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: "#131b2e" }}>
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <div>
                    <p className="text-xs font-medium text-white">{ISSUE_TYPE_LABELS[type] ?? type}</p>
                    <p className="text-lg font-bold text-white">{count}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter tabs */}
        <div className="flex gap-2">
          {["all", "critical", "warning", "info"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${filter === f ? "bg-blue-600 text-white" : "text-[#8d90a0] hover:text-white hover:bg-[#171f33]"}`}>
              {f}
            </button>
          ))}
        </div>

        {/* Issues list */}
        {loading
          ? <div className="flex justify-center py-20"><Loader2 size={32} className="text-blue-400 animate-spin" /></div>
          : (
            <div className="space-y-3">
              {filtered.filter(i => i.status === "open").map(issue => {
                const sev = SEVERITY_STYLES[issue.severity] ?? SEVERITY_STYLES.info;
                return (
                  <div key={issue.id}
                    className="rounded-xl p-4 flex gap-4 items-start"
                    style={{ background: "#171f33", borderLeft: `3px solid ${sev.border}` }}>
                    <span style={{ color: sev.text }} className="mt-0.5 shrink-0">{sev.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{ background: sev.bg, color: sev.text }}>
                          {issue.severity.toUpperCase()}
                        </span>
                        <span className="text-xs font-medium text-white">
                          {ISSUE_TYPE_LABELS[issue.issue_type] ?? issue.issue_type}
                        </span>
                        {issue.affected_column && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: "#2d3449", color: "#b4c5ff" }}>
                            {issue.affected_column}
                          </span>
                        )}
                        <span className="text-[10px]" style={{ color: "#8d90a0" }}>
                          {issue.affected_rows} rows affected
                        </span>
                      </div>
                      <p className="text-xs text-white mb-1">{issue.description}</p>
                      <p className="text-[10px]" style={{ color: "#8d90a0" }}>
                        Recommended: {issue.recommended_action}
                      </p>
                    </div>
                    <button
                      onClick={() => handleResolve(issue.id)}
                      className="shrink-0 text-xs px-3 py-1.5 rounded font-bold transition-colors hover:opacity-90"
                      style={{ background: "#22c55e20", color: "#22c55e" }}>
                      {resolvingId === issue.id ? <Loader2 size={11} className="animate-spin" /> : "Resolve"}
                    </button>
                  </div>
                );
              })}
              {!filtered.filter(i => i.status === "open").length && (
                <div className="flex flex-col items-center py-16 gap-3">
                  <ShieldCheck size={40} className="text-green-400" />
                  <p className="text-sm text-white font-medium">No open issues{filter !== "all" ? ` with severity "${filter}"` : ""}</p>
                  <p className="text-xs" style={{ color: "#8d90a0" }}>Upload and process files to run quality checks</p>
                </div>
              )}
            </div>
          )}
      </main>
    </>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl p-5" style={{ background: "#171f33" }}>
      <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8d90a0" }}>{label}</p>
      <p className="text-3xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}
