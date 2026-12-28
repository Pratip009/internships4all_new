import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate, fmtDay } from "@/lib/dates";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Internship, Application, Report } from "@/lib/models";
import { ListingStatus, StatusPill } from "@/components/ui/status";
import { Badge, Chip } from "@/components/ui/badge";
import { CompanyLogo } from "@/components/ui/avatar";
import { Section } from "@/components/dashboard/stat";
import { ModerationButtons, AdminInternshipForm } from "../moderation";
import { jobTypeLabel } from "@/lib/constants";
import { formatStipend } from "@/lib/utils";

export const metadata: Metadata = { title: "Listing" };

export default async function AdminInternship({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const i = await Internship.findById(id).populate<{ company: { _id: unknown; name: string; logo?: { url?: string }; verificationStatus: string } }>("company", "name logo verificationStatus").lean();
  if (!i) notFound();
  const [apps, reports] = await Promise.all([
    Application.find({ internship: i._id }).sort({ createdAt: -1 }).limit(50).select("snapshot status createdAt").lean(),
    Report.find({ target: i._id }).sort({ createdAt: -1 }).lean(),
  ]);
  return (
    <>
      <Link href="/admin/internships" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Internships
      </Link>
      <header className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-center">
        <CompanyLogo company={i.company} size={60} />
        <div className="flex-1">
          <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">{i.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-ink-muted">
            <Link href={`/admin/companies/${i.company?._id}`} className="hover:underline">
              {i.company?.name}
            </Link>
            <ListingStatus status={i.status} />
            {i.featured && <Badge tone="warn">Featured</Badge>}
            {reports.length > 0 && <Badge tone="bad">{reports.length} report{reports.length > 1 ? "s" : ""}</Badge>}
            <Link href={`/internships/${i.slug}`} className="inline-flex items-center gap-1 text-sm text-sky hover:underline">
              View as student <ExternalLink size={12} />
            </Link>
          </p>
        </div>
      </header>
      <div className="mt-6">
        <ModerationButtons id={String(i._id)} status={i.status} featured={i.featured} />
      </div>
      {i.moderationNote && <p className="mt-4 text-sm text-ink-muted">Last moderation note: {i.moderationNote}</p>}

      <Section title="Listing details">
        <dl className="grid gap-4 rounded-panel border border-line bg-paper-raised p-5 sm:grid-cols-3">
          {[
            ["Type", jobTypeLabel(i.jobType)],
            ["Pay", formatStipend(i.stipend)],
            ["Duration", `${i.durationMonths} months`],
            ["Mode", `${i.workMode}${i.location ? ` · ${i.location}` : ""}`],
            ["Deadline", fmtDay(i.deadline, "date")],
            ["Openings", String(i.openings)],
            ["Views / applicants", `${i.views} / ${i.applicationsCount}`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-ink-muted">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          {i.skills.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
      </Section>

      {reports.length > 0 && (
        <Section title="Reports">
          <ul className="space-y-2">
            {reports.map((r) => (
              <li key={String(r._id)} className="rounded-panel border border-line bg-paper-raised p-4 text-sm">
                <p className="font-semibold">
                  {r.reason} <Badge tone={r.status === "open" ? "bad" : "neutral"}>{r.status}</Badge>
                </p>
                {r.details && <p className="mt-1 text-ink-soft">{r.details}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Edit listing">
        <AdminInternshipForm
          id={String(i._id)}
          v={{ title: i.title, summary: i.summary, description: i.description, category: i.category, location: i.location, deadline: i.deadline.toISOString().slice(0, 10) }}
        />
      </Section>

      <Section title={`Applicants (${i.applicationsCount})`}>
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {apps.map((a) => (
            <li key={String(a._id)}>
              <Link href={`/admin/applications/${a._id}`} className="flex items-center justify-between px-4 py-3 hover:bg-paper-sunk">
                <span>
                  <span className="block font-medium">{a.snapshot?.name}</span>
                  <span className="text-sm text-ink-muted">{fmtDate(a.createdAt, "date")}</span>
                </span>
                <StatusPill status={a.status} />
              </Link>
            </li>
          ))}
          {!apps.length && <li className="px-4 py-6 text-center text-sm text-ink-muted">No applicants yet.</li>}
        </ul>
      </Section>
    </>
  );
}
