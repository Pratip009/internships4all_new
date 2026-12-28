import "server-only";
import { Resend } from "resend";
import { renderEmail, type EmailBlock } from "./layout";
import { appName, appUrl } from "@/lib/utils";

let client: Resend | null = null;
function resend() {
  if (!process.env.RESEND_API_KEY) return null;
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

export async function sendEmail(to: string, subject: string, content: { preview: string; heading: string; blocks: EmailBlock[] }, replyTo?: string) {
  const r = resend();
  const { html, text } = renderEmail(content);
  if (!r) {
    console.warn(`[email] RESEND_API_KEY missing — would send "${subject}" to ${to}`);
    console.info(text);
    return { ok: false as const };
  }
  const { error } = await r.emails.send({
    from: process.env.EMAIL_FROM ?? `${appName()} <onboarding@resend.dev>`,
    to,
    subject,
    ...(replyTo && { replyTo }),
    html,
    text,
  });
  if (error) {
    console.error("[email] Resend error", error);
    return { ok: false as const };
  }
  return { ok: true as const };
}

export function sendVerificationEmail(to: string, name: string, token: string) {
  const link = `${appUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  return sendEmail(to, `Confirm your email for ${appName()}`, {
    preview: "One click and your account is ready.",
    heading: `Confirm your email, ${name.split(" ")[0]}`,
    blocks: [
      { kind: "p", text: "Confirm this address so we can send you application updates and interview invitations." },
      { kind: "button", label: "Confirm email", href: link },
      { kind: "small", text: "This link expires in 24 hours. If you didn’t create an account, you can ignore this email." },
    ],
  });
}

export function sendPasswordResetEmail(to: string, name: string, token: string) {
  const link = `${appUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  return sendEmail(to, `Reset your ${appName()} password`, {
    preview: "Use this link to choose a new password.",
    heading: "Reset your password",
    blocks: [
      { kind: "p", text: `Hi ${name.split(" ")[0]}, someone asked to reset the password for this account.` },
      { kind: "button", label: "Choose a new password", href: link },
      { kind: "small", text: "This link expires in 1 hour and works once. If you didn’t ask for this, your password is unchanged." },
    ],
  });
}

export function sendPasswordChangedEmail(to: string, name: string) {
  return sendEmail(to, "Your password was changed", {
    preview: "Your password was just changed.",
    heading: "Your password was changed",
    blocks: [
      { kind: "p", text: `Hi ${name.split(" ")[0]}, the password for your account was just changed.` },
      { kind: "p", text: "If this wasn’t you, reset your password right away and contact support." },
      { kind: "button", label: "Reset password", href: `${appUrl()}/forgot-password` },
    ],
  });
}

export function sendWelcomeEmail(to: string, name: string) {
  return sendEmail(to, `Welcome to ${appName()}`, {
    preview: "Here’s how to get the most out of your account.",
    heading: `Welcome, ${name.split(" ")[0]}`,
    blocks: [
      { kind: "p", text: "Students: finish your profile and upload a resume — complete profiles get shortlisted far more often." },
      { kind: "p", text: "Employers: set up your company page and post your first internship. We verify companies to keep listings trustworthy." },
      { kind: "button", label: "Open your dashboard", href: `${appUrl()}/dashboard` },
    ],
  });
}
