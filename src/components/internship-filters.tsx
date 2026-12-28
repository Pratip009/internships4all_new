"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { JOB_TYPES } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const FILTER_KEYS = ["type", "mode", "pay", "duration", "category", "industry", "level", "location", "minStipend"];

type Props = { categories: string[]; industries: string[]; locations: string[] };

export function InternshipFilters({ categories, industries, locations }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  const update = (mutate: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(sp.toString());
    mutate(p);
    p.delete("page");
    start(() => router.replace(`${pathname}?${p.toString()}`, { scroll: false }));
  };
  const toggleMulti = (key: string, value: string) =>
    update((p) => {
      const cur = p.getAll(key);
      p.delete(key);
      (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]).forEach((v) => p.append(key, v));
    });
  const setOne = (key: string, value: string) => update((p) => (value ? p.set(key, value) : p.delete(key)));
  const activeCount = FILTER_KEYS.reduce((n, k) => n + sp.getAll(k).length, 0);

  const body = (
    <div className={cn("space-y-7 transition-opacity", pending && "opacity-60")}>
      <Group title="Type">
        <Pills options={JOB_TYPES.map((t) => [t.value, t.label])} picked={sp.getAll("type")} onToggle={(v) => toggleMulti("type", v)} />
      </Group>
      <Group title="Work mode">
        <Pills options={[["onsite", "On-site"], ["hybrid", "Hybrid"], ["remote", "Remote"]]} picked={sp.getAll("mode")} onToggle={(v) => toggleMulti("mode", v)} />
      </Group>
      <Group title="Location">
        <select aria-label="Location" value={sp.get("location") ?? ""} onChange={(e) => setOne("location", e.target.value)} className="h-12 w-full rounded-field border border-line bg-paper-raised px-3 text-[15px]">
          <option value="">Any place</option>
          {locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </Group>
      <Group title="Pay">
        <Segmented
          value={sp.get("pay") ?? ""}
          onChange={(v) => setOne("pay", v)}
          options={[["", "Any"], ["paid", "Paid"], ["credit", "School credit"]]}
        />
        <select aria-label="Minimum pay" value={sp.get("minStipend") ?? ""} onChange={(e) => setOne("minStipend", e.target.value)} className="mt-2 h-12 w-full rounded-field border border-line bg-paper-raised px-3 text-[15px]">
          <option value="">Any amount</option>
          {[17, 20, 25, 30, 40].map((n) => (
            <option key={n} value={n}>
              At least ${n}/hour
            </option>
          ))}
        </select>
      </Group>
      <Group title="Duration">
        <Segmented
          value={sp.get("duration") ?? ""}
          onChange={(v) => setOne("duration", v)}
          options={[["", "Any"], ["2", "≤ 2 mo"], ["3", "≤ 3 mo"], ["6", "≤ 6 mo"]]}
        />
      </Group>
      <Group title="Experience">
        {[["beginner", "No experience needed"], ["intermediate", "Some experience"], ["advanced", "Experienced"]].map(([v, l]) => (
          <Check key={v} label={l!} type="radio" checked={sp.get("level") === v} onChange={() => setOne("level", sp.get("level") === v ? "" : v!)} />
        ))}
      </Group>
      <Group title="Field">
        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {categories.map((c) => (
            <Check key={c} label={c} checked={sp.getAll("category").includes(c)} onChange={() => toggleMulti("category", c)} />
          ))}
        </div>
      </Group>
      <Group title="Industry">
        <select aria-label="Industry" value={sp.get("industry") ?? ""} onChange={(e) => setOne("industry", e.target.value)} className="h-12 w-full rounded-field border border-line bg-paper-raised px-3 text-[15px]">
          <option value="">Any industry</option>
          {industries.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </Group>
      {activeCount > 0 && (
        <button type="button" onClick={() => update((p) => FILTER_KEYS.forEach((k) => p.delete(k)))} className="text-sm font-semibold text-sky hover:underline">
          Clear {activeCount} filter{activeCount > 1 ? "s" : ""}
        </button>
      )}
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" onClick={() => setOpen(true)}>
          <SlidersHorizontal size={16} /> Filters {activeCount > 0 && <span className="rounded-full bg-sky px-1.5 text-xs text-white">{activeCount}</span>}
        </Button>
        {open && (
          <div className="fixed inset-0 z-50 flex flex-col bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="font-display text-lg font-semibold">Filters</span>
              <button onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-field p-1.5 hover:bg-paper-sunk">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{body}</div>
            <div className="border-t border-line p-4">
              <Button className="w-full" onClick={() => setOpen(false)}>
                Show results
              </Button>
            </div>
          </div>
        )}
      </div>
      <aside className="hidden self-start lg:block" aria-label="Filters">
        {body}
      </aside>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-bold text-ink">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}
function Check({ label, checked, onChange, type = "checkbox" }: { label: string; checked: boolean; onChange: () => void; type?: "checkbox" | "radio" }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-ink-soft hover:text-ink">
      <input type={type} checked={checked} onChange={onChange} onClick={type === "radio" && checked ? onChange : undefined} className="h-4 w-4 accent-ink" />
      {label}
    </label>
  );
}
function Pills({ options, picked, onToggle }: { options: [string, string][]; picked: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(([v, l]) => (
        <label key={v} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 text-sm has-[:checked]:border-sky has-[:checked]:bg-sky-soft has-[:checked]:font-semibold has-[:checked]:text-sky has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky">
          <input type="checkbox" checked={picked.includes(v)} onChange={() => onToggle(v)} className="accent-sky" />
          {l}
        </label>
      ))}
    </div>
  );
}
function Segmented({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="flex rounded-field bg-paper-sunk p-1" role="radiogroup">
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn("flex-1 rounded-[7px] px-2 py-1.5 text-sm font-medium", value === v ? "bg-paper-raised text-ink shadow-sm" : "text-ink-muted hover:text-ink")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      Sort
      <select
        value={sp.get("sort") ?? ""}
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          if (e.target.value) p.set("sort", e.target.value);
          else p.delete("sort");
          p.delete("page");
          router.replace(`${pathname}?${p.toString()}`, { scroll: false });
        }}
        className="h-12 rounded-field border border-line bg-paper-raised px-2.5 text-sm font-medium text-ink"
      >
        <option value="">Newest</option>
        <option value="deadline">Closing soon</option>
        <option value="stipend">Highest pay</option>
      </select>
    </label>
  );
}
