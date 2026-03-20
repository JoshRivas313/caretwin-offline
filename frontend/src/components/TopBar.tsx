"use client";
import { Bell, Search, Globe } from "lucide-react";
import { useState } from "react";
import { useLang, LANG_LABELS, LANG_FLAGS, Lang } from "@/components/LangContext";

const LANGS: Lang[] = ["en", "de", "es"];

export default function TopBar({ title }: { title: string }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);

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
            placeholder={t.search_placeholder}
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-all hover:bg-[#222a3d]"
            style={{ color: "#b4c5ff" }}
          >
            <Globe size={14} />
            <span>{LANG_FLAGS[lang]}</span>
            <span className="text-xs uppercase">{lang}</span>
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-1 rounded-lg shadow-xl overflow-hidden z-50"
              style={{ background: "#1b2541", border: "1px solid #2d3449", minWidth: "140px" }}>
              {LANGS.map(l => (
                <button
                  key={l}
                  onClick={() => { setLang(l); setOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-all ${
                    l === lang ? "bg-blue-600/20 text-blue-400" : "text-white hover:bg-[#222a3d]"
                  }`}
                >
                  <span>{LANG_FLAGS[l]}</span>
                  <span>{LANG_LABELS[l]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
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
