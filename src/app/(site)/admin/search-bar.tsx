import { Search } from "lucide-react";

/** GET search form that keeps other query params. Server component. */
export function SearchBar({ placeholder, params, children }: { placeholder: string; params: Record<string, string | undefined>; children?: React.ReactNode }) {
  return (
    <form className="mb-5 flex flex-wrap gap-2" role="search">
      {Object.entries(params).map(([k, v]) => (k !== "q" && k !== "page" && v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <label className="flex h-10 min-w-[240px] flex-1 items-center gap-2 rounded-field border border-line bg-paper-raised px-3 focus-within:border-sky">
        <Search size={17} className="text-ink-muted" />
        <input name="q" defaultValue={params.q} placeholder={placeholder} aria-label={placeholder} className="w-full bg-transparent text-[15px] outline-none" />
      </label>
      {children}
      <button className="h-10 rounded-field bg-sky px-4 text-[15px] font-semibold text-white">Search</button>
    </form>
  );
}

export function Tabs({ tabs, current, params, param = "status" }: { tabs: { key: string; label: string; n?: number }[]; current: string; params: Record<string, string | undefined>; param?: string }) {
  const href = (k: string) => {
    const p = new URLSearchParams(Object.entries(params).filter(([key, v]) => v && key !== param && key !== "page") as [string, string][]);
    if (k) p.set(param, k);
    return `?${p.toString()}`;
  };
  return (
    <nav className="mb-4 flex gap-1 overflow-x-auto">
      {tabs.map((t) => (
        <a key={t.key} href={href(t.key)} aria-current={t.key === current ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${t.key === current ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk"}`}>
          {t.label} {t.n !== undefined && <span className={t.key === current ? "text-white/80" : "text-ink-muted"}>{t.n}</span>}
        </a>
      ))}
    </nav>
  );
}
