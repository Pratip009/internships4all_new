import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Search } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Company, Internship } from "@/lib/models";
import { liveFilter } from "@/lib/queries/internships";
import { CompanyLogo } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { ButtonLink } from "@/components/ui/button";
import { PageHead, WRAP } from "@/components/site/blocks";
import { EmptyState } from "@/components/ui/empty";
import { escapeRegex, toInt } from "@/lib/utils";

export const metadata: Metadata = { title: "Companies hiring interns" };

export default async function Companies({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  await connectDB();
  const page = toInt(sp.page, 1);
  const filter = { verificationStatus: "approved", suspended: false, ...(sp.q && { name: new RegExp(escapeRegex(sp.q.slice(0, 60)), "i") }) };
  const [companies, total] = await Promise.all([
    Company.find(filter).sort({ featured: -1, name: 1 }).skip((page - 1) * 24).limit(24).select("name slug logo tagline industry location").lean(),
    Company.countDocuments(filter),
  ]);
  const counts = await Internship.aggregate<{ _id: unknown; n: number }>([{ $match: { ...liveFilter(), company: { $in: companies.map((c) => c._id) } } }, { $group: { _id: "$company", n: { $sum: 1 } } }]);
  const countBy = new Map(counts.map((c) => [String(c._id), c.n]));
  return (
    <main id="main">
      <PageHead crumb="Companies" title="Companies hiring" text="Every company is verified by our team before it can post. Look for the blue check." />
      <div className={`${WRAP} pb-20 pt-9`}>
      <form className="flex max-w-md items-center gap-2 rounded-field border border-line bg-paper-raised px-3.5 focus-within:border-sky" role="search">
        <Search size={18} className="text-ink-muted" />
        <input name="q" defaultValue={sp.q} placeholder="Search companies" aria-label="Search companies" className="h-11 w-full bg-transparent outline-none" />
      </form>
      {companies.length ? (
        <ul className="mt-7 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => (
            <li key={String(c._id)}>
              <Link href={`/companies/${c.slug}`} className="flex h-full items-center gap-4 rounded-panel border border-line p-[22px] hover:border-sky">
                <CompanyLogo company={c} size={52} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="truncate">{c.name}</span> <BadgeCheck size={15} className="shrink-0 text-sky" />
                  </span>
                  <span className="block truncate text-sm text-ink-muted">{c.tagline || [c.industry, c.location].filter(Boolean).join(" · ")}</span>
                  <span className="mt-0.5 block text-sm text-ink-muted">{countBy.get(String(c._id)) ? `${countBy.get(String(c._id))} open role${countBy.get(String(c._id)) === 1 ? "" : "s"}` : "No open roles yet"}</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="rounded-panel border border-line bg-sky-soft p-[22px]">
            <h2 className="mb-1.5 text-[19px] font-bold">Is your company hiring?</h2>
            <p className="text-ink-muted">Create a company page. Verification usually takes one business day, and you can draft listings while you wait.</p>
            <ButtonLink href="/register?role=employer" size="lg" className="mt-3.5">Create a company page</ButtonLink>
          </li>
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState art="empty-search" title="No companies found" body="Try a different name." />
        </div>
      )}
      <Pagination page={page} pages={Math.ceil(total / 24)} basePath="/companies" params={sp} />
      </div>
    </main>
  );
}
