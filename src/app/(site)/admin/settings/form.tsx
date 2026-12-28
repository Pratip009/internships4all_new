"use client";

import { useActionState } from "react";
import { saveSettingsAction } from "@/lib/actions/admin";
import { Checkbox, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useActionToast } from "@/components/ui/use-action-toast";

type V = { requireInternshipApproval: boolean; autoApproveVerifiedCompanies: boolean; allowStudentSignups: boolean; allowEmployerSignups: boolean; supportEmail: string; maintenanceMessage: string };

export function SettingsForm({ v }: { v: V }) {
  const [state, action] = useActionState(saveSettingsAction, {});
  useActionToast(state);
  return (
    <form action={action} className="max-w-2xl space-y-10">
      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Listing review</legend>
        <Checkbox name="requireInternshipApproval" defaultChecked={v.requireInternshipApproval} label="Review internships before they go live" description="New listings wait in the review queue." />
        <Checkbox name="autoApproveVerifiedCompanies" defaultChecked={v.autoApproveVerifiedCompanies} label="Skip review for verified companies" description="Listings from verified companies publish immediately, even with review turned on." />
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Sign-ups</legend>
        <Checkbox name="allowStudentSignups" defaultChecked={v.allowStudentSignups} label="Allow new student accounts" />
        <Checkbox name="allowEmployerSignups" defaultChecked={v.allowEmployerSignups} label="Allow new employer accounts" />
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-bold">Site</legend>
        <Input name="supportEmail" type="email" label="Support email" defaultValue={v.supportEmail} optional />
        <Input name="maintenanceMessage" label="Site-wide notice" defaultValue={v.maintenanceMessage} optional maxLength={300} hint="Shown in a red bar on every page while set. Leave empty to hide." />
      </fieldset>
      <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
    </form>
  );
}
