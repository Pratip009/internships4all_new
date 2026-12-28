import Link from "next/link";
import { cn } from "@/lib/utils";

export function StatRow({ items }: { items: { label: string; value: number | string; href?: string; highlight?: boolean }[] }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-panel border border-line bg-paper-raised sm:grid-cols-3 lg:grid-cols-6 [&>*]:border-line">
      {items.map((s, i) => {
        const inner = (
          <>
            <p className="text-sm text-ink-muted">{s.label}</p>
            <p className={cn("mt-1 font-display text-[28px] font-bold leading-none tracking-tight", s.highlight && "text-ink")}>
              {s.highlight ? <span className="mark">{s.value}</span> : s.value}
            </p>
          </>
        );
        const cls = cn("block border-b border-r px-5 py-4", i % 2 === 1 && "max-sm:border-r-0");
        return s.href ? (
          <Link key={s.label} href={s.href} className={cn(cls, "hover:bg-paper-sunk")}>
            {inner}
          </Link>
        ) : (
          <div key={s.label} className={cls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

export function Section({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("mt-12", className)}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-display text-xl font-semibold tracking-[-0.01em]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
