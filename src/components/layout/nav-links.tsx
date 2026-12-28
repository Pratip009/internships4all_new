"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-[10px] px-3 py-2.5 text-[15px] font-semibold text-ink hover:bg-sky-soft",
              active && "bg-sky-soft text-sky",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
