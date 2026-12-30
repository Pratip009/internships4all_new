import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate } from "@/lib/dates";
import { requireRole } from "@/lib/session";
import { Application } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { CompanyLogo } from "@/components/ui/avatar";
import { RouteTracker } from "@/components/ui/route-tracker";
import { StatusPill } from "@/components/ui/status";
import { EmptyState } from "@/components/ui/empty";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My applications" };

const TABS = [
  { key: "", label: "All", match: null },
  { key: "review", label: "In review", match: ["submitted", "viewed"] },
  { key: "shortlisted", label: "Shortlisted", match: ["shortlisted"] },
  { key: "interview", label: "Interview", match: ["interview"] },
  { key: "offers", label: "Offers", match: ["offered", "hired"] },
  { key: "rejected", label: "Closed", match: ["rejected", "withdrawn"] },
] as const;

type Populated = { internship: { title: string; slug: string }; company: { name: string; logo?: { url?: string } } };

export default async function MyApplications({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  const user = await requireRole("student");
  const all = await Application.find({ student: user.id }).sort({ updatedAt: -1 }).populate<Populated>([{ path: "internship", select: "title slug" }, { path: "company", select: "name logo" }]).lean();
  const tab = TABS.find((t) => t.key === status) ?? TABS[0];
  const apps = tab.match ? all.filter((a) => (tab.match as readonly string[]).includes(a.status)) : all;

  return (
    <>
      <PageHeader title="Applications" description="Every application, and exactly where it stands." />
      <nav className="mb-6 flex gap-1 overflow-x-auto" aria-label="Filter applications">
        {TABS.map((t) => {
          const n = t.match ? all.filter((a) => (t.match as readonly string[]).includes(a.status)).length : all.length;
          return (
            <Link key={t.key} href={t.key ? `?status=${t.key}` : "?"} aria-current={t.key === tab.key ? "page" : undefined} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium", t.key === tab.key ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk")}>
              {t.label} <span className={t.key === tab.key ? "text-white/80" : "text-ink-muted"}>{n}</span>
            </Link>
          );
        })}
      </nav>
      {apps.length ? (
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {apps.map((a) => (
            <li key={String(a._id)}>
              <Link href={`/student/applications/${a._id}`} className="grid gap-4 p-4 hover:bg-paper-sunk sm:p-5 md:grid-cols-[1fr_300px] md:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <CompanyLogo company={a.company} size={44} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{a.internship?.title ?? "Listing removed"}</p>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                      {a.company?.name} · Applied {fmtDate(a.createdAt, "date")}
                      {a.unreadForStudent > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{a.unreadForStudent} new message{a.unreadForStudent > 1 ? "s" : ""}</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <RouteTracker status={a.status} timeline={a.timeline} compact />
                  </div>
                  <StatusPill status={a.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState art="empty-applications" title={all.length ? "Nothing in this group" : "You haven't applied yet"} body={all.length ? "Try another tab." : "Find a role that fits and apply in a couple of minutes."} action={!all.length && <ButtonLink href="/internships">Browse internships</ButtonLink>} />
      )}
    </>
  );
}
