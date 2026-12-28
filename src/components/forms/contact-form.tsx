"use client";

import { useActionState, useRef } from "react";
import { sendContactAction } from "@/lib/actions/contact";
import { CONTACT_TOPICS } from "@/lib/site-content";
import { Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { useKeepOnReset } from "@/components/ui/use-keep-on-reset";

export function ContactForm({ topic }: { topic?: string }) {
  const [state, action] = useActionState(sendContactAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useKeepOnReset(ref);
  const fe = state.fieldErrors ?? {};
  if (state.ok)
    return (
      <p role="status" className="rounded-panel bg-moss-soft px-5 py-4 font-medium text-moss">
        {state.message}
      </p>
    );
  return (
    <form ref={ref} action={action} noValidate className="rounded-[20px] border border-line bg-paper-raised p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Full name" required autoComplete="name" error={fe.name} />
        <Input name="email" type="email" label="Email" required autoComplete="email" error={fe.email} />
        <Select name="topic" label="What is it about?" defaultValue={topic} wrapperClassName="sm:col-span-2">
          {CONTACT_TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
        <Textarea name="message" label="Message" required rows={6} maxLength={4000} error={fe.message} wrapperClassName="sm:col-span-2" />
      </div>
      {/* Hidden from people; bots tend to fill it in. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label="Leave empty" />
      </div>
      <div className="mt-5 space-y-3">
        <FormMessage state={state} />
        <SubmitButton size="lg" pendingText="Sending…">
          Send message
        </SubmitButton>
      </div>
    </form>
  );
}
