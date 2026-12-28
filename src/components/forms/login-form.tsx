"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, resendVerificationAction } from "@/lib/actions/auth";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, {});
  const [resend, resendAction] = useActionState(resendVerificationAction, {});
  const unverifiedEmail = state.data?.unverified ? String(state.data.email) : "";
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next ?? "/dashboard"} />
        <Input name="email" type="email" label="Email" autoComplete="email" required />
        <Input name="password" type="password" label="Password" autoComplete="current-password" required />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-medium text-sky hover:underline">
            Forgot password?
          </Link>
        </div>
        <FormMessage state={state} />
        <SubmitButton size="lg" className="w-full" pendingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>
      {unverifiedEmail && (
        <form action={resendAction} className="rounded-panel border border-line bg-paper-raised p-4">
          <input type="hidden" name="email" value={unverifiedEmail} />
          <p className="text-sm text-ink-soft">Didn't get the confirmation email? Check spam, or send a new link.</p>
          <div className="mt-3 flex items-center gap-3">
            <SubmitButton variant="outline" size="sm" pendingText="Sending…">
              Send new link
            </SubmitButton>
            {resend.message && <span className="text-sm text-moss">{resend.message}</span>}
            {resend.error && <span className="text-sm text-rose">{resend.error}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
