"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { addTaxonomyAction, toggleTaxonomyAction, deleteTaxonomyAction, seedTaxonomyAction } from "@/lib/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { useActionToast } from "@/components/ui/use-action-toast";
import { controlClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export function AddTermForm({ kind }: { kind: string }) {
  const [state, action] = useActionState(addTaxonomyAction, {});
  useActionToast(state);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="flex gap-2">
      <input type="hidden" name="kind" value={kind} />
      <input name="name" required maxLength={80} placeholder="Add new" aria-label={`Add ${kind}`} className={cn(controlClass, "h-9 text-sm")} />
      <SubmitButton size="sm" variant="dark" pendingText="">
        Add
      </SubmitButton>
    </form>
  );
}

export function TermRow({ id, name, active }: { id: string; name: string; active: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <li className={cn("flex items-center justify-between gap-2 py-2 text-[15px]", !active && "text-ink-muted line-through")}>
      {name}
      <span className="flex">
        <button type="button" disabled={pending} aria-label={active ? "Hide" : "Show"} title={active ? "Hide from users" : "Show to users"} onClick={() => start(async () => { await toggleTaxonomyAction(id); router.refresh(); })} className="rounded-field p-1.5 hover:bg-paper-sunk">
          {active ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
        <button type="button" disabled={pending} aria-label="Delete" onClick={() => start(async () => { await deleteTaxonomyAction(id); router.refresh(); })} className="rounded-field p-1.5 hover:bg-rose-soft hover:text-rose">
          <Trash2 size={15} />
        </button>
      </span>
    </li>
  );
}

export function ImportDefaults() {
  return (
    <ConfirmAction action={() => seedTaxonomyAction()} variant="white" size="md">
      Import defaults to edit
    </ConfirmAction>
  );
}
