import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate, relativeDay } from "@/lib/dates";
import { Video, Phone, MapPin } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Company, Application } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty";

export const metadata: Metadata = { title: "Interviews" };

export default async function Interviews() {
  const user = await requireRole("employer");
  const company = await Company.findOne({ owner: user.id }).select("_id").lean();
  const since = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const apps = company
    ? await Application.find({ company: company._id, status: "interview", "interview.at": { $gte: since } })
        .sort({ "interview.at": 1 })
        .populate<{ internship: { title: string } }>("internship", "title")
        .populate<{ student: { image?: string } }>("student", "image")
        .lean()
    : [];
  const groups = new Map<string, typeof apps>();
  for (const a of apps) {
    const d = a.interview!.at!;
    const key = relativeDay(d) ?? fmtDate(d, "weekdayLong");
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }
  return (
    <>
      <PageHeader title="Interviews" description="Upcoming interviews, in order. Times are New Jersey time (Eastern)." />
      {apps.length ? (
        <div className="space-y-8">
          {[...groups.entries()].map(([day, list]) => (
            <section key={day}>
              <h2 className="mb-3 text-lg font-bold">{day}</h2>
              <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
                {list.map((a) => {
                  const Icon = a.interview?.mode === "video" ? Video : a.interview?.mode === "phone" ? Phone : MapPin;
                  return (
                    <li key={String(a._id)}>
                      <Link href={`/employer/applications/${a._id}`} className="flex items-center gap-4 p-4 hover:bg-paper-sunk">
                        <span className="w-20 shrink-0 font-display text-lg font-bold">{fmtDate(a.interview!.at!, "time")}</span>
                        <Avatar src={a.student?.image} name={a.snapshot?.name} size={40} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{a.snapshot?.name}</span>
                          <span className="block truncate text-sm text-ink-muted">{a.internship?.title}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
                          <Icon size={15} /> {a.interview?.durationMins} min
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState art="empty-interviews" title="No upcoming interviews" body="Open a candidate and choose Schedule interview to send an invitation with date, time and meeting link." />
      )}
    </>
  );
}
