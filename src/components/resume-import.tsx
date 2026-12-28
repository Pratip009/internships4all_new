"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Loader2, FileSearch, CheckCircle2, AlertTriangle, RotateCw, X } from "lucide-react";
import { applyResumeImportAction, dismissResumeImportAction, rescanResumeAction } from "@/lib/actions/student";
import { FileUpload } from "@/components/ui/file-upload";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { ParsedResume, ResumeFeedback } from "@/lib/resume/schema";

type Status = "none" | "pending" | "ready" | "failed" | "applied" | "dismissed";
type Props = { status: Status; parsed: ParsedResume | null; feedback: ResumeFeedback | null; source: string; error: string; hasResume: boolean };

export function ResumeImport(props: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(props.status);
  useEffect(() => setStatus(props.status), [props.status]);

  // Poll while the server reads the resume.
  useEffect(() => {
    if (status !== "pending") return;
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch("/api/resume/import", { cache: "no-store" });
        const j = await r.json();
        if (!alive) return;
        if (j.status && j.status !== "pending") {
          setStatus(j.status);
          if (j.status === "failed") toast.error(j.error || "We couldn't read that resume.");
          router.refresh();
          return;
        }
      } catch {
        /* retry */
      }
      if (alive) setTimeout(tick, 2000);
    };
    const t = setTimeout(tick, 1500);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [status, router]);

  if (status === "pending")
    return (
      <Shell tone="ink">
        <div className="flex items-center gap-4">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-white/10">
            <FileSearch size={24} className="text-marigold" />
            <span className="absolute inset-0 animate-ping rounded-[14px] bg-marigold/20" />
          </span>
          <div>
            <p className="text-lg font-bold">Reading your resume…</p>
            <p className="text-sm text-white/90">Pulling out your education, skills, projects and experience. This usually takes 10–20 seconds — you can keep editing.</p>
          </div>
        </div>
      </Shell>
    );

  if (status === "failed")
    return (
      <Shell tone="warn">
        <div className="flex flex-wrap items-center gap-4">
          <AlertTriangle className="shrink-0 text-rose" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">We couldn't auto-fill from this resume</p>
            <p className="text-sm text-ink-soft">{props.error || "Try a text-based PDF exported from Word or Google Docs."}</p>
          </div>
          <Rescan onStart={() => setStatus("pending")} />
        </div>
      </Shell>
    );

  if (status === "ready" && props.parsed) return <Review parsed={props.parsed} source={props.source} onDone={() => router.refresh()} />;

  if (!props.hasResume)
    return (
      <FileUpload kind="resume" accept="application/pdf" maxMb={5} onUploaded={() => { setStatus("pending"); router.refresh(); }}>
        <span className="flex flex-col items-start gap-4 rounded-panel bg-sky p-6 text-white sm:flex-row sm:items-center">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-marigold text-ink">
            <Sparkles size={24} />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-bold">Fill your profile in one step</span>
            <span className="block text-sm text-white/90">Upload your resume (PDF) and we'll fill in your education, skills, projects and experience for you to review.</span>
          </span>
          <span className="rounded-field bg-white px-4 py-2.5 text-[15px] font-semibold text-sky">Upload resume</span>
        </span>
      </FileUpload>
    );

  return null;
}

function Shell({ children, tone }: { children: React.ReactNode; tone: "ink" | "warn" | "plain" }) {
  return (
    <div className={cn("rounded-panel p-5 sm:p-6", tone === "ink" && "bg-sky text-white", tone === "warn" && "border border-rose/30 bg-rose-soft/40", tone === "plain" && "border-2 border-marigold bg-paper-raised")}>
      {children}
    </div>
  );
}

function Rescan({ onStart, label = "Scan again" }: { onStart: () => void; label?: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await rescanResumeAction();
          if (r.error) toast.error(r.error);
          else onStart();
        })
      }
    >
      {pending ? <Loader2 size={14} className="animate-spin" /> : <RotateCw size={14} />} {label}
    </Button>
  );
}

function Review({ parsed: p, source, onDone }: { parsed: ParsedResume; source: string; onDone: () => void }) {
  const rows = [
    { key: "basics", label: "Headline, summary, phone, location", count: [p.headline, p.about, p.phone, p.location].filter(Boolean).length, preview: [p.headline, p.location].filter(Boolean).join(" · ") },
    { key: "skills", label: "Skills", count: p.skills.length, preview: p.skills.slice(0, 8).join(", ") + (p.skills.length > 8 ? "…" : "") },
    { key: "education", label: "Education", count: p.education.length, preview: p.education.map((e) => `${e.degree}, ${e.institution}`).join(" · ") },
    { key: "experience", label: "Experience", count: p.experience.length, preview: p.experience.map((e) => `${e.title} at ${e.company}`).join(" · ") },
    { key: "projects", label: "Projects", count: p.projects.length, preview: p.projects.map((x) => x.title).join(", ") },
    { key: "certifications", label: "Certifications", count: p.certifications.length, preview: p.certifications.map((c) => c.name).join(", ") },
    { key: "achievements", label: "Achievements", count: p.achievements.length, preview: p.achievements.slice(0, 2).join(" · ") },
    { key: "links", label: "Links", count: Object.values(p.links).filter(Boolean).length, preview: Object.values(p.links).filter(Boolean).join(" · ") },
  ].filter((r) => r.count > 0);
  const [sel, setSel] = useState<Set<string>>(new Set(rows.map((r) => r.key)));
  const [overwrite, setOverwrite] = useState(false);
  const [pending, start] = useTransition();

  return (
    <Shell tone="plain">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-marigold text-ink">
          <Sparkles size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">We found this in your resume</p>
          <p className="text-sm text-ink-muted">Choose what to add to your profile. Nothing changes until you import{source === "basic" ? " — basic reading was used, so double-check the details" : ""}.</p>
        </div>
        <button type="button" onClick={() => start(async () => { await dismissResumeImportAction(); onDone(); })} aria-label="Dismiss" className="rounded-field p-1.5 text-ink-muted hover:bg-paper-sunk">
          <X size={18} />
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">We couldn't find details to import. Fill in your profile below.</p>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-field border border-line">
          {rows.map((r) => (
            <li key={r.key} className="px-4 py-3">
              <Checkbox
                checked={sel.has(r.key)}
                onChange={() => setSel((s) => { const n = new Set(s); if (n.has(r.key)) n.delete(r.key); else n.add(r.key); return n; })}
                label={<>{r.label} <span className="font-normal text-ink-muted">({r.count})</span></>}
                description={<span className="line-clamp-2">{r.preview}</span>}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Checkbox checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} label="Replace details I've already filled in" />
        <Button
          disabled={pending || sel.size === 0}
          onClick={() =>
            start(async () => {
              const r = await applyResumeImportAction([...sel], overwrite);
              if (r.error) toast.error(r.error);
              else {
                toast.success(r.message ?? "Imported.");
                onDone();
              }
            })
          }
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Import {sel.size} section{sel.size === 1 ? "" : "s"}
        </Button>
      </div>
    </Shell>
  );
}

export function ResumeScore({ feedback, source }: { feedback: ResumeFeedback; source: string }) {
  const [open, setOpen] = useState(false);
  const s = feedback.score;
  const color = s >= 80 ? "#17734A" : s >= 60 ? "#1A47E5" : s >= 40 ? "#C23A1B" : "#C8384F";
  return (
    <div className="rounded-panel border border-line bg-paper-raised p-5">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0" aria-label={`Resume score ${s} out of 100`}>
          <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#ECEEF4" strokeWidth="3.5" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(s / 100) * 97.4} 97.4`} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold">{s}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold">Resume score</p>
          <p className="text-sm text-ink-muted">{feedback.improvements.length ? `${feedback.improvements.length} way${feedback.improvements.length > 1 ? "s" : ""} to make it stronger` : "Looking good"}{source === "basic" ? " (basic check)" : ""}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Hide tips" : "See tips"}
        </Button>
      </div>
      {open && (
        <div className="mt-4 grid gap-5 border-t border-line pt-4 sm:grid-cols-2">
          {feedback.improvements.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold">Improve</p>
              <ul className="space-y-2 text-sm text-ink-soft">
                {feedback.improvements.map((t, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-marigold" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {feedback.strengths.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold">Working well</p>
              <ul className="space-y-2 text-sm text-ink-soft">
                {feedback.strengths.map((t, i) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-moss" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
