import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { peekToken } from "@/lib/tokens";
import { VerifyForm, ResendForm } from "@/components/forms/simple-forms";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };

/** Verification needs a click: email scanners that prefetch links won't burn the token. */
export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  await connectDB();
  const valid = await peekToken(token, "verify");
  return valid ? (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Confirm your email</h1>
      <p className="mt-3 text-ink-soft">One click and your account is ready.</p>
      <div className="mt-8">
        <VerifyForm token={token} />
      </div>
    </>
  ) : (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">This link has expired</h1>
      <p className="mt-3 text-ink-soft">Confirmation links work once and last 24 hours. Enter your email to get a new one.</p>
      <div className="mt-8">
        <ResendForm email="" />
      </div>
    </>
  );
}
