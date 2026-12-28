import type { Metadata } from "next";
import Link from "next/link";
import { subDays } from "date-fns";
import { SITE_TZ, fmtDate, fromSiteTime, siteDay, siteToday } from "@/lib/dates";
import { User, Company, Internship, Application, Report } from "@/lib/models";
import { liveFilter } from "@/lib/queries/internships";
import { PageHeader } from "@/components/layout/dash-shell";
import { StatRow, Section } from "@/components/dashboard/stat";
import { DailyBars } from "@/components/dashboard/bars";
import { STATUS_META, type ApplicationStatus } from "@/lib/constants";

export const metadata: Metadata = { title: "Admin overview" };

async function daily(model: typeof User | typeof Application, match: Record<string, unknown> = {}) {
  const since = fromSiteTime(siteDay(subDays(new Date(), 13)), "00:00");
  const rows = await (model as typeof User).aggregate<{ _id: string; n: number }>([
    { $match: { ...match, createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: SITE_TZ } }, n: { $sum: 1 } } },
  ]);
  const by = new Map(rows.map((r) => [r._id, r.n]));
  return Array.from({ length: 14 }, (_, i) => {
    const d = subDays(new Date(), 13 - i);
    return { day: fmtDate(d, "short"), n: by.get(siteDay(d)) ?? 0 };
  });
}

export default async function AdminHome() {
  const now = siteToday();
  const [students, employers, companies, internships, live, expired, pendingListings, apps, pendingCompanies, openReports, signups, appsDaily, statusAgg, topListings, sources] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "employer" }),
    Company.countDocuments({ verificationStatus: "approved" }),
    Internship.countDocuments(),
    Internship.countDocuments(liveFilter()),
    Internship.countDocuments({ $or: [{ status: "closed" }, { status: "published", deadline: { $lt: now } }] }),
    Internship.countDocuments({ status: "pending" }),
    Application.countDocuments(),
    Company.countDocuments({ verificationStatus: "pending" }),
    Report.countDocuments({ status: "open" }),
    daily(User),
    daily(Application),
    Application.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Internship.find({ status: "published" }).sort({ applicationsCount: -1 }).limit(5).select("title applicationsCount views").populate<{ company: { name: string } }>("company", "name").lean(),
    User.aggregate<{ _id: string; n: number; students: number; employers: number }>([
      { $match: { signupSource: { $nin: [null, ""] } } },
      { $group: { _id: "$signupSource", n: { $sum: 1 }, students: { $sum: { $cond: [{ $eq: ["$role", "student"] }, 1, 0] } }, employers: { $sum: { $cond: [{ $eq: ["$role", "employer"] }, 1, 0] } } } },
      { $sort: { n: -1 } },
      { $limit: 10 },
    ]),
  ]);
  const totalApps = statusAgg.reduce((s, x) => s + x.n, 0) || 1;

  return (
    <>
      <PageHeader title="Overview" description="Platform health at a glance." />
      {(pendingCompanies > 0 || pendingListings > 0 || openReports > 0) && (
        <div className="mb-8 flex flex-wrap gap-3">
          {pendingCompanies > 0 && (
            <Link href="/admin/companies?status=pending" className="rounded-panel border-2 border-marigold bg-paper-raised px-4 py-3 font-semibold hover:bg-marigold-soft/40">
              {pendingCompanies} compan{pendingCompanies === 1 ? "y" : "ies"} to verify
            </Link>
          )}
          {pendingListings > 0 && (
            <Link href="/admin/internships?status=pending" className="rounded-panel border-2 border-marigold bg-paper-raised px-4 py-3 font-semibold hover:bg-marigold-soft/40">
              {pendingListings} listing{pendingListings === 1 ? "" : "s"} to review
            </Link>
          )}
          {openReports > 0 && (
            <Link href="/admin/reports" className="rounded-panel border-2 border-rose bg-paper-raised px-4 py-3 font-semibold text-rose hover:bg-rose-soft/50">
              {openReports} open report{openReports === 1 ? "" : "s"}
            </Link>
          )}
        </div>
      )}
      <StatRow
        items={[
          { label: "Students", value: students.toLocaleString("en-US"), href: "/admin/students" },
          { label: "Employers", value: employers.toLocaleString("en-US") },
          { label: "Verified companies", value: companies.toLocaleString("en-US"), href: "/admin/companies" },
          { label: "Internships posted", value: internships.toLocaleString("en-US"), href: "/admin/internships" },
          { label: "Live / expired", value: `${live} / ${expired}` },
          { label: "Applications", value: apps.toLocaleString("en-US"), href: "/admin/applications" },
        ]}
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <DailyBars data={signups} label="New sign-ups" />
        <DailyBars data={appsDaily} label="Applications submitted" />
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Section title="Application outcomes">
          <ul className="space-y-2.5">
            {statusAgg
              .sort((a, b) => b.n - a.n)
              .map((s) => (
                <li key={s._id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{STATUS_META[s._id as ApplicationStatus]?.label ?? s._id}</span>
                    <span className="tabular-nums text-ink-muted">{s.n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-paper-sunk">
                    <div className="h-2 rounded-full bg-sky" style={{ width: `${(s.n / totalApps) * 100}%` }} />
                  </div>
                </li>
              ))}
          </ul>
        </Section>
        <Section title="Where sign-ups come from">
          {sources.length ? (
            <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
              {sources.map((s) => (
                <li key={s._id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="truncate font-medium">{s._id === "direct" ? "Direct visit" : s._id}</span>
                  <span className="shrink-0 tabular-nums text-ink-muted">
                    {s.students} applicant{s.students === 1 ? "" : "s"}, {s.employers} employer{s.employers === 1 ? "" : "s"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Sources appear here as new people sign up. Add ?utm_source=instagram to links you share.</p>
          )}
        </Section>
        <Section title="Most applied-to listings">
          <ol className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
            {topListings.map((l) => (
              <li key={String(l._id)} className="flex items-center justify-between gap-3 px-4 py-3">
                <Link href={`/admin/internships/${l._id}`} className="min-w-0">
                  <span className="block truncate font-medium hover:underline">{l.title}</span>
                  <span className="block truncate text-sm text-ink-muted">{l.company?.name}</span>
                </Link>
                <span className="shrink-0 text-sm tabular-nums">
                  <span className="font-semibold">{l.applicationsCount}</span> <span className="text-ink-muted">/ {l.views} views</span>
                </span>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </>
  );
}
