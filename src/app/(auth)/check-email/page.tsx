import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { ResendForm } from "@/components/forms/simple-forms";

export const metadata: Metadata = { title: "Check your email" };

export default async function CheckEmail({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = "" } = await searchParams;
  return (
    <>
      <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-sky-soft text-sky">
        <MailCheck size={28} />
      </span>
      <h1 className="mt-6 text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Check your inbox</h1>
      <p className="mt-3 text-ink-soft">
        We sent a confirmation link to <strong className="text-ink">{email || "your email"}</strong>. Open it to activate your account — it expires in 24 hours.
      </p>
      <p className="mt-2 text-sm text-ink-muted">Not there after a minute? Check spam or promotions.</p>
      <div className="mt-8 border-t border-line pt-6">
        <ResendForm email={email} />
      </div>
      <p className="mt-8 text-sm text-ink-muted">
        Already confirmed?{" "}
        <Link href="/login" className="font-semibold text-sky hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
