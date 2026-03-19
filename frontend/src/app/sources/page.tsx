// View 2 — Source Profiling
"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Database, AlertTriangle, CheckCircle, Info } from "lucide-react";
import TopBar from "@/components/TopBar";
import { listFiles, type SourceFile, type ColumnInfo } from "@/lib/api";

const DTYPE_COLOR: Record<string, string> = {
  numeric: "#8b5cf6", datetime: "#06b6d4", text: "#b4c5ff",
};

function SourcesContent() {
  const params = useSearchParams();
  const selectedId = params.get("file") ? Number(params.get("file")) : null;

  const [files, setFiles] = useState<SourceFile[]>([]);
  const [active, setActive] = useState<SourceFile | null>(null);

  const load = useCallback(async () => {
    try {
      const f = await listFiles();
      setFiles(f);
      if (selectedId) setActive(f.find(x => x.id === selectedId) ?? f[0] ?? null);
      else setActive(f[0] ?? null);
    } catch {}
  }, [selectedId]);

  useEffect(() => { load(); }, [load]);

  const cols: ColumnInfo[] = active?.columns_json ?? [];

  return (
    <>
      <TopBar title="Data Sources — Source Profiling" />
      <main className="pt-16 p-8 grid grid-cols-12 gap-6 min-h-screen">
        {/* File list */}
        <aside className="col-span-3 space-y-3">
          <h3 className="font-bold text-white text-sm mb-2">Available Files</h3>
          {files.map(f => (
            <button key={f.id} onClick={() => setActive(f)}
              className={`w-full text-left p-3 rounded-xl transition-all ${active?.id === f.id ? "border-l-2 border-blue-500" : "border-l-2 border-transparent hover:border-blue-500/50"}`}
              style={{ background: "#171f33" }}>
              <div className="flex items-center gap-2 mb-1">
                <Database size={13} style={{ color: active?.id === f.id ? "#60a5fa" : "#8d90a0" }} />
                <span className="text-xs font-medium text-white truncate">{f.original_filename}</span>
              </div>
              <div className="flex gap-2 items-center">
                {f.header_corrupted
                  ? <AlertTriangle size={11} className="text-yellow-400" />
                  : <CheckCircle size={11} className="text-green-400" />}
                <span className="text-[10px]" style={{ color: "#8d90a0" }}>
                  {f.row_count?.toLocaleString()} rows · {f.inferred_category}
                </span>
              </div>
            </button>
          ))}
          {!files.length && <p className="text-xs" style={{ color: "#8d90a0" }}>No files yet. Upload from Overview.</p>}
        </aside>

        {/* Profile detail */}
        <div className="col-span-9 space-y-6">
          {active ? (
            <>
              {/* Header bar */}
              <div className="rounded-2xl p-6 flex justify-between items-end" style={{ background: "#131b2e", borderBottom: "1px solid #434655" }}>
                <div>
                  <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-1">Selected Dataset</p>
                  <h2 className="text-2xl font-extrabold text-white">{active.original_filename}</h2>
                  <div className="flex gap-3 mt-3">
                    {[
                      `${active.row_count?.toLocaleString()} Rows`,
                      `${active.col_count} Columns`,
                      `Encoding: ${active.encoding ?? "?"}`,
                      `Delimiter: "${active.delimiter ?? "?"}"`,
                      `Category: ${active.inferred_category}`,
                    ].map(t => (
                      <span key={t} className="text-xs px-2 py-1 rounded" style={{ background: "#171f33", color: "#c3c6d7" }}>{t}</span>
                    ))}
                    {active.header_corrupted && (
                      <span className="text-xs px-2 py-1 rounded font-bold" style={{ background: "#78350f30", color: "#fbbf24" }}>
                        ⚠ Header Repaired
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px]" style={{ color: "#8d90a0" }}>Null Density</p>
                  <p className="text-2xl font-bold" style={{ color: active.null_density > 20 ? "#f59e0b" : "#22c55e" }}>
                    {active.null_density?.toFixed(1)}%
                  </p>
                  <p className="text-[10px]" style={{ color: "#8d90a0" }}>Duplicates: {active.duplicate_pct?.toFixed(1)}%</p>
                </div>
              </div>

              {/* Column table */}
              <div className="rounded-2xl overflow-hidden" style={{ background: "#171f33" }}>
                <div className="px-6 py-4 flex justify-between items-center" style={{ borderBottom: "1px solid #434655" }}>
                  <h3 className="text-sm font-bold text-white">Inferred Structure</h3>
                  <span className="text-[10px] text-blue-400 font-medium">{cols.length} columns detected</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead style={{ background: "rgba(34,42,61,0.5)" }}>
                      <tr className="text-[10px] uppercase tracking-wider" style={{ color: "#8d90a0" }}>
                        <th className="px-6 py-3 font-semibold">Original Column</th>
                        <th className="px-6 py-3 font-semibold">Normalized</th>
                        <th className="px-6 py-3 font-semibold">Type</th>
                        <th className="px-6 py-3 font-semibold text-center">Nulls</th>
                        <th className="px-6 py-3 font-semibold text-center">Unique</th>
                        <th className="px-6 py-3 font-semibold">Flags</th>
                        <th className="px-6 py-3 font-semibold">Samples</th>
                      </tr>
                    </thead>
                    <tbody style={{ borderTop: "1px solid #434655" }}>
                      {cols.map((col, i) => (
                        <tr key={i} className="hover:bg-[#222a3d] transition-colors" style={{ borderBottom: "1px solid #43465520" }}>
                          <td className="px-6 py-4 font-mono text-xs text-blue-300">{col.name}</td>
                          <td className="px-6 py-4 font-mono text-xs" style={{ color: "#8d90a0" }}>{col.normalized_name}</td>
                          <td className="px-6 py-4">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded"
                              style={{ background: `${DTYPE_COLOR[col.dtype] ?? "#6b7280"}20`, color: DTYPE_COLOR[col.dtype] ?? "#6b7280" }}>
                              {col.dtype}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center text-xs"
                            style={{ color: col.null_pct > 20 ? "#f59e0b" : "#8d90a0" }}>
                            {col.null_pct.toFixed(1)}%
                          </td>
                          <td className="px-6 py-4 text-center text-xs" style={{ color: "#8d90a0" }}>{col.unique_count}</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-1">
                              {col.is_possible_id && <span className="text-[9px] px-1.5 py-0.5 rounded font-bold" style={{ background: "#2563eb30", color: "#60a5fa" }}>ID</span>}
                              {col.is_possible_date && <span className="text-[9px] px-1.5 py-0.5 rounded font-bold" style={{ background: "#06b6d430", color: "#06b6d4" }}>DATE</span>}
                              {col.is_numeric && <span className="text-[9px] px-1.5 py-0.5 rounded font-bold" style={{ background: "#8b5cf630", color: "#8b5cf6" }}>NUM</span>}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[10px] font-mono" style={{ color: "#8d90a0" }}>
                              {col.sample_values.slice(0, 3).join(", ")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quality summary bars */}
              <div className="rounded-xl p-6 grid grid-cols-3 gap-6" style={{ background: "#171f33" }}>
                <QualBar label="Completeness" value={100 - (active.null_density ?? 0)} color="#22c55e" />
                <QualBar label="Uniqueness" value={100 - (active.duplicate_pct ?? 0)} color="#06b6d4" />
                <QualBar label="Structural Integrity" value={active.header_corrupted ? 70 : 100} color="#8b5cf6" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-32 gap-3">
              <Info size={40} className="text-[#434655]" />
              <p style={{ color: "#8d90a0" }}>Select a file from the left panel or upload files on the Overview page.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function QualBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-medium" style={{ color: "#c3c6d7" }}>{label}</span>
        <span className="text-sm font-bold" style={{ color }}>{pct.toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function SourcesPage() {
  return <Suspense fallback={<div className="pt-16 p-8 text-white">Loading...</div>}><SourcesContent /></Suspense>;
}
