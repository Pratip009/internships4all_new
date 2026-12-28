import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { BellRing } from "lucide-react";
import { requireRole } from "@/lib/session";
import { SavedSearch } from "@/lib/models";
import { searchInternships } from "@/lib/queries/internships";
import { PageHeader } from "@/components/layout/dash-shell";
import { EmptyState } from "@/components/ui/empty";
import { ButtonLink } from "@/components/ui/button";
import { DeleteAlert } from "./delete-alert";

export const metadata: Metadata = { title: "Job alerts" };

export default async function Alerts() {
  const user = await requireRole("student");
  const alerts = await SavedSearch.find({ user: user.id }).sort({ createdAt: -1 }).lean();
  const counts = await Promise.all(
    alerts.map(async (a) => {
      const sp = Object.fromEntries([...new URLSearchParams(a.query).keys()].map((k) => [k, new URLSearchParams(a.query).getAll(k)]));
      const [all, fresh] = await Promise.all([searchInternships(sp), searchInternships(sp, { publishedAt: { $gt: a.lastSentAt } })]);
      return { total: all.total, fresh: fresh.total };
    }),
  );
  return (
    <>
      <PageHeader title="Job alerts" description="We check your saved searches every morning and email you new matches." actions={<ButtonLink href="/internships" variant="white">New search</ButtonLink>} />
      {alerts.length ? (
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {alerts.map((a, i) => (
            <li key={String(a._id)} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <BellRing size={18} className="shrink-0 text-marigold-deep" />
              <Link href={`/internships?${a.query}`} className="min-w-0 flex-1">
                <span className="block truncate font-semibold hover:underline">{a.name}</span>
                <span className="text-sm text-ink-muted">
                  {counts[i]!.total} open now · last emailed {formatDistanceToNowStrict(a.lastSentAt, { addSuffix: true })}
                </span>
              </Link>
              {counts[i]!.fresh > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">{counts[i]!.fresh} new</span>}
              <DeleteAlert id={String(a._id)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<BellRing size={28} />} title="No alerts yet" body="Search or filter internships, then tap “Alert me” to get new matches by email." action={<ButtonLink href="/internships">Browse internships</ButtonLink>} />
      )}
    </>
  );
}
