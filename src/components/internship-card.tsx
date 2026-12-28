import Link from "next/link";
import { CompanyLogo } from "@/components/ui/avatar";
import { SaveButton } from "./save-button";
import { MatchBadge } from "./match-badge";
import { deadlineLabel, type ListingLite } from "@/lib/listing";
import type { MatchResult } from "@/lib/match";
import { jobTypeLabel } from "@/lib/constants";
import { shortPlace } from "@/lib/site-content";
import { formatStipend } from "@/lib/utils";

const MODE: Record<string, string> = { remote: "Remote", onsite: "On-site", hybrid: "Hybrid" };
const tag = "rounded-full px-2.5 py-1 text-[13px]";

/** A listing on the public pages. Dashboards use the denser InternshipRow. */
export function InternshipCard({ item, saved, signedInStudent, match, applied }: { item: ListingLite; saved?: boolean; signedInStudent?: boolean; match?: MatchResult; applied?: boolean }) {
  const company = item.company as { name?: string; logo?: { url?: string } } | undefined;
  const dl = deadlineLabel(item.deadline);
  const pay = !item.stipend?.paid && item.academicCredit ? "School credit" : formatStipend(item.stipend as never);
  return (
    <article className="group relative flex flex-col gap-3 rounded-panel border border-line bg-paper-raised p-[22px] transition hover:border-sky hover:shadow-lift">
      <div className="flex items-start gap-3">
        <CompanyLogo company={company} size={46} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-bold leading-snug">
            <Link href={`/internships/${item.slug}`} className="after:absolute after:inset-0 after:rounded-panel">
              {item.title}
            </Link>
          </h3>
          <p className="truncate text-sm text-ink-muted">{company?.name}</p>
        </div>
        <div className="relative z-10 -mr-2 -mt-1">
          <SaveButton id={String(item._id)} saved={!!saved} signedInStudent={!!signedInStudent} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className={`${tag} bg-marigold-soft font-bold text-[#8A2A12]`}>{pay}</span>
        <span className={`${tag} bg-sky-soft font-medium`}>{jobTypeLabel(item.jobType)}</span>
        <span className={`${tag} bg-sky-soft font-medium`}>{MODE[item.workMode]}</span>
        {item.workMode !== "remote" && item.location && <span className={`${tag} bg-sky-soft font-medium`}>{shortPlace(item.location)}</span>}
        {item.featured && <span className={`${tag} border border-line font-medium`}>Featured</span>}
        {applied && <span className={`${tag} bg-moss-soft font-bold text-moss`}>Applied</span>}
        {match && <MatchBadge score={match.score} />}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-[13px] text-ink-muted">
        <span className="min-w-0">
          {item.workMode !== "remote" && item.commute ? <span className="block truncate">{item.commute}</span> : null}
          <span className={dl.urgent ? "font-semibold text-rose" : ""}>{dl.text}</span>
        </span>
        <span aria-hidden className="shrink-0 text-sm font-bold text-sky">
          View role
        </span>
      </div>
    </article>
  );
}

export const CardGrid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-[18px] sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">{children}</div>;
