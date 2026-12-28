import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { fmtDay } from "@/lib/dates";
import { requireRole } from "@/lib/session";
import { Company, Internship, Application } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { StatRow, Section } from "@/components/dashboard/stat";
import { Avatar } from "@/components/ui/avatar";
import { StatusPill, ListingStatus } from "@/components/ui/status";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";
import { Briefcase } from "lucide-react";

export const metadata: Metadata = { title: "Employer dashboard" };

export default async function EmployerHome() {
  const user = await requireRole("employer");
  const company = await Company.findOne({ owner: user.id }).lean();
  if (!company)
    return (
      <>
        <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} />
        <EmptyState icon={<Briefcase size={28} />} title="Start with your company profile" body="Students trust listings from complete, verified companies. It takes about five minutes." action={<ButtonLink href="/employer/company">Set up company</ButtonLink>} />
      </>
    );

  const [listings, apps, statusCounts] = await Promise.all([
    Internship.find({ company: company._id }).sort({ updatedAt: -1 }).select("title status views applicationsCount deadline publishedAt").lean(),
    Application.find({ company: company._id }).sort({ createdAt: -1 }).limit(8).populate<{ internship: { title: string } }>("internship", "title").populate<{ student: { image?: string } }>("student", "image").lean(),
    Application.aggregate<{ _id: string; n: number }>([{ $match: { company: company._id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const sc = Object.fromEntries(statusCounts.map((s) => [s._id, s.n])) as Record<string, number>;
  const total = Object.values(sc).reduce((a, b) => a + b, 0);
  const upcoming = await Application.countDocuments({ company: company._id, status: "interview", "interview.at": { $gte: new Date() } });
  const live = listings.filter((l) => l.status === "published");

  return (
    <>
      <PageHeader
        title={company.name}
        description={`Signed in as ${user.name}`}
        actions={
          <>
            <ButtonLink href={`/companies/${company.slug}`} variant="outline-white">
              View public page
            </ButtonLink>
            <ButtonLink href="/employer/internships/new" variant="white">Post an internship</ButtonLink>
          </>
        }
      />
      <StatRow
        items={[
          { label: "Live internships", value: live.length, href: "/employer/internships" },
          { label: "Applications", value: total },
          { label: "New", value: sc.submitted ?? 0, highlight: (sc.submitted ?? 0) > 0 },
          { label: "Shortlisted", value: sc.shortlisted ?? 0 },
          { label: "Interviews ahead", value: upcoming, href: "/employer/interviews" },
          { label: "Hired", value: (sc.hired ?? 0) + (sc.offered ?? 0) },
        ]}
      />

      <Section title="Latest applicants">
        {apps.length ? (
          <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
            {apps.map((a) => (
              <li key={String(a._id)}>
                <Link href={`/employer/applications/${a._id}`} className="flex items-center gap-3 p-4 hover:bg-paper-sunk">
                  <Avatar src={a.student?.image} name={a.snapshot?.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{a.snapshot?.name}</p>
                    <p className="truncate text-sm text-ink-muted">
                      {a.internship?.title} · {formatDistanceToNowStrict(a.createdAt, { addSuffix: true })}
                    </p>
                  </div>
                  {a.unreadForEmployer > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{a.unreadForEmployer} new</span>}
                  <StatusPill status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No applicants yet" body={live.length ? "Share your listing link to reach more students." : "Publish an internship to start receiving applications."} />
        )}
      </Section>

      <Section title="Listing performance">
        {listings.length ? (
          <div className="overflow-x-auto rounded-panel border border-line bg-paper-raised">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead className="border-b border-line text-sm text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Internship</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Views</th>
                  <th className="px-4 py-3 text-right font-medium">Applicants</th>
                  <th className="px-4 py-3 text-right font-medium">Conversion</th>
                  <th className="px-4 py-3 font-medium">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {listings.slice(0, 10).map((l) => (
                  <tr key={String(l._id)} className="hover:bg-paper-sunk">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/employer/internships/${l._id}/applications`} className="hover:underline">
                        {l.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <ListingStatus status={l.status} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{l.views}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{l.applicationsCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{l.views ? `${((l.applicationsCount / l.views) * 100).toFixed(1)}%` : "—"}</td>
                    <td className="px-4 py-3 text-ink-muted">{fmtDay(l.deadline, "short")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No listings yet" action={<ButtonLink href="/employer/internships/new">Post an internship</ButtonLink>} />
        )}
      </Section>
    </>
  );
}
