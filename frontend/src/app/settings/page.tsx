// Settings page
"use client";
import { useState } from "react";
import { Save, Info, Database, Cpu, GitBranch, ShieldCheck } from "lucide-react";
import TopBar from "@/components/TopBar";

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-6" style={{ background: "#171f33" }}>
      <div className="flex items-center gap-2 mb-5">
        <span className="text-blue-400">{icon}</span>
        <h3 className="font-bold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function FieldRow({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-2 py-3 border-b" style={{ borderColor: "#22284a" }}>
      <div className="w-full md:w-56 shrink-0">
        <p className="text-xs font-medium text-white">{label}</p>
        {note && <p className="text-[10px] mt-0.5" style={{ color: "#8d90a0" }}>{note}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const [fuzzyThreshold, setFuzzyThreshold] = useState(80);
  const [nullDensityThreshold, setNullDensityThreshold] = useState(50);
  const [outlierIqr, setOutlierIqr] = useState(3);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <TopBar title="Settings" />
      <main className="pt-16 p-8 max-w-3xl space-y-6">
        <Section title="Mapping Engine" icon={<Cpu size={16} />}>
          <FieldRow label="Fuzzy Match Threshold"
            note="Min similarity score for fuzzy column name matching (0–100)">
            <div className="flex items-center gap-3">
              <input type="range" min={50} max={100} value={fuzzyThreshold}
                onChange={e => setFuzzyThreshold(+e.target.value)}
                className="flex-1 accent-blue-500" />
              <span className="text-sm font-bold text-white w-8 text-right">{fuzzyThreshold}</span>
            </div>
          </FieldRow>
          <FieldRow label="Auto-Accept If Confidence ≥"
            note="Mapping decisions above this threshold are automatically accepted">
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={100} defaultValue={90}
                className="flex-1 accent-blue-500" />
              <span className="text-sm font-bold text-white w-8 text-right">90</span>
            </div>
          </FieldRow>
          <FieldRow label="Case ID Prefixes to Strip"
            note="Comma-separated prefixes (e.g. CASE-, FALL-, PAT-)">
            <input defaultValue="CASE-,FALL-,PAT-,P-,C-"
              className="w-full px-3 py-2 text-xs rounded-lg outline-none"
              style={{ background: "#131b2e", border: "1px solid #22284a", color: "#e2e8f0" }} />
          </FieldRow>
        </Section>

        <Section title="Data Quality Rules" icon={<ShieldCheck size={16} />}>
          <FieldRow label="High Null Density Threshold"
            note="Columns with null% above this trigger a quality warning">
            <div className="flex items-center gap-3">
              <input type="range" min={10} max={100} value={nullDensityThreshold}
                onChange={e => setNullDensityThreshold(+e.target.value)}
                className="flex-1 accent-blue-500" />
              <span className="text-sm font-bold text-white w-8 text-right">{nullDensityThreshold}%</span>
            </div>
          </FieldRow>
          <FieldRow label="Outlier IQR Multiplier"
            note="Values outside mean ± (multiplier × IQR) are flagged as outliers">
            <div className="flex items-center gap-3">
              <input type="range" min={1} max={6} step={0.5} value={outlierIqr}
                onChange={e => setOutlierIqr(+e.target.value)}
                className="flex-1 accent-blue-500" />
              <span className="text-sm font-bold text-white w-8 text-right">{outlierIqr}×</span>
            </div>
          </FieldRow>
          <FieldRow label="Date Formats Accepted"
            note="Patterns validated for date columns">
            <input defaultValue="DD.MM.YYYY, YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY"
              className="w-full px-3 py-2 text-xs rounded-lg outline-none"
              style={{ background: "#131b2e", border: "1px solid #22284a", color: "#e2e8f0" }} />
          </FieldRow>
        </Section>

        <Section title="Storage & Database" icon={<Database size={16} />}>
          <FieldRow label="Database Location" note="SQLite database file path (relative to backend/)">
            <input defaultValue="./caretwin.db" readOnly
              className="w-full px-3 py-2 text-xs rounded-lg font-mono"
              style={{ background: "#131b2e", border: "1px solid #22284a", color: "#8d90a0" }} />
          </FieldRow>
          <FieldRow label="Upload Directory" note="Where uploaded source files are stored">
            <input defaultValue="./uploads/" readOnly
              className="w-full px-3 py-2 text-xs rounded-lg font-mono"
              style={{ background: "#131b2e", border: "1px solid #22284a", color: "#8d90a0" }} />
          </FieldRow>
        </Section>

        <Section title="About CareTwin" icon={<Info size={16} />}>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs py-2 border-b" style={{ borderColor: "#22284a" }}>
              <span style={{ color: "#8d90a0" }}>Version</span>
              <span className="font-mono text-white">1.0.0-MVP</span>
            </div>
            <div className="flex justify-between items-center text-xs py-2 border-b" style={{ borderColor: "#22284a" }}>
              <span style={{ color: "#8d90a0" }}>Hackathon</span>
              <span className="font-mono text-white">START Hack 2026</span>
            </div>
            <div className="flex justify-between items-center text-xs py-2 border-b" style={{ borderColor: "#22284a" }}>
              <span style={{ color: "#8d90a0" }}>Challenge</span>
              <span className="font-mono text-white">epaCC — Smart Health Data Mapping</span>
            </div>
            <div className="flex justify-between items-center text-xs py-2">
              <span style={{ color: "#8d90a0" }}>Mode</span>
              <span className="font-mono text-green-400">OFFLINE — No external APIs</span>
            </div>
          </div>
          <div className="mt-4 p-3 rounded-lg flex items-start gap-2"
            style={{ background: "#1e3a5f20", border: "1px solid #1e3a5f" }}>
            <GitBranch size={14} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs" style={{ color: "#93c5fd" }}>
              CareTwin Offline uses only local computation — no patient data ever leaves this machine.
              All processing runs on FastAPI + SQLite with no external API dependencies.
            </p>
          </div>
        </Section>

        <div className="flex justify-end">
          <button onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all"
            style={{ background: saved ? "#22c55e" : "#2563eb", color: "white" }}>
            <Save size={14} />
            {saved ? "Saved!" : "Save Settings"}
          </button>
        </div>
      </main>
    </>
  );
}
