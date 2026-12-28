import Link from "next/link";
import { differenceInCalendarDays } from "date-fns";
import { daysUntil, fmtDay } from "@/lib/dates";
import { BadgeCheck, Banknote, Clock, MapPin } from "lucide-react";
import { CompanyLogo } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "./save-button";
import { MatchBadge } from "./match-badge";
import type { MatchResult } from "@/lib/match";
import { formatStipend } from "@/lib/utils";
import { jobTypeLabel } from "@/lib/constants";

export type ListingLite = {
  _id: unknown;
  title: string;
  slug: string;
  summary?: string | null;
  workMode: string;
  location?: string | null;
  stipend?: { paid?: boolean | null; min?: number | null; max?: number | null; period?: string | null } | null;
  durationMonths: number;
  deadline: Date | string;
  skills?: string[] | null;
  jobType?: string | null;
  academicCredit?: boolean | null;
  commute?: string | null;
  featured?: boolean | null;
  publishedAt?: Date | string | null;
  company?: { name?: string | null; slug?: string | null; logo?: { url?: string | null } | null; verificationStatus?: string | null } | unknown;
};

const MODE = { remote: "Remote", onsite: "On-site", hybrid: "Hybrid" } as Record<string, string>;

export function deadlineLabel(deadline: Date | string) {
  const days = daysUntil(deadline);
  if (days < 0) return { text: "Closed", urgent: false };
  if (days === 0) return { text: "Closes today", urgent: true };
  if (days === 1) return { text: "Closes tomorrow", urgent: true };
  if (days <= 5) return { text: `${days} days left`, urgent: true };
  return { text: `Apply by ${fmtDay(deadline, "short")}`, urgent: false };
}

export function InternshipRow({ item, saved, signedInStudent, matched, match }: { item: ListingLite; saved?: boolean; signedInStudent?: boolean; matched?: string[]; match?: MatchResult }) {
  matched ??= match?.matched;
  const company = item.company as { name?: string; slug?: string; logo?: { url?: string }; verificationStatus?: string } | undefined;
  const dl = deadlineLabel(item.deadline);
  const isNew = item.publishedAt && differenceInCalendarDays(new Date(), new Date(item.publishedAt)) <= 3;
  return (
    <article className="group relative flex gap-4 px-1 py-5 sm:px-3">
      <CompanyLogo company={company} size={52} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="font-display text-[18px] font-semibold leading-snug text-ink">
            <Link href={`/internships/${item.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-marigold group-hover:decoration-[3px] group-hover:underline-offset-4">
              {item.title}
            </Link>
          </h3>
          {item.jobType && item.jobType !== "internship" && <Badge tone="neutral">{jobTypeLabel(item.jobType)}</Badge>}
          {item.featured && <Badge tone="warn">Featured</Badge>}
          {isNew && !item.featured && <Badge tone="info">New</Badge>}
          {match && <MatchBadge score={match.score} />}
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-[15px] text-ink-soft">
          {company?.name}
          {company?.verificationStatus === "approved" && <BadgeCheck size={16} className="text-sky" aria-label="Verified company" />}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} />
            {item.workMode === "remote" ? "Remote" : `${MODE[item.workMode]}, ${item.location}`}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <Banknote size={15} className="text-ink-muted" />
            {formatStipend(item.stipend as never)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={15} />
            {item.durationMonths} {item.durationMonths === 1 ? "month" : "months"}
          </span>
          <span className={dl.urgent ? "font-semibold text-rose" : ""}>{dl.text}</span>
        </div>
        {matched && matched.length > 0 && (
          <p className="mt-2 text-sm text-moss">
            Matches your skills: <span className="font-medium">{matched.slice(0, 4).join(", ")}</span>
          </p>
        )}
      </div>
      <div className="relative z-10 self-start">
        <SaveButton id={String(item._id)} saved={!!saved} signedInStudent={!!signedInStudent} />
      </div>
    </article>
  );
}

export function ListingList({ children }: { children: React.ReactNode }) {
  return <div className="divide-y divide-line rounded-panel border border-line bg-paper-raised px-3 sm:px-4">{children}</div>;
}
