"use client";
import { useEffect, useState } from "react";
import {
  TrendingUp, DollarSign, Clock, Zap, Building2, Users, BarChart3,
  ShieldCheck, BrainCircuit, ArrowUpRight, RefreshCw
} from "lucide-react";
import TopBar from "@/components/TopBar";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface ROIData {
  files_processed: number;
  total_rows_harmonized: number;
  total_mappings: number;
  auto_mapped: number;
  human_corrections: number;
  automation_rate: number;
  canonical_cases: number;
  quality_issues_caught: number;
  hours_saved: number;
  cost_saved_current_eur: number;
  projected_files_annual: number;
  projected_hours_saved_annual: number;
  projected_savings_annual_eur: number;
  preventable_complications: number;
  clinical_savings_eur: number;
  dach_market_eur: number;
  institutions: number;
  active_users: number;
  efficiency_gain_pct: number;
  total_impact_eur: number;
}

function fmt(n: number): string {
  if (n >= 1_000_000_000) return `€${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `€${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `€${(n / 1_000).toFixed(1)}K`;
  return `€${n.toLocaleString()}`;
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export default function ROIPage() {
  const [data, setData] = useState<ROIData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/roi/`);
      setData(await res.json());
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <>
      <TopBar title="Business Impact & ROI" />
      <main className="pt-16 flex items-center justify-center h-screen">
        <RefreshCw size={32} className="animate-spin text-blue-400" />
      </main>
    </>
  );

  if (!data) return null;

  return (
    <>
      <TopBar title="Business Impact & ROI" />
      <main className="pt-16 p-8 space-y-8 max-w-7xl mx-auto">

        {/* Hero banner */}
        <div className="rounded-2xl p-8 relative overflow-hidden" style={{
          background: "linear-gradient(135deg, #1e3a5f 0%, #0f1b2d 50%, #162447 100%)"
        }}>
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: "radial-gradient(circle at 20% 50%, #3b82f6 0%, transparent 50%), radial-gradient(circle at 80% 50%, #22c55e 0%, transparent 50%)"
          }} />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-widest text-blue-300 mb-2">DACH Healthcare Market</p>
            <h1 className="text-3xl font-bold text-white mb-1">Total Projected Impact</h1>
            <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300 mb-2">
              {fmt(data.total_impact_eur)}
            </p>
            <p className="text-sm text-blue-200">
              Annual savings across {data.institutions.toLocaleString()} institutions · {data.active_users.toLocaleString()} users
            </p>
          </div>
        </div>

        {/* Current metrics */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <BarChart3 size={20} className="text-blue-400" /> Current Session Metrics
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard icon={<Zap size={18}/>} label="Automation Rate" value={`${data.automation_rate}%`}
              color="#22c55e" sub={`${data.auto_mapped} auto / ${data.total_mappings} total`} />
            <MetricCard icon={<Clock size={18}/>} label="Hours Saved" value={`${data.hours_saved}h`}
              color="#3b82f6" sub={`vs ${(data.files_processed * 2.5).toFixed(1)}h manual`} />
            <MetricCard icon={<DollarSign size={18}/>} label="Cost Saved" value={fmt(data.cost_saved_current_eur)}
              color="#f59e0b" sub={`@€85/hr data engineer`} />
            <MetricCard icon={<ShieldCheck size={18}/>} label="Quality Issues Caught" value={`${data.quality_issues_caught}`}
              color="#ef4444" sub="Prevented data corruption" />
          </div>
        </div>

        {/* Projection cards */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-400" /> Annual DACH Projection
            <span className="text-xs font-normal px-2 py-0.5 rounded-full" style={{background:"#22c55e20", color:"#22c55e"}}>
              Scaled to {data.institutions.toLocaleString()} institutions
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ProjectionCard
              icon={<Building2 size={24}/>}
              title="Operational Savings"
              value={fmt(data.projected_savings_annual_eur)}
              details={[
                { label: "Files/year", value: fmtNum(data.projected_files_annual) },
                { label: "Hours saved/year", value: fmtNum(data.projected_hours_saved_annual) },
              ]}
              color="#3b82f6"
            />
            <ProjectionCard
              icon={<Users size={24}/>}
              title="Clinical Impact"
              value={fmt(data.clinical_savings_eur)}
              details={[
                { label: "Preventable complications", value: fmtNum(data.preventable_complications) },
                { label: "Avg cost/complication", value: "€4,000" },
              ]}
              color="#ef4444"
            />
            <ProjectionCard
              icon={<BrainCircuit size={24}/>}
              title="Market Efficiency"
              value={`${data.efficiency_gain_pct}%`}
              details={[
                { label: "DACH market", value: fmt(data.dach_market_eur) },
                { label: "Combined impact", value: fmt(data.total_impact_eur) },
              ]}
              color="#22c55e"
            />
          </div>
        </div>

        {/* Automation breakdown */}
        <div className="rounded-xl p-6" style={{ background: "#171f33" }}>
          <h3 className="font-bold text-white mb-4">Automation Breakdown</h3>
          <div className="space-y-3">
            <BarRow label="AI Auto-Mapped" value={data.auto_mapped} total={data.total_mappings} color="#22c55e" />
            <BarRow label="Human Corrections" value={data.human_corrections} total={data.total_mappings} color="#f59e0b" />
            <BarRow label="Rows Harmonized" value={data.total_rows_harmonized} total={data.total_rows_harmonized} color="#3b82f6" />
            <BarRow label="Canonical Cases" value={data.canonical_cases} total={Math.max(data.canonical_cases, 1)} color="#8b5cf6" />
          </div>
        </div>

        {/* Case framework reference */}
        <div className="rounded-xl p-5 text-center" style={{ background: "#0f1527", border: "1px solid #22284a" }}>
          <p className="text-xs" style={{ color: "#8d90a0" }}>
            Based on epaSOLUTIONS Case Framework §6 · DACH market €100B · 1,400 institutions · 630,000 active users
            · 5% complication rate · €3K-5K/case · 10-20% preventable via predictive insights
          </p>
        </div>
      </main>
    </>
  );
}

function MetricCard({ icon, label, value, color, sub }: {
  icon: React.ReactNode; label: string; value: string; color: string; sub: string;
}) {
  return (
    <div className="rounded-xl p-5 border-l-4 transition-all hover:scale-[1.02]" style={{ background: "#171f33", borderColor: color }}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs uppercase tracking-wider" style={{ color: "#8d90a0" }}>{label}</span>
        <span style={{ color }}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-[10px] mt-1" style={{ color: "#8d90a0" }}>{sub}</p>
    </div>
  );
}

function ProjectionCard({ icon, title, value, details, color }: {
  icon: React.ReactNode; title: string; value: string;
  details: { label: string; value: string }[]; color: string;
}) {
  return (
    <div className="rounded-xl p-6 transition-all hover:scale-[1.02]" style={{
      background: `linear-gradient(135deg, ${color}10 0%, #171f33 100%)`,
      border: `1px solid ${color}30`
    }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <div>
          <p className="text-xs" style={{ color: "#8d90a0" }}>{title}</p>
          <p className="text-xl font-bold text-white flex items-center gap-1">
            {value} <ArrowUpRight size={14} style={{ color }} />
          </p>
        </div>
      </div>
      <div className="space-y-1.5">
        {details.map(d => (
          <div key={d.label} className="flex justify-between text-xs">
            <span style={{ color: "#8d90a0" }}>{d.label}</span>
            <span className="text-white font-medium">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarRow({ label, value, total, color }: {
  label: string; value: number; total: number; color: string;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs text-white w-40 shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "#2d3449" }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-bold text-white w-16 text-right">{value.toLocaleString()}</span>
    </div>
  );
}
