// View 3 — AI Semantic Mapping Review
"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, X, Edit2, Cpu, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import TopBar from "@/components/TopBar";
import {
  listFiles, getFileMappings, updateMapping, mappingStats, canonicalFields,
  type SourceFile, type MappingDecision, type MappingStats,
} from "@/lib/api";

const METHOD_BADGE: Record<string, { label: string; color: string }> = {
  exact_dictionary: { label: "Dictionary", color: "#22c55e" },
  regex_pattern: { label: "Regex", color: "#06b6d4" },
  fuzzy: { label: "Fuzzy", color: "#f59e0b" },
  value_heuristic: { label: "Heuristic", color: "#8b5cf6" },
  no_match: { label: "No Match", color: "#6b7280" },
  human_review: { label: "Human", color: "#ec4899" },
};

export default function MappingPage() {
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [activeFile, setActiveFile] = useState<SourceFile | null>(null);
  const [mappings, setMappings] = useState<MappingDecision[]>([]);
  const [stats, setStats] = useState<MappingStats | null>(null);
  const [fields, setFields] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadStats = useCallback(async () => {
    try { const [s, f] = await Promise.all([mappingStats(), canonicalFields()]); setStats(s); setFields(f.fields); } catch {}
  }, []);

  const loadFiles = useCallback(async () => {
    try { const f = await listFiles(); setFiles(f); if (!activeFile && f.length) selectFile(f[0]); } catch {}
  }, []);

  const selectFile = async (f: SourceFile) => {
    setActiveFile(f);
    setLoading(true);
    try { const m = await getFileMappings(f.id); setMappings(m); } catch {}
    setLoading(false);
  };

  useEffect(() => { loadFiles(); loadStats(); }, [loadFiles, loadStats]);

  const handleAction = async (id: number, action: "accept" | "reject" | "edit", override?: string) => {
    await updateMapping(id, action, override);
    if (activeFile) { const m = await getFileMappings(activeFile.id); setMappings(m); }
    await loadStats();
    setEditingId(null);
  };

  const confColor = (c: number) => c >= 0.9 ? "#22c55e" : c >= 0.7 ? "#f59e0b" : "#ef4444";
  const confLabel = (c: number) => c >= 0.9 ? "HIGH" : c >= 0.7 ? "MEDIUM" : "LOW";

  return (
    <>
      <TopBar title="AI Mapping Review" />
      <main className="pt-16 p-8 space-y-6">
        {/* Stats bar */}
        {stats && (
          <div className="grid grid-cols-5 gap-4">
            {[
              { label: "Total", value: stats.total, color: "#b4c5ff" },
              { label: "Suggested", value: stats.suggested, color: "#8d90a0" },
              { label: "Accepted", value: stats.accepted, color: "#22c55e" },
              { label: "Edited", value: stats.edited, color: "#ec4899" },
              { label: "Avg Confidence", value: `${(stats.avg_confidence * 100).toFixed(0)}%`, color: "#8b5cf6" },
            ].map(s => (
              <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: "#171f33" }}>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8d90a0" }}>{s.label}</p>
                <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-12 gap-6">
          {/* File selector */}
          <aside className="col-span-3 space-y-2">
            <h3 className="font-bold text-white text-sm mb-2">Source Files</h3>
            {files.map(f => (
              <button key={f.id} onClick={() => selectFile(f)}
                className={`w-full text-left p-3 rounded-xl transition-all text-xs ${activeFile?.id === f.id ? "border-l-2 border-blue-500" : "border-l-2 border-transparent hover:border-blue-500/40"}`}
                style={{ background: "#171f33" }}>
                <p className="font-medium text-white truncate">{f.original_filename}</p>
                <p style={{ color: "#8d90a0" }}>{f.col_count} columns · {f.status}</p>
              </button>
            ))}
          </aside>

          {/* Mapping table */}
          <div className="col-span-9">
            {loading
              ? <div className="flex justify-center py-20"><Loader2 size={32} className="text-blue-400 animate-spin" /></div>
              : (
                <div className="rounded-2xl overflow-hidden" style={{ background: "#171f33" }}>
                  <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: "1px solid #434655" }}>
                    <Cpu size={18} className="text-blue-400" />
                    <h3 className="text-sm font-bold text-white">Semantic Mapping Suggestions</h3>
                    {activeFile && <span className="text-[10px] ml-auto" style={{ color: "#8d90a0" }}>{activeFile.original_filename}</span>}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider" style={{ color: "#8d90a0", background: "rgba(34,42,61,0.5)" }}>
                          <th className="px-5 py-3 text-left font-semibold">Source Column</th>
                          <th className="px-5 py-3 text-left font-semibold">Canonical Field</th>
                          <th className="px-5 py-3 text-left font-semibold">Confidence</th>
                          <th className="px-5 py-3 text-left font-semibold">Method</th>
                          <th className="px-5 py-3 text-left font-semibold">Status</th>
                          <th className="px-5 py-3 text-left font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mappings.map(m => {
                          const badge = METHOD_BADGE[m.match_method] ?? METHOD_BADGE.no_match;
                          const expanded = expandedId === m.id;
                          return (
                            <>
                              <tr key={m.id}
                                className="hover:bg-[#222a3d] cursor-pointer transition-colors"
                                style={{ borderBottom: "1px solid #43465520" }}
                                onClick={() => setExpandedId(expanded ? null : m.id)}>
                                <td className="px-5 py-3 font-mono text-xs text-blue-300">{m.source_column}</td>
                                <td className="px-5 py-3 text-xs font-medium text-white">
                                  {editingId === m.id
                                    ? <select value={editValue} onChange={e => setEditValue(e.target.value)}
                                        className="rounded px-2 py-1 text-xs text-white" style={{ background: "#131b2e", border: "1px solid #434655" }}
                                        onClick={e => e.stopPropagation()}>
                                        <option value="">— No match —</option>
                                        {fields.map(f => <option key={f} value={f}>{f}</option>)}
                                      </select>
                                    : m.canonical_field ?? <span style={{ color: "#6b7280" }}>— no match —</span>}
                                </td>
                                <td className="px-5 py-3">
                                  <span className="text-xs font-bold px-2 py-0.5 rounded"
                                    style={{ background: `${confColor(m.confidence)}20`, color: confColor(m.confidence) }}>
                                    {confLabel(m.confidence)} {(m.confidence * 100).toFixed(0)}%
                                  </span>
                                </td>
                                <td className="px-5 py-3">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded"
                                    style={{ background: `${badge.color}20`, color: badge.color }}>
                                    {badge.label}
                                  </span>
                                </td>
                                <td className="px-5 py-3">
                                  <StatusBadge status={m.status} />
                                </td>
                                <td className="px-5 py-3">
                                  {editingId === m.id
                                    ? <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                                        <button onClick={() => handleAction(m.id, "edit", editValue)}
                                          className="p-1 rounded text-green-400 hover:bg-green-500/10"><Check size={14} /></button>
                                        <button onClick={() => setEditingId(null)}
                                          className="p-1 rounded text-red-400 hover:bg-red-500/10"><X size={14} /></button>
                                      </div>
                                    : <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                                        <button onClick={() => handleAction(m.id, "accept")}
                                          className="p-1 rounded text-green-400 hover:bg-green-500/10" title="Accept"><Check size={14} /></button>
                                        <button onClick={() => { setEditingId(m.id); setEditValue(m.canonical_field ?? ""); }}
                                          className="p-1 rounded text-blue-400 hover:bg-blue-500/10" title="Edit"><Edit2 size={14} /></button>
                                        <button onClick={() => handleAction(m.id, "reject")}
                                          className="p-1 rounded text-red-400 hover:bg-red-500/10" title="Reject"><X size={14} /></button>
                                        {expanded ? <ChevronUp size={14} className="text-[#8d90a0]" /> : <ChevronDown size={14} className="text-[#8d90a0]" />}
                                      </div>}
                                </td>
                              </tr>
                              {expanded && (
                                <tr key={`${m.id}-detail`} style={{ background: "#131b2e" }}>
                                  <td colSpan={6} className="px-5 py-3">
                                    <p className="text-xs" style={{ color: "#c3c6d7" }}>{m.explanation}</p>
                                  </td>
                                </tr>
                              )}
                            </>
                          );
                        })}
                        {!mappings.length && (
                          <tr><td colSpan={6} className="px-5 py-8 text-center text-sm" style={{ color: "#8d90a0" }}>
                            Select a file to view mapping suggestions. Run &quot;Process&quot; on a file first.
                          </td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
          </div>
        </div>
      </main>
    </>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    suggested: { label: "Suggested", color: "#8d90a0" },
    accepted: { label: "Accepted", color: "#22c55e" },
    rejected: { label: "Rejected", color: "#ef4444" },
    edited: { label: "Edited", color: "#ec4899" },
  };
  const s = map[status] ?? map.suggested;
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: `${s.color}20`, color: s.color }}>{s.label}</span>;
}
