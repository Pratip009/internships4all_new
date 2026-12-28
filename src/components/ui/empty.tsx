import type { ReactNode } from "react";

export function EmptyState({ title, body, action, icon }: { title: string; body?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-panel border border-dashed border-line bg-paper-raised/60 px-6 py-10 sm:items-center sm:text-center">
      {icon && <div className="text-ink-muted">{icon}</div>}
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {body && <p className="max-w-md text-[15px] text-ink-muted">{body}</p>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
