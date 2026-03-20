// View 1 — Overview & Upload
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload, CheckCircle, AlertTriangle, XCircle, Loader2,
  FileText, Database, Cpu, ShieldAlert, Users, TrendingUp, RefreshCw,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import { useLang } from "@/components/LangContext";
import {
  uploadFile, processFile, listFiles, deleteFile,
  dashboardStats, type SourceFile, type DashboardStats,
} from "@/lib/api";

const CATEGORY_COLORS: Record<string, string> = {
  labs: "#22c55e", medication: "#8b5cf6", nursing: "#06b6d4",
  icd_ops: "#f59e0b", epa: "#ec4899", device: "#3b82f6",
  demographics: "#14b8a6", unknown: "#6b7280",
};
const FILE_LANG_FLAGS: Record<string, string> = {
  de: "🇩🇪", en: "🇬🇧", fr: "🇫🇷", it: "🇮🇹", es: "🇪🇸",
};
const SEVERITY_ICON: Record<string, React.ReactNode> = {
  critical: <XCircle size={14} className="text-red-400" />,
  warning: <AlertTriangle size={14} className="text-yellow-400" />,
  info: <CheckCircle size={14} className="text-blue-400" />,
};

export default function OverviewPage() {
  const router = useRouter();
  const { t } = useLang();
  const dropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const refresh = useCallback(async () => {
    try { const [f, s] = await Promise.all([listFiles(), dashboardStats()]); setFiles(f); setStats(s); } catch {}
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const handleFiles = async (incoming: FileList | File[]) => {
    const arr = Array.from(incoming).filter(f =>
      [".csv",".xlsx",".xls",".txt",".pdf",".docx"].some(e => f.name.toLowerCase().endsWith(e)));
    if (!arr.length) return;
    setUploading(true);
    for (const file of arr) { try { await uploadFile(file); } catch {} }
    setUploading(false);
    await refresh();
  };

  const handleProcess = async (id: number) => {
    setProcessingId(id);
    try { await processFile(id); } catch {}
    setProcessingId(null);
    await refresh();
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, []);

  const statusIcon = (s: SourceFile) => {
    if (s.header_corrupted) return <AlertTriangle size={14} className="text-yellow-400" />;
    if (s.status === "quality_checked" || s.status === "mapped") return <CheckCircle size={14} className="text-green-400" />;
    return <CheckCircle size={14} className="text-blue-400" />;
  };

  return (
    <>
      <TopBar title={t.overview_title} />
      <main className="pt-16 p-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard label={t.metric_quality} value={stats ? `${stats.quality_score}%` : "—"} icon={<CheckCircle size={20} className="text-green-400"/>} borderColor="border-green-500" sub={`${stats?.total_files ?? 0} ${t.files_processed}`}/>
          <MetricCard label={t.metric_files} value={stats?.total_files ?? "—"} icon={<Database size={20} className="text-blue-400"/>} borderColor="border-blue-500" sub={`${stats?.total_rows?.toLocaleString() ?? 0} ${t.total_rows}`}/>
          <MetricCard label={t.metric_anomalies} value={stats?.open_issues ?? "—"} icon={<AlertTriangle size={20} className="text-yellow-400"/>} borderColor="border-yellow-500" sub={`${stats?.critical_issues ?? 0} ${t.critical}`}/>
          <MetricCard label={t.metric_confidence} value={stats ? `${stats.avg_mapping_confidence}%` : "—"} icon={<Cpu size={20} className="text-purple-400"/>} borderColor="border-purple-500" sub={t.semantic_engine}/>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <section className="col-span-12 lg:col-span-5 space-y-4">
            <h2 className="text-lg font-bold text-white">{t.upload_title}</h2>
            <div ref={dropRef} onDragOver={e=>{e.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={onDrop} onClick={()=>inputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all ${dragOver?"border-blue-400 bg-blue-500/10":"border-[#434655] hover:border-blue-500 hover:bg-[#131b2e]"}`}>
              {uploading?<Loader2 size={36} className="text-blue-400 animate-spin"/>:<Upload size={36} className="text-[#8d90a0]"/>}
              <p className="text-sm text-white font-medium">{uploading?t.uploading:t.upload_drag}</p>
              <p className="text-xs" style={{color:"#8d90a0"}}>{t.upload_formats}</p>
              <input ref={inputRef} type="file" multiple accept=".csv,.xlsx,.xls,.txt,.pdf,.docx" className="hidden" onChange={e=>e.target.files&&handleFiles(e.target.files)}/>
            </div>
            <div className="space-y-2">
              {files.map(f=>(
                <div key={f.id} className="flex items-center gap-3 p-3 rounded-xl" style={{background:"#171f33",borderLeft:`3px solid ${CATEGORY_COLORS[f.inferred_category]??"#6b7280"}`}}>
                  <FileText size={16} className="shrink-0" style={{color:CATEGORY_COLORS[f.inferred_category]??"#6b7280"}}/>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{f.original_filename}</p>
                    <p className="text-[10px]" style={{color:"#8d90a0"}}>
                      {f.row_count?.toLocaleString()} {t.rows} · {f.col_count} {t.cols} · {f.inferred_category}
                      {f.detected_language && <span className="ml-1 font-bold">{FILE_LANG_FLAGS[f.detected_language] || f.detected_language.toUpperCase()} {f.detected_language.toUpperCase()}</span>}
                    </p>
                  </div>
                  {statusIcon(f)}
                  {f.status==="profiled"&&<button onClick={e=>{e.stopPropagation();handleProcess(f.id);}} className="text-[10px] px-2 py-1 rounded bg-blue-600 text-white font-bold hover:bg-blue-700">{processingId===f.id?<Loader2 size={10} className="animate-spin"/>:"Process"}</button>}
                  {(f.status==="mapped"||f.status==="quality_checked")&&<button onClick={e=>{e.stopPropagation();router.push(`/sources?file=${f.id}`);}} className="text-[10px] px-2 py-1 rounded text-blue-400 font-bold" style={{background:"#222a3d"}}>View</button>}
                  <button onClick={e=>{e.stopPropagation();deleteFile(f.id).then(refresh);}} className="text-[10px] px-1.5 py-1 rounded text-red-400 hover:bg-red-500/10">✕</button>
                </div>
              ))}
              {!files.length&&<p className="text-sm text-center py-4" style={{color:"#8d90a0"}}>{t.no_files}</p>}
            </div>
          </section>

          <section className="col-span-12 lg:col-span-7 space-y-6">
            <div className="rounded-xl p-6" style={{background:"#171f33"}}>
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-bold text-white">{t.data_axes}</h3>
                <button onClick={refresh} className="p-1.5 rounded hover:bg-[#222a3d]"><RefreshCw size={14} className="text-[#8d90a0]"/></button>
              </div>
              <div className="space-y-3">
                {stats&&Object.entries(stats.by_category).length>0
                  ?Object.entries(stats.by_category).map(([cat,count])=><CategoryRow key={cat} category={cat} count={count as number} total={stats.total_files}/>)
                  :["labs","medication","nursing","icd_ops","device"].map(cat=><CategoryRow key={cat} category={cat} count={0} total={1}/>)}
              </div>
            </div>
            <div className="rounded-xl p-6" style={{background:"#171f33"}}>
              <h3 className="font-bold text-white mb-4">{t.recent_issues}</h3>
              {stats?.recent_issues?.length
                ?<div className="space-y-2">{stats.recent_issues.map(i=>(
                  <div key={i.id} className="flex items-start gap-3 p-3 rounded-lg" style={{background:"#131b2e"}}>
                    {SEVERITY_ICON[i.severity]??SEVERITY_ICON.info}
                    <div className="flex-1 min-w-0"><p className="text-xs text-white truncate">{i.description}</p><p className="text-[10px]" style={{color:"#8d90a0"}}>{i.type} · {i.severity}</p></div>
                  </div>))}</div>
                :<p className="text-sm" style={{color:"#8d90a0"}}>{t.no_issues}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <QuickAction icon={<Cpu size={18}/>} label="Review Mappings" href="/mapping" color="#8b5cf6"/>
              <QuickAction icon={<ShieldAlert size={18}/>} label="Quality Report" href="/quality" color="#f59e0b"/>
              <QuickAction icon={<Users size={18}/>} label="Unified Cases" href="/cases" color="#22c55e"/>
              <QuickAction icon={<TrendingUp size={18}/>} label="Source Profiles" href="/sources" color="#06b6d4"/>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function MetricCard({label,value,icon,borderColor,sub}:{label:string;value:string|number;icon:React.ReactNode;borderColor:string;sub?:string}){
  return(<div className={`rounded-xl p-5 border-l-4 ${borderColor}`} style={{background:"#171f33"}}><div className="flex justify-between items-start mb-2"><span className="text-xs uppercase tracking-wider" style={{color:"#8d90a0"}}>{label}</span>{icon}</div><p className="text-3xl font-bold text-white">{value}</p>{sub&&<p className="text-[10px] mt-1" style={{color:"#8d90a0"}}>{sub}</p>}</div>);
}
function CategoryRow({category,count,total}:{category:string;count:number;total:number}){
  const pct=total>0?Math.round((count/total)*100):0;const color=CATEGORY_COLORS[category]??"#6b7280";
  return(<div className="flex items-center gap-4 p-2 rounded-lg hover:bg-[#222a3d]"><div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:"#222a3d"}}><Database size={14} style={{color}}/></div><div className="flex-1 grid grid-cols-3 items-center gap-4"><span className="text-sm font-medium text-white capitalize">{category}</span><div className="flex items-center gap-2"><div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{background:"#2d3449"}}><div className="h-full rounded-full" style={{width:`${pct}%`,background:color}}/></div><span className="text-[10px] font-bold text-white">{count}</span></div><span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-center" style={{background:`${color}20`,color}}>{count>0?"READY":"PENDING"}</span></div></div>);
}
function QuickAction({icon,label,href,color}:{icon:React.ReactNode;label:string;href:string;color:string}){
  const router=useRouter();
  return(<button onClick={()=>router.push(href)} className="flex items-center gap-3 p-4 rounded-xl text-left hover:opacity-90 transition-opacity" style={{background:`${color}15`,border:`1px solid ${color}30`}}><span style={{color}}>{icon}</span><span className="text-sm font-medium text-white">{label}</span></button>);
}


