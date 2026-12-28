import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate } from "@/lib/dates";
import { Application, Company, Internship } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { StatusPill } from "@/components/ui/status";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty";
import { SearchBar, Tabs } from "../search-bar";
import { APPLICATION_STATUSES, STATUS_META } from "@/lib/constants";
import { escapeRegex, toInt } from "@/lib/utils";

export const metadata: Metadata = { title: "Applications" };

export default async function AdminApplications({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = toInt(sp.page, 1);
  const filter: Record<string, unknown> = {};
  if (sp.status && (APPLICATION_STATUSES as readonly string[]).includes(sp.status)) filter.status = sp.status;
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q.slice(0, 60)), "i");
    const [cos, ints] = await Promise.all([Company.find({ name: rx }).select("_id").limit(200).lean(), Internship.find({ title: rx }).select("_id").limit(500).lean()]);
    filter.$or = [{ "snapshot.name": rx }, { "snapshot.email": rx }, { company: { $in: cos.map((c) => c._id) } }, { internship: { $in: ints.map((i) => i._id) } }];
  }
  const counts = await Application.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const c = Object.fromEntries(counts.map((x) => [x._id, x.n])) as Record<string, number>;
  const [list, total] = await Promise.all([
    Application.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * 30)
      .limit(30)
      .select("snapshot status createdAt updatedAt internship company")
      .populate<{ internship: { title: string } }>("internship", "title")
      .populate<{ company: { name: string } }>("company", "name")
      .lean(),
    Application.countDocuments(filter),
  ]);
  return (
    <>
      <PageHeader title="Applications" description="Search by student, company or listing." />
      <Tabs current={sp.status ?? ""} params={sp} tabs={[{ key: "", label: "All", n: Object.values(c).reduce((a, b) => a + b, 0) }, ...APPLICATION_STATUSES.map((s) => ({ key: s, label: STATUS_META[s].label, n: c[s] ?? 0 }))]} />
      <SearchBar placeholder="Student name or email, company, or listing title" params={sp} />
      {list.length ? (
        <div className="overflow-x-auto rounded-panel border border-line bg-paper-raised">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <thead className="border-b border-line text-sm text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Internship</th>
                <th className="px-4 py-3 font-medium">Applied</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((a) => (
                <tr key={String(a._id)} className="hover:bg-paper-sunk">
                  <td className="px-4 py-3">
                    <Link href={`/admin/applications/${a._id}`} className="font-medium hover:underline">
                      {a.snapshot?.name}
                    </Link>
                    <span className="block text-sm text-ink-muted">{a.snapshot?.email}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block max-w-[260px] truncate">{a.internship?.title ?? "Deleted listing"}</span>
                    <span className="block text-sm text-ink-muted">{a.company?.name}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-muted">{fmtDate(a.createdAt, "date")}</td>
                  <td className="px-4 py-3 text-sm text-ink-muted">{fmtDate(a.updatedAt, "short")}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No applications found" />
      )}
      <Pagination page={page} pages={Math.ceil(total / 30)} basePath="/admin/applications" params={sp} />
    </>
  );
}
