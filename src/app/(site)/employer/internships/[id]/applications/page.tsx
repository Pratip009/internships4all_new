import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId, type FilterQuery } from "mongoose";
import { ArrowLeft, Download } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Company, Internship, Application, type ApplicationDoc } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { CandidateTable } from "./candidate-table";
import { EmptyState } from "@/components/ui/empty";
import { escapeRegex, serialize, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Applicants" };

const TABS = [
  { key: "", label: "All", match: ["submitted", "viewed", "shortlisted", "interview", "offered", "hired", "rejected", "withdrawn"] },
  { key: "new", label: "New", match: ["submitted"] },
  { key: "review", label: "Reviewed", match: ["viewed"] },
  { key: "shortlisted", label: "Shortlisted", match: ["shortlisted"] },
  { key: "interview", label: "Interview", match: ["interview"] },
  { key: "offer", label: "Offer / hired", match: ["offered", "hired"] },
  { key: "closed", label: "Closed", match: ["rejected", "withdrawn"] },
];

export default async function Applicants({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; q?: string; skill?: string; sort?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isValidObjectId(id)) notFound();
  const user = await requireRole("employer");
  const company = await Company.findOne({ owner: user.id }).select("_id").lean();
  const listing = company && (await Internship.findOne({ _id: id, company: company._id }).select("title skills slug").lean());
  if (!listing) notFound();

  const tab = TABS.find((t) => t.key === (sp.tab ?? "")) ?? TABS[0]!;
  const filter: FilterQuery<ApplicationDoc> = { internship: listing._id, status: { $in: tab.match } };
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q.slice(0, 60)), "i");
    filter.$or = [{ "snapshot.name": rx }, { "snapshot.college": rx }, { "snapshot.email": rx }, { "snapshot.skills": rx }, { resumeText: rx }];
  }
  if (sp.skill) filter["snapshot.skills"] = new RegExp(`^${escapeRegex(sp.skill)}$`, "i");

  const [apps, counts] = await Promise.all([
    Application.find(filter)
      .sort(sp.sort === "rating" ? { rating: -1, matchScore: -1 } : sp.sort === "oldest" ? { createdAt: 1 } : sp.sort === "newest" ? { createdAt: -1 } : { matchScore: -1, createdAt: -1 })
      .limit(500)
      .select("snapshot status createdAt rating unreadForEmployer student matchScore")
      .populate<{ student: { image?: string } }>("student", "image")
      .lean(),
    Application.aggregate<{ _id: string; n: number }>([{ $match: { internship: listing._id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const countBy = Object.fromEntries(counts.map((c) => [c._id, c.n])) as Record<string, number>;
  const lowerSkills = listing.skills.map((s) => s.toLowerCase());

  const rows = apps.map((a) => ({
    id: String(a._id),
    name: a.snapshot?.name ?? "",
    image: a.student?.image ?? "",
    college: a.snapshot?.college ?? "",
    location: a.snapshot?.location ?? "",
    status: a.status,
    rating: a.rating ?? 0,
    unread: a.unreadForEmployer,
    createdAt: a.createdAt.toISOString(),
    matched: (a.snapshot?.skills ?? []).filter((s) => lowerSkills.includes(s.toLowerCase())),
    skillCount: listing.skills.length,
    match: a.matchScore ?? 0,
  }));

  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ ...(sp.q && { q: sp.q }), ...(sp.skill && { skill: sp.skill }), ...(sp.sort && { sort: sp.sort }), ...(sp.tab && { tab: sp.tab }), ...patch });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    return `?${p.toString()}`;
  };

  return (
    <>
      <Link href="/employer/internships" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> All internships
      </Link>
      <PageHeader
        title={listing.title}
        description="Ranked by how well each candidate fits this listing. Opening an application marks it as viewed."
        actions={
          <a href={`/api/employer/export?internship=${listing._id}`} className="inline-flex h-10 items-center gap-2 rounded-field bg-white px-4 text-[15px] font-semibold text-sky hover:bg-sky-soft">
            <Download size={16} /> Export CSV
          </a>
        }
      />
      <nav className="mb-4 flex gap-1 overflow-x-auto" aria-label="Pipeline stage">
        {TABS.map((t) => {
          const n = t.match.reduce((s, k) => s + (countBy[k] ?? 0), 0);
          const active = t.key === tab.key;
          return (
            <Link key={t.key} href={qs({ tab: t.key })} aria-current={active ? "page" : undefined} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium", active ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk")}>
              {t.label} <span className={active ? "text-white/80" : "text-ink-muted"}>{n}</span>
            </Link>
          );
        })}
      </nav>
      <form className="mb-5 flex flex-wrap gap-2">
        {sp.tab && <input type="hidden" name="tab" value={sp.tab} />}
        <input name="q" defaultValue={sp.q} placeholder="Search names, colleges, skills — or words inside resumes" className="h-10 min-w-[220px] flex-1 rounded-field border border-line bg-paper-raised px-3.5 text-[15px]" />
        <select name="skill" defaultValue={sp.skill ?? ""} className="h-10 rounded-field border border-line bg-paper-raised px-3 text-[15px]" aria-label="Filter by skill">
          <option value="">Any skill</option>
          {listing.skills.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select name="sort" defaultValue={sp.sort ?? ""} className="h-10 rounded-field border border-line bg-paper-raised px-3 text-[15px]" aria-label="Sort">
          <option value="">Best match</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="rating">Your rating</option>
        </select>
        <button className="h-10 rounded-field bg-sky px-4 text-[15px] font-semibold text-white">Apply</button>
      </form>
      {rows.length ? <CandidateTable rows={serialize(rows)} /> : <EmptyState art="empty-people" title="No applicants here" body={sp.q || sp.skill ? "Try clearing the search or skill filter." : "Applicants in this stage will show up here."} />}
    </>
  );
}
