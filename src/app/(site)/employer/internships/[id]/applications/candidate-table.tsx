"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { bulkStatusAction } from "@/lib/actions/employer";
import { Avatar } from "@/components/ui/avatar";
import { StatusPill } from "@/components/ui/status";
import { Button } from "@/components/ui/button";
import { MatchBadge } from "@/components/match-badge";

type Row = { id: string; name: string; image: string; college: string; location: string; status: string; rating: number; unread: number; createdAt: string; matched: string[]; skillCount: number; match: number };

export function CandidateTable({ rows }: { rows: Row[] }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [pending, start] = useTransition();
  const router = useRouter();
  const selectable = rows.filter((r) => r.status !== "withdrawn");
  const allOn = selectable.length > 0 && selectable.every((r) => sel.has(r.id));
  const toggle = (id: string) => setSel((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const bulk = (status: "shortlisted" | "rejected") =>
    start(async () => {
      const res = await bulkStatusAction([...sel], status);
      if (res.error) toast.error(res.error);
      else toast.success(res.message ?? "Updated.");
      setSel(new Set());
      router.refresh();
    });

  return (
    <div className="rounded-panel border border-line bg-paper-raised">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(selectable.map((r) => r.id)))} className="h-4 w-4 accent-sky" />
          {sel.size ? `${sel.size} selected` : "Select all"}
        </label>
        {sel.size > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="dark" disabled={pending} onClick={() => bulk("shortlisted")}>
              Shortlist
            </Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => bulk("rejected")}>
              Not selected
            </Button>
          </div>
        )}
      </div>
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-paper-sunk">
            <input type="checkbox" aria-label={`Select ${r.name}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} disabled={r.status === "withdrawn"} className="h-4 w-4 shrink-0 accent-sky" />
            <Avatar src={r.image} name={r.name} size={40} />
            <Link href={`/employer/applications/${r.id}`} className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate font-semibold hover:underline">{r.name}</span>
                {r.unread > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{r.unread} new</span>}
              </span>
              <span className="block truncate text-sm text-ink-muted">{[r.college, r.location].filter(Boolean).join(" · ") || "—"}</span>
            </Link>
            <span className="hidden w-44 items-center gap-2 md:flex">
              {r.match > 0 && <MatchBadge score={r.match} />}
              <span className="text-xs text-ink-muted">
                {r.matched.length}/{r.skillCount} skills
              </span>
            </span>
            <span className="hidden items-center gap-0.5 lg:flex" role="img" aria-label={`Rated ${r.rating} of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={14} className={n <= r.rating ? "fill-marigold stroke-marigold" : "stroke-line"} />
              ))}
            </span>
            <span className="hidden w-24 text-right text-sm text-ink-muted sm:block">{formatDistanceToNowStrict(new Date(r.createdAt), { addSuffix: true })}</span>
            <StatusPill status={r.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
