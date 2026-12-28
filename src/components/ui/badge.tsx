import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-paper-sunk text-ink-soft",
  info: "bg-sky-soft text-sky",
  good: "bg-moss-soft text-moss",
  warn: "bg-marigold-soft text-[#9A2A10]",
  bad: "bg-rose-soft text-rose",
  dark: "bg-sky text-white",
} as const;
export type Tone = keyof typeof tones;

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium", tones[tone], className)}>{children}</span>;
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full border border-line bg-paper-raised px-2.5 py-0.5 text-[13px] text-ink-soft", className)}>{children}</span>;
}
