"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { cn } from "@/lib/utils";

type Item = { _id: string; title: string; body?: string; link?: string; read: boolean; createdAt: string };

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ unread: number; items: Item[] }>({ unread: 0, items: [] });
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/notifications", { cache: "no-store" });
      if (r.ok) setData(await r.json());
    } catch {
      /* offline */
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 45_000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) load();
        }}
        className="relative rounded-field p-2 text-ink hover:bg-paper-sunk"
        aria-label={data.unread ? `Notifications, ${data.unread} unread` : "Notifications"}
        aria-expanded={open}
      >
        <Bell size={20} />
        {data.unread > 0 && (
          <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-marigold px-1 text-[11px] font-bold text-ink ring-2 ring-paper">
            {data.unread > 9 ? "9+" : data.unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] animate-pop overflow-hidden rounded-panel border border-line bg-paper-raised shadow-lift">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="font-display font-semibold">Notifications</span>
            <Link href="/notifications" onClick={() => setOpen(false)} className="text-sm font-medium text-sky hover:underline">
              See all
            </Link>
          </div>
          {data.items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-muted">You're all caught up.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {data.items.map((n) => (
                <li key={n._id}>
                  <Link href={n.link || "/notifications"} onClick={() => setOpen(false)} className={cn("flex gap-3 px-4 py-3 hover:bg-paper-sunk", !n.read && "bg-marigold-soft/40")}>
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-marigold")} />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-snug text-ink">{n.title}</span>
                      {n.body && <span className="mt-0.5 line-clamp-2 block text-[13px] text-ink-muted">{n.body}</span>}
                      <span className="mt-1 block text-xs text-ink-muted">{formatDistanceToNowStrict(new Date(n.createdAt), { addSuffix: true })}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
