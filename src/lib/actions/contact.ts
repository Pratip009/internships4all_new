"use server";

import { z } from "zod";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { ActionError } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { CONTACT_TOPICS } from "@/lib/site-content";
import { emailField, invalid, reqStr, type ActionState } from "@/lib/validation";
import { safe } from "./_safe";

const schema = z.object({
  name: reqStr("Name", 120),
  email: emailField,
  topic: z.enum(CONTACT_TOPICS).catch("Something else"),
  message: z.string().trim().min(10, "Tell us a little more.").max(4000, "Keep it under 4000 characters."),
});

/** Emails the message to the support address set in Admin → Settings. */
export async function sendContactAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const thanks = { ok: true, message: "Thanks, your message is on its way. We reply within two business days." };
  if (fd.get("website")) return thanks;
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  return safe(async () => {
    await connectDB();
    if (!(await rateLimit(`contact:${await clientIp()}`, 5, 3600))) throw new ActionError("Too many messages. Try again in an hour.");
    const { supportEmail } = await getSettings();
    if (!supportEmail) throw new ActionError("Messages can't be sent right now. Try again later.");
    const sent = await sendEmail(
      supportEmail,
      `Contact form: ${d.topic}`,
      { preview: d.message.slice(0, 100), heading: d.topic, blocks: [{ kind: "facts", rows: [["Name", d.name], ["Email", d.email]] }, { kind: "p", text: d.message }] },
      d.email,
    );
    if (!sent.ok) throw new ActionError("Your message wasn't sent. Try again in a few minutes.");
    return thanks;
  });
}
