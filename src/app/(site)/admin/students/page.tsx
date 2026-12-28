import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate } from "@/lib/dates";
import { User, StudentProfile, Application } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty";
import { SearchBar, Tabs } from "../search-bar";
import { escapeRegex, toInt } from "@/lib/utils";

export const metadata: Metadata = { title: "Students" };

export default async function Students({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = toInt(sp.page, 1);
  const filter: Record<string, unknown> = { role: "student" };
  if (sp.status === "blocked") filter.status = "blocked";
  if (sp.status === "unverified") filter.emailVerified = null;
  if (sp.q) {
    const rx = new RegExp(escapeRegex(sp.q.slice(0, 60)), "i");
    const byCollege = await StudentProfile.find({ $or: [{ college: rx }, { skills: rx }] }).select("user").limit(500).lean();
    filter.$or = [{ name: rx }, { email: rx }, { _id: { $in: byCollege.map((p) => p.user) } }];
  }
  const [users, total, blocked, unverified, all] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 25).limit(25).select("name email image status emailVerified createdAt lastLoginAt").lean(),
    User.countDocuments(filter),
    User.countDocuments({ role: "student", status: "blocked" }),
    User.countDocuments({ role: "student", emailVerified: null }),
    User.countDocuments({ role: "student" }),
  ]);
  const ids = users.map((u) => u._id);
  const [profiles, appCounts] = await Promise.all([
    StudentProfile.find({ user: { $in: ids } }).select("user college completion").lean(),
    Application.aggregate<{ _id: unknown; n: number }>([{ $match: { student: { $in: ids } } }, { $group: { _id: "$student", n: { $sum: 1 } } }]),
  ]);
  const prof = new Map(profiles.map((p) => [String(p.user), p]));
  const appsBy = new Map(appCounts.map((a) => [String(a._id), a.n]));

  return (
    <>
      <PageHeader title="Students" description={`${all.toLocaleString("en-US")} registered`} />
      <Tabs current={sp.status ?? ""} params={sp} tabs={[{ key: "", label: "All", n: all }, { key: "unverified", label: "Unverified email", n: unverified }, { key: "blocked", label: "Blocked", n: blocked }]} />
      <SearchBar placeholder="Name, email, college or skill" params={sp} />
      {users.length ? (
        <div className="overflow-x-auto rounded-panel border border-line bg-paper-raised">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <thead className="border-b border-line text-sm text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">College</th>
                <th className="px-4 py-3 text-right font-medium">Profile</th>
                <th className="px-4 py-3 text-right font-medium">Applications</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={String(u._id)} className="hover:bg-paper-sunk">
                  <td className="px-4 py-3">
                    <Link href={`/admin/students/${u._id}`} className="flex items-center gap-3">
                      <Avatar src={u.image} name={u.name} size={34} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium hover:underline">{u.name}</span>
                        <span className="block truncate text-sm text-ink-muted">{u.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-ink-soft">{prof.get(String(u._id))?.college || "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{prof.get(String(u._id))?.completion ?? 0}%</td>
                  <td className="px-4 py-3 text-right tabular-nums">{appsBy.get(String(u._id)) ?? 0}</td>
                  <td className="px-4 py-3 text-sm text-ink-muted">{fmtDate(u.createdAt, "date")}</td>
                  <td className="px-4 py-3">
                    {u.status === "blocked" ? <Badge tone="bad">Blocked</Badge> : !u.emailVerified ? <Badge tone="warn">Unverified</Badge> : <Badge tone="good">Active</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No students found" />
      )}
      <Pagination page={page} pages={Math.ceil(total / 25)} basePath="/admin/students" params={sp} />
    </>
  );
}
