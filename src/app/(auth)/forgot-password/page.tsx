import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/forms/simple-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPassword() {
  return (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Reset your password</h1>
      <p className="mt-3 text-ink-soft">Enter the email you signed up with and we'll send a reset link. Signed up with Google? This also lets you add a password.</p>
      <div className="mt-8">
        <ForgotForm />
      </div>
      <p className="mt-8 text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-sky hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
