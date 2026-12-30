import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate, fmtDay } from "@/lib/dates";
import { Eye, Users } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Company, Internship, Application } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { ListingStatus } from "@/components/ui/status";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";
import { ListingActions } from "./listing-actions";

export const metadata: Metadata = { title: "Your internships" };

export default async function MyInternships() {
  const user = await requireRole("employer");
  const company = await Company.findOne({ owner: user.id }).select("_id").lean();
  const items = company ? await Internship.find({ company: company._id }).sort({ updatedAt: -1 }).lean() : [];
  const fresh = company
    ? await Application.aggregate<{ _id: unknown; n: number }>([{ $match: { company: company._id, status: "submitted" } }, { $group: { _id: "$internship", n: { $sum: 1 } } }])
    : [];
  const freshBy = new Map(fresh.map((f) => [String(f._id), f.n]));

  return (
    <>
      <PageHeader title="Internships" description="Manage listings and review applicants." actions={<ButtonLink href="/employer/internships/new" variant="white">Post an internship</ButtonLink>} />
      {items.length ? (
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {items.map((i) => (
            <li key={String(i._id)} className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/employer/internships/${i._id}/edit`} className="truncate font-display text-[17px] font-semibold hover:underline">
                    {i.title}
                  </Link>
                  <ListingStatus status={i.status} />
                  {i.featured && <span className="text-xs font-semibold text-marigold-deep">Featured</span>}
                </div>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Eye size={14} /> {i.views} views
                  </span>
                  <span>Apply by {fmtDay(i.deadline, "date")}</span>
                  <span>Updated {fmtDate(i.updatedAt, "short")}</span>
                </p>
                {i.status === "rejected" && i.moderationNote && <p className="mt-1 text-sm text-rose">Reviewer: {i.moderationNote}</p>}
              </div>
              <Link href={`/employer/internships/${i._id}/applications`} className="inline-flex items-center gap-2 rounded-field border border-line px-3.5 py-2 text-sm font-semibold hover:border-sky">
                <Users size={16} /> {i.applicationsCount} applicant{i.applicationsCount === 1 ? "" : "s"}
                {freshBy.get(String(i._id)) ? <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{freshBy.get(String(i._id))} new</span> : null}
              </Link>
              <ListingActions id={String(i._id)} status={i.status} slug={i.slug} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState art="empty-listings" title="No internships yet" body="Post your first listing — it takes about ten minutes." action={<ButtonLink href="/employer/internships/new">Post an internship</ButtonLink>} />
      )}
    </>
  );
}
