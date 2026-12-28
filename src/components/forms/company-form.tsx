"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { saveCompanyAction } from "@/lib/actions/employer";
import { Input, Textarea, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { FileUpload } from "@/components/ui/file-upload";
import { CompanyLogo } from "@/components/ui/avatar";
import { useActionToast } from "@/components/ui/use-action-toast";
import { COMPANY_SIZES } from "@/lib/constants";

type C = {
  name?: string; tagline?: string; description?: string; website?: string; industry?: string; size?: string; foundedYear?: number | null; location?: string;
  contactEmail?: string; contactPhone?: string; socials?: { linkedin?: string; twitter?: string; instagram?: string }; logo?: { url?: string };
};

export function CompanyForm({ company, industries, defaultEmail }: { company: C | null; industries: string[]; defaultEmail: string }) {
  const [state, action] = useActionState(saveCompanyAction, {});
  useActionToast(state);
  const [logo, setLogo] = useState(company?.logo?.url ?? "");
  const router = useRouter();
  const fe = state.fieldErrors ?? {};
  const c = company ?? {};
  return (
    <div className="max-w-3xl space-y-5">
      <section className="flex items-center gap-5 rounded-panel border border-line bg-paper-raised p-5 sm:p-7">
        <CompanyLogo company={{ name: c.name, logo: { url: logo } }} size={88} />
        <div className="space-y-2">
          {company ? (
            <FileUpload kind="logo" accept="image/png,image/jpeg,image/webp" maxMb={3} label={logo ? "Change logo" : "Upload logo"} onUploaded={(f) => { setLogo(f.url); router.refresh(); }} />
          ) : (
            <p className="text-sm font-medium">Save your details first, then add a logo.</p>
          )}
          <p className="text-sm text-ink-muted">Square image, at least 256×256. PNG, JPG or WebP.</p>
        </div>
      </section>

      <form action={action} className="space-y-8 rounded-panel border border-line bg-paper-raised p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input name="name" label="Company name" required defaultValue={c.name} error={fe.name} maxLength={120} />
          <Input name="tagline" label="Tagline" optional defaultValue={c.tagline} maxLength={140} placeholder="Payments for small businesses" />
          <Textarea name="description" label="About the company" required rows={6} defaultValue={c.description} error={fe.description} maxLength={4000} wrapperClassName="sm:col-span-2" hint="What you do, who you serve and what interns will learn. At least 80 characters." />
          <Select name="industry" label="Industry" required defaultValue={c.industry ?? ""} error={fe.industry}>
            <option value="" disabled>
              Choose an industry
            </option>
            {industries.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </Select>
          <Select name="size" label="Company size" required defaultValue={c.size ?? ""} error={fe.size}>
            <option value="" disabled>
              Number of employees
            </option>
            {COMPANY_SIZES.map((s) => (
              <option key={s} value={s}>
                {s} employees
              </option>
            ))}
          </Select>
          <Input name="location" label="Office location" required defaultValue={c.location} error={fe.location} placeholder="Journal Square, Jersey City" />
          <Input name="foundedYear" label="Founded" type="number" optional defaultValue={c.foundedYear ?? ""} min={1800} max={2100} error={fe.foundedYear} />
        </div>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-lg font-bold">Contact</legend>
          <Input name="contactEmail" type="email" label="Contact email" required defaultValue={c.contactEmail ?? defaultEmail} error={fe.contactEmail} hint="Used for verification. Not shown publicly." />
          <Input name="contactPhone" type="tel" label="Contact phone" optional defaultValue={c.contactPhone} error={fe.contactPhone} />
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-lg font-bold">Web and social</legend>
          <Input name="website" type="url" label="Website" optional defaultValue={c.website} placeholder="https://" error={fe.website} />
          <Input name="linkedin" type="url" label="LinkedIn" optional defaultValue={c.socials?.linkedin} placeholder="https://linkedin.com/company/…" error={fe.linkedin} />
          <Input name="twitter" type="url" label="X / Twitter" optional defaultValue={c.socials?.twitter} placeholder="https://x.com/…" error={fe.twitter} />
          <Input name="instagram" type="url" label="Instagram" optional defaultValue={c.socials?.instagram} placeholder="https://instagram.com/…" error={fe.instagram} />
        </fieldset>

        <FormMessage state={state} />
        <SubmitButton size="lg" pendingText="Saving…">
          {company ? "Save changes" : "Save and request verification"}
        </SubmitButton>
      </form>
    </div>
  );
}
