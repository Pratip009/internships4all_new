import { daysUntil, fmtDay } from "@/lib/dates";

/** The listing fields a card needs. */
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

export function deadlineLabel(deadline: Date | string) {
  const days = daysUntil(deadline);
  if (days < 0) return { text: "Closed", urgent: false };
  if (days === 0) return { text: "Closes today", urgent: true };
  if (days === 1) return { text: "Closes tomorrow", urgent: true };
  if (days <= 5) return { text: `${days} days left`, urgent: true };
  return { text: `Apply by ${fmtDay(deadline, "short")}`, urgent: false };
}
