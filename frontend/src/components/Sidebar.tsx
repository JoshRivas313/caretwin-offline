"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Database,
  Cpu,
  ShieldAlert,
  Users,
  TrendingUp,
  Settings,
} from "lucide-react";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/sources", label: "Data Sources", icon: Database },
  { href: "/mapping", label: "AI Mapping", icon: Cpu },
  { href: "/quality", label: "Quality & Anomalies", icon: ShieldAlert },
  { href: "/cases", label: "Unified Cases", icon: Users },
  { href: "/roi", label: "Business Impact", icon: TrendingUp },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 z-40 flex flex-col py-6 px-4 gap-1"
      style={{ background: "#131b2e" }}>
      <div className="mb-8 px-2">
        <h1 className="text-white font-bold text-xl tracking-tight">CareTwin</h1>
        <p className="text-xs uppercase tracking-widest mt-1" style={{ color: "#8d90a0" }}>
          Offline Intelligence
        </p>
      </div>

      <nav className="flex-1 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== "/" && path.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={[
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                active
                  ? "bg-blue-600/15 text-blue-400 border-r-4 border-blue-500"
                  : "text-[#8d90a0] hover:bg-[#171f33] hover:text-white",
              ].join(" ")}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 mt-auto border-t border-white/5 flex items-center gap-3 px-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ background: "#2563eb" }}>A</div>
        <div>
          <p className="text-xs font-semibold text-white">Senior Analyst</p>
          <p className="text-[10px]" style={{ color: "#8d90a0" }}>NODE-442</p>
        </div>
      </div>
    </aside>
  );
}
