"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { HOW_IT_WORKS } from "@/lib/site-content";
import { Illustration } from "@/components/ui/illustration";

const TABS = [["applicants", "For applicants"], ["employers", "For employers"]] as const;
const ART = {
  applicants: ["step-profile", "step-apply", "step-hear-back"],
  employers: ["hire-company", "hire-post", "hire-review"],
} as const;

export function HowItWorks() {
  const [tab, setTab] = useState<"applicants" | "employers">("applicants");
  const id = useId();
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tab === "applicants" ? "employers" : "applicants";
    setTab(next);
    document.getElementById(`${id}-${next}`)?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label="How it works" className="mb-7 inline-flex gap-1 rounded-[14px] border border-line bg-paper-raised p-1">
        {TABS.map(([k, label]) => (
          <button key={k} id={`${id}-${k}`} type="button" role="tab" aria-selected={tab === k} aria-controls={`${id}-panel`} tabIndex={tab === k ? 0 : -1} onKeyDown={onKey} onClick={() => setTab(k)} className={cn("min-h-11 rounded-[10px] px-[18px] font-bold", tab === k ? "bg-sky text-white" : "text-ink-muted hover:text-ink")}>
            {label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`}>
      <ol className="grid gap-[18px] md:grid-cols-3">
        {HOW_IT_WORKS[tab].map((s, i) => (
          <li key={s.title} className="overflow-hidden rounded-panel border border-line bg-paper-raised">
            {ART[tab][i] && <Illustration name={ART[tab][i]} />}
            <div className="p-[22px]">
              <span aria-hidden className="mb-4 grid h-9 w-9 place-items-center rounded-full bg-sky-soft font-extrabold text-sky">
                {i + 1}
              </span>
              <h3 className="mb-1.5 text-[19px] font-bold">{s.title}</h3>
              <p className="text-ink-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      </div>
    </>
  );
}
