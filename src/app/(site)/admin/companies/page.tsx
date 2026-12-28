import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate } from "@/lib/dates";
import { Company } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { CompanyLogo } from "@/components/ui/avatar";
import { VerifyStatus } from "@/components/ui/status";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty";
import { SearchBar, Tabs } from "../search-bar";
import { escapeRegex, toInt } from "@/lib/utils";

export const metadata: Metadata = { title: "Companies" };

export default async function AdminCompanies({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = toInt(sp.page, 1);
  const filter: Record<string, unknown> = {};
  if (sp.status === "suspended") filter.suspended = true;
  else if (sp.status) filter.verificationStatus = sp.status;
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q.slice(0, 60)), "i");
    filter.$or = [{ name: rx }, { contactEmail: rx }, { industry: rx }];
  }
  const counts = await Company.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$verificationStatus", n: { $sum: 1 } } }]);
  const c = Object.fromEntries(counts.map((x) => [x._id, x.n])) as Record<string, number>;
  const [list, total, suspended] = await Promise.all([
    Company.find(filter).sort(sp.status === "pending" ? { updatedAt: 1 } : { createdAt: -1 }).skip((page - 1) * 25).limit(25).populate<{ owner: { name: string; email: string } }>("owner", "name email").lean(),
    Company.countDocuments(filter),
    Company.countDocuments({ suspended: true }),
  ]);
  return (
    <>
      <PageHeader title="Companies" />
      <Tabs
        current={sp.status ?? ""}
        params={sp}
        tabs={[
          { key: "", label: "All", n: Object.values(c).reduce((a, b) => a + b, 0) },
          { key: "pending", label: "Awaiting verification", n: c.pending ?? 0 },
          { key: "approved", label: "Verified", n: c.approved ?? 0 },
          { key: "rejected", label: "Changes requested", n: c.rejected ?? 0 },
          { key: "incomplete", label: "Incomplete", n: c.incomplete ?? 0 },
          { key: "suspended", label: "Suspended", n: suspended },
        ]}
      />
      <SearchBar placeholder="Company, email or industry" params={sp} />
      {list.length ? (
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {list.map((co) => (
            <li key={String(co._id)}>
              <Link href={`/admin/companies/${co._id}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-paper-sunk">
                <CompanyLogo company={co} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{co.name}</span>
                  <span className="block truncate text-sm text-ink-muted">
                    {co.owner?.name} · {co.owner?.email} · {co.industry || "No industry"} · joined {fmtDate(co.createdAt, "date")}
                  </span>
                </span>
                {co.featured && <Badge tone="warn">Featured</Badge>}
                {co.suspended && <Badge tone="bad">Suspended</Badge>}
                <VerifyStatus status={co.verificationStatus} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No companies here" />
      )}
      <Pagination page={page} pages={Math.ceil(total / 25)} basePath="/admin/companies" params={sp} />
    </>
  );
}
