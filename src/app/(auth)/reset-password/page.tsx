import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { peekToken } from "@/lib/tokens";
import { ResetForm } from "@/components/forms/simple-forms";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  await connectDB();
  const valid = await peekToken(token, "reset");
  if (!valid)
    return (
      <>
        <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">This reset link has expired</h1>
        <p className="mt-3 text-ink-soft">Reset links last 1 hour and work once. Request a fresh one.</p>
        <ButtonLink href="/forgot-password" className="mt-8">
          Request a new link
        </ButtonLink>
      </>
    );
  return (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Choose a new password</h1>
      <p className="mt-3 text-ink-soft">You'll use it the next time you sign in.</p>
      <div className="mt-8">
        <ResetForm token={token} />
      </div>
    </>
  );
}
