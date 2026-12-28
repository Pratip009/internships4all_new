import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({ page, pages, basePath, params }: { page: number; pages: number; basePath: string; params: Record<string, string | string[] | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (k === "page" || v == null) continue;
      (Array.isArray(v) ? v : [v]).forEach((x) => sp.append(k, x));
    }
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  const item = "inline-flex h-9 min-w-9 items-center justify-center rounded-field px-2 text-sm font-medium";
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1 pt-6">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(item, "hover:bg-paper-sunk")} aria-label="Previous page">
          <ChevronLeft size={18} />
        </Link>
      ) : (
        <span className={cn(item, "text-ink-muted/40")}>
          <ChevronLeft size={18} />
        </span>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && nums[i - 1]! < n - 1 && <span className="px-1 text-ink-muted">…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={cn(item, n === page ? "bg-sky text-white" : "hover:bg-paper-sunk")}>
            {n}
          </Link>
        </span>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} className={cn(item, "hover:bg-paper-sunk")} aria-label="Next page">
          <ChevronRight size={18} />
        </Link>
      ) : (
        <span className={cn(item, "text-ink-muted/40")}>
          <ChevronRight size={18} />
        </span>
      )}
    </nav>
  );
}
