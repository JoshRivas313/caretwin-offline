"use client";
import { ReactNode } from "react";
import { LangProvider } from "@/components/LangContext";

export default function Providers({ children }: { children: ReactNode }) {
  return <LangProvider>{children}</LangProvider>;
}
