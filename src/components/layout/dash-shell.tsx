"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Bell, BellRing, Bookmark, Briefcase, Building2, CalendarClock, FileText, Flag, GraduationCap, Inbox, LayoutDashboard,
  Search, Send, Settings, SlidersHorizontal, Tags, UserRound, Users, type LucideIcon,
} from "lucide-react";

const ICONS = {
  Bell, BellRing, Bookmark, Briefcase, Building2, CalendarClock, FileText, Flag, GraduationCap, Inbox, LayoutDashboard,
  Search, Send, Settings, SlidersHorizontal, Tags, UserRound, Users,
} satisfies Record<string, LucideIcon>;
import { cn } from "@/lib/utils";
import { Stairs } from "@/components/site/stairs";

export type DashNavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number; exact?: boolean };

export function DashShell({ nav, title, children }: { nav: DashNavItem[]; title: string; children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (i: DashNavItem) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(i.href + "/"));
  return (
    <div className="min-h-[70vh] bg-paper-sunk">
    <div className="mx-auto max-w-[1240px] px-5">
      {/* Mobile: horizontal scrolling tabs */}
      <nav className="-mx-5 flex gap-1 overflow-x-auto border-b border-line bg-paper px-5 py-2.5 lg:hidden" aria-label={title}>
        {nav.map((i) => (
          <Link key={i.href} href={i.href} aria-current={isActive(i) ? "page" : undefined} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium", isActive(i) ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk")}>
            {i.label}
            {!!i.badge && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{i.badge}</span>}
          </Link>
        ))}
      </nav>
      <div className="flex gap-8 py-6 lg:py-9">
        <aside className="sticky top-24 hidden h-fit w-60 shrink-0 rounded-panel border border-line bg-paper-raised p-3 lg:block">
          <p className="mb-2 px-3 pt-1.5 text-sm font-bold text-ink-muted">{title}</p>
          <nav className="space-y-0.5" aria-label={title}>
            {nav.map((i) => {
              const Icon = ICONS[i.icon];
              const active = isActive(i);
              return (
                <Link
                  key={i.href}
                  href={i.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-3 rounded-field px-3 py-2.5 text-[15px] font-semibold transition-colors", active ? "bg-sky-soft text-sky" : "text-ink-soft hover:bg-paper-sunk hover:text-ink")}
                >
                  <Icon size={18} className={active ? "text-sky" : ""} />
                  <span className="flex-1">{i.label}</span>
                  {!!i.badge && <span className={cn("rounded-full bg-accent px-1.5 text-[11px] font-bold text-white")}>{i.badge}</span>}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
    </div>
  );
}

/** Blue header panel at the top of each dashboard page. Links in the description are shown in white. */
export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="relative mb-7 overflow-hidden rounded-[20px] bg-sky px-6 py-7 text-white sm:px-8">
      <Stairs />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[34px]">{title}</h1>
        {description && <div className="mt-1.5 max-w-2xl text-[#E3E9FF] [&_a]:font-semibold [&_a]:text-white [&_a]:underline">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
