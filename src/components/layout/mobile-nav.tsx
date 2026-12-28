"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav({ links, signedIn }: { links: { href: string; label: string }[]; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} className="rounded-field p-2 hover:bg-paper-sunk">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[72px] z-40 h-[calc(100dvh-72px)] animate-pop overflow-y-auto bg-paper px-5 py-6">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={cn("rounded-field px-3 py-3 text-[19px] font-bold tracking-[-0.01em]", pathname.startsWith(l.href) ? "bg-paper-sunk" : "")}>
                {l.label}
              </Link>
            ))}
            {!signedIn && (
              <div className="mt-6 grid gap-2">
                <Link href="/register?role=student" className="rounded-field bg-accent px-4 py-3 text-center font-bold text-white">
                  Post your resume
                </Link>
                <Link href="/register?role=employer" className="rounded-field bg-sky px-4 py-3 text-center font-bold text-white">
                  Post a job
                </Link>
                <Link href="/login" className="rounded-field border border-line px-4 py-3 text-center font-semibold">
                  Sign in
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
