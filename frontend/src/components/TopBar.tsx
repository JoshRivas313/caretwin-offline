"use client";
import { Bell, Search } from "lucide-react";

export default function TopBar({ title }: { title: string }) {
  return (
    <header className="fixed top-0 right-0 left-64 h-16 z-30 flex items-center justify-between px-8 shadow-lg"
      style={{ background: "rgba(11,19,38,0.95)", backdropFilter: "blur(16px)" }}>
      <div className="flex items-center gap-8">
        <span className="text-white font-bold text-lg tracking-tight">{title}</span>
        <div className="relative hidden lg:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8d90a0]" />
          <input
            className="rounded-lg py-1.5 pl-9 pr-4 text-sm w-64 text-white outline-none focus:ring-1 focus:ring-blue-500"
            style={{ background: "#131b2e", border: "none" }}
            placeholder="Search records..."
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg hover:bg-[#222a3d] transition-colors">
          <Bell size={18} className="text-[#8d90a0]" />
        </button>
        <span className="text-sm font-semibold" style={{ color: "#b4c5ff" }}>
          Smart Health Data Mapping
        </span>
      </div>
    </header>
  );
}
