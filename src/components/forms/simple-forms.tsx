"use client";

import { useActionState, useState } from "react";
import { GraduationCap, Building2 } from "lucide-react";
import { resendVerificationAction, verifyEmailAction, forgotPasswordAction, resetPasswordAction, chooseRoleAction } from "@/lib/actions/auth";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { cn } from "@/lib/utils";

export function ResendForm({ email }: { email: string }) {
  const [state, action] = useActionState(resendVerificationAction, {});
  return (
    <form action={action} className="space-y-3">
      <Input name="email" type="email" defaultValue={email} label="Email" required />
      <FormMessage state={state} />
      <SubmitButton variant="outline" pendingText="Sending…">
        Send a new link
      </SubmitButton>
    </form>
  );
}

export function VerifyForm({ token }: { token: string }) {
  const [state, action] = useActionState(verifyEmailAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <SubmitButton size="lg" className="w-full" pendingText="Confirming…">
        Confirm my email
      </SubmitButton>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(forgotPasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <Input name="email" type="email" label="Email" autoComplete="email" required error={state.fieldErrors?.email} />
      <FormMessage state={state} />
      <SubmitButton size="lg" className="w-full" pendingText="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Input name="password" type="password" label="New password" autoComplete="new-password" required minLength={8} error={fe.password} hint="At least 8 characters, with a letter and a number." />
      <Input name="confirm" type="password" label="Confirm new password" autoComplete="new-password" required error={fe.confirm} />
      <FormMessage state={state} />
      <SubmitButton size="lg" className="w-full" pendingText="Saving…">
        Save new password
      </SubmitButton>
    </form>
  );
}

export function RoleForm() {
  const [state, action] = useActionState(chooseRoleAction, {});
  const [role, setRole] = useState<"student" | "employer" | "">("");
  const options = [
    { v: "student" as const, title: "I'm looking for an internship", body: "Build a profile, apply in minutes and track every application.", icon: GraduationCap },
    { v: "employer" as const, title: "I'm hiring interns", body: "Set up a company page, post roles and manage candidates.", icon: Building2 },
  ];
  return (
    <form action={action} className="space-y-4">
      {options.map((o) => (
        <label key={o.v} className={cn("flex cursor-pointer gap-4 rounded-panel border p-5 transition-colors", role === o.v ? "border-sky ring-1 ring-sky" : "border-line hover:border-sky")}>
          <input type="radio" name="role" value={o.v} checked={role === o.v} onChange={() => setRole(o.v)} className="sr-only" />
          <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]", role === o.v ? "bg-sky text-white" : "bg-paper-sunk text-ink-muted")}>
            <o.icon size={22} />
          </span>
          <span>
            <span className="block text-lg font-bold">{o.title}</span>
            <span className="mt-0.5 block text-sm text-ink-muted">{o.body}</span>
          </span>
        </label>
      ))}
      <FormMessage state={state} />
      <SubmitButton size="lg" className="w-full" disabled={!role} pendingText="Setting up…">
        Continue
      </SubmitButton>
      <p className="text-center text-sm text-ink-muted">You can't switch account types later, so pick the one that fits.</p>
    </form>
  );
}
