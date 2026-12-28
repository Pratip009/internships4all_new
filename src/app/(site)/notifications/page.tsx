import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate, relativeDay } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { Notification } from "@/lib/models";
import { PageHead, WRAP } from "@/components/site/blocks";
import { EmptyState } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { NotificationActions, MarkAllRead } from "./actions";
import { cn, toInt } from "@/lib/utils";
import { Bell } from "lucide-react";

export const metadata: Metadata = { title: "Notifications" };

export default async function Notifications({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const page = toInt(sp.page, 1);
  const filter = { user: user.id, ...(sp.filter === "unread" && { read: false }) };
  const [items, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 30).limit(30).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: user.id, read: false }),
  ]);
  const groups = new Map<string, typeof items>();
  for (const n of items) {
    const k = relativeDay(n.createdAt) ?? fmtDate(n.createdAt, "long");
    groups.set(k, [...(groups.get(k) ?? []), n]);
  }
  return (
    <main id="main">
      <PageHead narrow title="Notifications" text={unread ? `${unread} unread` : "You're all caught up."} />
      <div className="bg-paper-sunk">
      <div className={`${WRAP} max-w-[840px] pb-20 pt-8`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
      <nav className="mb-6 flex gap-1">
        {[["", "All"], ["unread", "Unread"]].map(([k, l]) => (
          <Link key={k} href={k ? `?filter=${k}` : "?"} className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium", (sp.filter ?? "") === k ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk")}>
            {l}
          </Link>
        ))}
      </nav>
      {unread > 0 && <MarkAllRead />}
      </div>
      {items.length ? (
        <div className="space-y-8">
          {[...groups.entries()].map(([day, list]) => (
            <section key={day}>
              <h2 className="mb-2 text-sm font-semibold text-ink-muted">{day}</h2>
              <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
                {list.map((n) => (
                  <li key={String(n._id)} className={cn("flex items-start gap-3 px-4 py-3.5", !n.read && "bg-sky-soft/60")}>
                    <span className={cn("mt-2 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-marigold")} />
                    <div className="min-w-0 flex-1">
                      {n.link ? (
                        <Link href={n.link} className="font-medium hover:underline">
                          {n.title}
                        </Link>
                      ) : (
                        <p className="font-medium">{n.title}</p>
                      )}
                      {n.body && <p className="mt-0.5 text-sm text-ink-muted">{n.body}</p>}
                      <p className="mt-1 text-xs text-ink-muted">{fmtDate(n.createdAt, "time")}</p>
                    </div>
                    <NotificationActions id={String(n._id)} read={n.read} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Bell size={28} />} title={sp.filter === "unread" ? "No unread notifications" : "No notifications yet"} body="Application updates, messages and new matches will show up here." />
      )}
      <Pagination page={page} pages={Math.ceil(total / 30)} basePath="/notifications" params={sp} />
      </div>
      </div>
    </main>
  );
}
