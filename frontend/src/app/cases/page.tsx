                                                               // View 5 — Unified Case / Patient View
"use client";
import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, User, Beaker, Pill, ClipboardList, FileCode2, BrainCircuit, Activity, AlertCircle } from "lucide-react";
import TopBar from "@/components/TopBar";
import { listCases, getCase, buildCases, dashboardStats, type CaseSummary, type DashboardStats } from "@/lib/api";

const TRUST_COLOR = (score: number) =>
  score >= 0.85 ? "#22c55e" : score >= 0.6 ? "#f59e0b" : "#ef4444";

const TRUST_LABEL = (score: number) =>
  score >= 0.85 ? "HIGH" : score >= 0.6 ? "MEDIUM" : "LOW";

function SummaryCard({ icon, title, data }: { icon: React.ReactNode; title: string; data: Record<string, unknown> | null | undefined }) {
  const entries = data ? Object.entries(data).filter(([, v]) => v !== null && v !== undefined) : [];
  return (
    <div className="rounded-xl p-5" style={{ background: "#131b2e" }}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-blue-400">{icon}</span>
        <h4 className="text-sm font-bold text-white">{title}</h4>
      </div>
      {entries.length ? (
        <div className="space-y-1">
          {entries.slice(0, 8).map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span style={{ color: "#8d90a0" }} className="capitalize">{k.replace(/_/g, " ")}</span>
              <span className="text-white font-medium ml-2 truncate max-w-[160px]">
                {Array.isArray(v) ? v.join(", ") : String(v)}
              </span>
            </div>
          ))}
          {entries.length > 8 && (
            <p className="text-[10px] mt-1" style={{ color: "#8d90a0" }}>+{entries.length - 8} more</p>
          )}
        </div>
      ) : (
        <p className="text-xs" style={{ color: "#8d90a0" }}>No data available</p>
      )}
    </div>
  );
}

function NursingDocsCard({ data }: { data: any[] | null | undefined }) {
  if (!data || !data.length) return <SummaryCard icon={<ClipboardList size={16} />} title="Nursing Documentation" data={null} />;
  
  return (
    <div className="rounded-xl p-5 col-span-1 md:col-span-2" style={{ background: "#131b2e" }}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-cyan-400"><ClipboardList size={16} /></span>
        <h4 className="text-sm font-bold text-white">Nursing Documentation (DACH NLP)</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.map((note, idx) => (
          <div key={idx} className="p-3 rounded-lg flex flex-col gap-2" style={{ background: "#1b2541" }}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-cyan-300">
                Lang: {note.detected_lang?.toUpperCase() || 'EN'}
                {note.detected_lang === 'de' && ' 🇩🇪'}
              </span>
              {note.fall_risk && <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-bold">Fall Risk Alert</span>}
            </div>
            {note.symptoms?.length > 0 && <p className="text-[11px] text-white"><span style={{color:"#8d90a0"}}>Symptoms:</span> {note.symptoms.join(", ")}</p>}
            {note.mapped_en_schema?.length > 0 && (
              <p className="text-[11px] text-green-300">
                <span style={{color:"#8d90a0"}}>Mapped DB Fields:</span> {note.mapped_en_schema.join(", ")}
              </p>
            )}
            <p className="text-[10px] italic mt-1 line-clamp-2" style={{color:"#8d90a0"}}>"{note.original_text}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CasesPage() {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [selected, setSelected] = useState<CaseSummary | null>(null);
  const [detail, setDetail] = useState<CaseSummary | null>(null);
  const [statsData, setStatsData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { const [c, s] = await Promise.all([listCases(), dashboardStats()]); setCases(c); setStatsData(s); } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSelect = async (c: CaseSummary) => {
    setSelected(c);
    setDetail(null);
    const d = await getCase(c.case_id);
    setDetail(d);
  };

  const handleBuild = async () => {
    setBuilding(true);
    await buildCases();
    await load();
    setBuilding(false);
  };

  const filtered = cases.filter(c =>
    search === "" ||
    c.case_id.toLowerCase().includes(search.toLowerCase()) ||
    c.patient_id?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <TopBar title="Unified Patient Cases" />
      <main className="pt-16 flex h-[calc(100vh-64px)]">
        {/* Left panel — case list */}
        <aside className="w-80 shrink-0 flex flex-col border-r" style={{ borderColor: "#22284a", background: "#0f1527" }}>
          <div className="p-4 space-y-2 border-b" style={{ borderColor: "#22284a" }}>
            {statsData && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="rounded-lg p-2 text-center" style={{ background: "#171f33" }}>
                  <p className="text-lg font-bold text-white">{statsData.total_cases}</p>
                  <p className="text-[10px]" style={{ color: "#8d90a0" }}>Cases</p>
                </div>
                <div className="rounded-lg p-2 text-center" style={{ background: "#171f33" }}>
                  <p className="text-lg font-bold text-blue-400">{statsData.total_files}</p>
                  <p className="text-[10px]" style={{ color: "#8d90a0" }}>Sources</p>
                </div>
                <div className="rounded-lg p-2 text-center" style={{ background: "#171f33" }}>
                  <p className="text-lg font-bold text-green-400">{statsData.avg_mapping_confidence ?? 0}%</p>
                  <p className="text-[10px]" style={{ color: "#8d90a0" }}>Confidence</p>
                </div>
              </div>
            )}
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search case or patient ID..."
              className="w-full px-3 py-2 text-xs rounded-lg outline-none"
              style={{ background: "#171f33", border: "1px solid #22284a", color: "#e2e8f0" }} />
            <button onClick={handleBuild}
              disabled={building}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
              style={{ background: "#2563eb20", color: "#60a5fa", border: "1px solid #2563eb40" }}>
              {building ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
              {building ? "Building…" : "Rebuild Cases"}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-blue-400" /></div>
            ) : filtered.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-xs" style={{ color: "#8d90a0" }}>No cases found. Process files and rebuild cases.</p>
              </div>
            ) : filtered.map(c => (
              <button key={c.case_id} onClick={() => handleSelect(c)}
                className="w-full text-left rounded-lg p-3 transition-all"
                style={{
                  background: selected?.case_id === c.case_id ? "#2563eb20" : "#171f33",
                  border: `1px solid ${selected?.case_id === c.case_id ? "#2563eb40" : "#22284a"}`,
                }}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-white font-mono">{c.case_id}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{ color: TRUST_COLOR(c.trust_score), background: TRUST_COLOR(c.trust_score) + "20" }}>
                    {TRUST_LABEL(c.trust_score)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px]" style={{ color: "#8d90a0" }}>
                    {c.patient_id ? `Patient: ${c.patient_id}` : "Unknown patient"}
                  </span>
                  {(c.quality_issues ?? 0) > 0 && (
                    <span className="text-[10px] text-red-400">{c.quality_issues} issues</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Right panel — case detail */}
        <div className="flex-1 overflow-y-auto p-8">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <User size={48} style={{ color: "#22284a" }} />
              <p className="text-white font-medium">Select a case to view details</p>
              <p className="text-xs text-center max-w-xs" style={{ color: "#8d90a0" }}>
                Processed and mapped files are linked by canonical patient & case identifiers
              </p>
            </div>
          ) : !detail ? (
            <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-blue-400" /></div>
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Header */}
              <div className="rounded-xl p-6 flex justify-between items-start" style={{ background: "#171f33" }}>
                <div>
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8d90a0" }}>Case ID</p>
                  <h2 className="text-2xl font-bold font-mono text-white">{detail.case_id}</h2>
                  {detail.patient_id && (
                    <p className="text-sm mt-1" style={{ color: "#8d90a0" }}>
                      Patient: <span className="font-mono text-blue-300">{detail.patient_id}</span>
                    </p>
                  )}
                  {(detail.source_ids?.length ?? 0) > 1 && (
                    <p className="text-xs mt-1" style={{ color: "#8d90a0" }}>
                      Merged from: {detail.source_ids!.join(", ")}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8d90a0" }}>Trust Score</p>
                  <p className="text-3xl font-bold" style={{ color: TRUST_COLOR(detail.trust_score) }}>
                    {Math.round(detail.trust_score * 100)}%
                  </p>
                  <p className="text-xs mt-1 font-bold" style={{ color: TRUST_COLOR(detail.trust_score) }}>
                    {TRUST_LABEL(detail.trust_score)}
                  </p>
                </div>
              </div>

              {/* Quality warning banner */}
              {(detail.quality_issues ?? 0) > 0 && (
                <div className="rounded-xl p-4 flex items-center gap-3"
                  style={{ background: "#78350f20", border: "1px solid #78350f" }}>
                  <AlertCircle size={16} className="text-yellow-400 shrink-0" />
                  <p className="text-xs text-yellow-200">
                    <strong>{detail.quality_issues} unresolved quality issue{detail.quality_issues > 1 ? "s" : ""}</strong>
                    {" — review the Quality tab and resolve issues to improve trust score."}
                  </p>
                </div>
              )}

              {/* Data sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SummaryCard icon={<Beaker size={16} />} title="Laboratory Results" data={detail.labs} />
                <SummaryCard icon={<Pill size={16} />} title="Medication" data={detail.medications} />
                <NursingDocsCard data={detail.nursing_notes as unknown as any[]} />
                <SummaryCard icon={<FileCode2 size={16} />} title="ICD / OPS Codes" data={detail.icd_ops} />
                <SummaryCard icon={<BrainCircuit size={16} />} title="EPA (Geriatric Assessment)" data={detail.epa} />
                <SummaryCard icon={<Activity size={16} />} title="Device / Sensor Data" data={detail.device} />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
