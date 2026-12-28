/** Tiny server-rendered bar chart for daily counts. */
export function DailyBars({ data, label }: { data: { day: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const total = data.reduce((s, d) => s + d.n, 0);
  return (
    <figure className="rounded-panel border border-line bg-paper-raised p-5">
      <figcaption className="flex items-baseline justify-between">
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-ink-muted">
          <span className="font-display text-xl font-bold text-ink">{total}</span> in {data.length} days
        </span>
      </figcaption>
      <div className="mt-4 flex h-32 items-end gap-1" role="img" aria-label={`${label}: ${data.map((d) => `${d.day} ${d.n}`).join(", ")}`}>
        {data.map((d, i) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            <div className={i === data.length - 1 ? "w-full rounded-t-[4px] bg-marigold" : "w-full rounded-t-[4px] bg-sky/80 group-hover:bg-sky"} style={{ height: `${Math.max(2, (d.n / max) * 100)}%` }} />
            <span className="pointer-events-none absolute -top-6 hidden rounded bg-sky px-1.5 py-0.5 text-xs text-white group-hover:block">{d.n}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-ink-muted">
        <span>{data[0]?.day}</span>
        <span>{data[data.length - 1]?.day}</span>
      </div>
    </figure>
  );
}
