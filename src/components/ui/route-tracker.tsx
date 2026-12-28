import { fmtDate } from "@/lib/dates";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTE_STOPS, STATUS_META, type ApplicationStatus } from "@/lib/constants";

/**
 * The application "route": a transit-line view of where an application is.
 * Closed outcomes (rejected / withdrawn) end the line at the last reached stop.
 */
export function RouteTracker({
  status,
  timeline = [],
  compact,
  animate,
}: {
  status: string;
  timeline?: { status?: string | null; at?: string | Date | null }[];
  compact?: boolean;
  animate?: boolean;
}) {
  const s = status as ApplicationStatus;
  const ended = s === "rejected" || s === "withdrawn";
  const reachedFromTimeline = timeline
    .map((t) => ROUTE_STOPS.indexOf((t.status ?? "") as ApplicationStatus))
    .reduce((m, i) => Math.max(m, i), 0);
  const current = s === "hired" ? ROUTE_STOPS.length - 1 : ended ? reachedFromTimeline : Math.max(0, ROUTE_STOPS.indexOf(s));
  const pct = (current / (ROUTE_STOPS.length - 1)) * 100;
  const dateFor = (stop: ApplicationStatus) => timeline.find((t) => t.status === stop)?.at;

  return (
    <div className={cn("relative", compact ? "pt-1" : "pt-2")} role="group" aria-label={`Application status: ${STATUS_META[s]?.label ?? status}`}>
      <div className={cn("relative mx-3", compact ? "h-6" : "h-8")}>
        <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line" />
        <div
          className={cn("absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full", ended ? "bg-ink-muted" : "bg-sky")}
          style={{ width: `${pct}%` }}
        />
        {ROUTE_STOPS.map((stop, i) => {
          const done = i < current || (i === current && (s === "hired" || s === "offered"));
          const here = i === current && !ended;
          return (
            <span
              key={stop}
              className={cn(
                "absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px]",
                compact ? "h-4 w-4" : "h-6 w-6",
                i <= current ? "border-sky bg-sky" : "border-line bg-paper-raised",
                here && !done && "border-sky bg-marigold",
                ended && i === current && "border-ink-muted bg-ink-muted",
              )}
              style={{ left: `${(i / (ROUTE_STOPS.length - 1)) * 100}%` }}
            >
              {!compact && done && <Check size={12} strokeWidth={3} className="text-white" />}
              {!compact && ended && i === current && <X size={12} strokeWidth={3} className="text-white" />}
            </span>
          );
        })}
        {animate && (
          <span
            aria-hidden
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-marigold shadow-[0_0_0_6px_rgba(255,92,57,0.22)] motion-safe:animate-travel motion-reduce:hidden"
            style={{ ["--travel-to" as string]: `${pct}%` }}
          />
        )}
      </div>
      {!compact && (
        <ol className="mt-2 grid grid-cols-5 text-center">
          {ROUTE_STOPS.map((stop, i) => {
            const d = dateFor(stop);
            return (
              <li key={stop} className={cn("px-0.5 text-[12px] leading-tight sm:text-[13px]", i <= current ? "font-semibold text-ink" : "text-ink-muted")}>
                {stop === "offered" && s === "hired" ? "Hired" : STATUS_META[stop].label}
                {d && <span className="mt-0.5 block font-normal text-ink-muted">{fmtDate(d, "short")}</span>}
              </li>
            );
          })}
        </ol>
      )}
      {ended && !compact && (
        <p className="mt-3 text-sm text-ink-muted">{s === "withdrawn" ? "You withdrew this application." : "This application was closed by the employer."}</p>
      )}
    </div>
  );
}
