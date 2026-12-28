"use client";

import { useActionState } from "react";
import { updateAccountAction, changePasswordAction, deleteAccountAction } from "@/lib/actions/auth";
import { Input, Checkbox } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { useActionToast } from "@/components/ui/use-action-toast";

type Prefs = { emailStatusUpdates: boolean; emailNewApplications: boolean; emailInternshipAlerts: boolean; emailDeadlineReminders: boolean };

export function AccountForm({ name, email, role, prefs }: { name: string; email: string; role: string; prefs: Prefs }) {
  const [state, action] = useActionState(updateAccountAction, {});
  useActionToast(state);
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input name="name" label="Name" defaultValue={name} required maxLength={120} error={state.fieldErrors?._form} />
        <Input label="Email" value={email} disabled hint="Contact support to change your email." />
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-3 text-lg font-bold">Email me about</legend>
        {role === "student" && (
          <>
            <Checkbox name="emailStatusUpdates" defaultChecked={prefs.emailStatusUpdates} label="Application updates" description="Status changes, interview invitations and employer messages." />
            <Checkbox name="emailInternshipAlerts" defaultChecked={prefs.emailInternshipAlerts} label="New matching internships" description="A daily digest when new listings match your skills." />
            <Checkbox name="emailDeadlineReminders" defaultChecked={prefs.emailDeadlineReminders} label="Deadline reminders" description="Two days before a saved internship closes." />
          </>
        )}
        {role === "employer" && (
          <>
            <Checkbox name="emailNewApplications" defaultChecked={prefs.emailNewApplications} label="New applicants and messages" />
            <Checkbox name="emailStatusUpdates" defaultChecked={prefs.emailStatusUpdates} label="Verification and listing review updates" />
          </>
        )}
        {role === "admin" && <Checkbox name="emailStatusUpdates" defaultChecked={prefs.emailStatusUpdates} label="Platform updates" />}
        <p className="text-sm text-ink-muted">Security emails, like password resets, are always sent.</p>
      </fieldset>
      <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action] = useActionState(changePasswordAction, {});
  useActionToast(state, { success: true, error: false });
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="max-w-md space-y-4">
      {hasPassword ? (
        <Input name="current" type="password" label="Current password" autoComplete="current-password" required error={fe.current} />
      ) : (
        <p className="text-sm text-ink-muted">You sign in with Google. Add a password to also sign in with your email.</p>
      )}
      <Input name="password" type="password" label="New password" autoComplete="new-password" required minLength={8} error={fe.password} />
      <Input name="confirm" type="password" label="Confirm new password" autoComplete="new-password" required error={fe.confirm} />
      <FormMessage state={state.error ? state : undefined} />
      <SubmitButton variant="dark" pendingText="Saving…">
        {hasPassword ? "Change password" : "Add password"}
      </SubmitButton>
    </form>
  );
}

export function DeleteForm({ email }: { email: string }) {
  const [state, action] = useActionState(deleteAccountAction, {});
  return (
    <form action={action} className="max-w-md space-y-4">
      <Input name="confirm" label={`Type ${email} to confirm`} autoComplete="off" required />
      <FormMessage state={state} />
      <SubmitButton variant="danger" pendingText="Deleting…">
        Delete my account
      </SubmitButton>
    </form>
  );
}
