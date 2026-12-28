import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton, Divider } from "@/components/google-button";
import { LoginForm } from "@/components/forms/login-form";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  blocked: "This account has been blocked. Contact support if you think this is a mistake.",
  google_unverified: "Your Google email isn't verified. Verify it with Google, or sign up with email instead.",
  OAuthAccountNotLinked: "This email is linked to another sign-in method. Sign in with your password.",
  AccessDenied: "Sign-in was cancelled or blocked.",
  Configuration: "Sign-in is temporarily unavailable. Try again in a minute.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = safeRedirectPath(sp.next);
  const notice = sp.verified ? "Email confirmed. Sign in to continue." : sp.reset ? "Password updated. Sign in with your new password." : "";
  const error = sp.error ? (ERRORS[sp.error] ?? "Sign-in failed. Try again.") : "";
  return (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Welcome back</h1>
      <p className="mt-2 text-ink-muted">
        New here?{" "}
        <Link href="/register" className="font-semibold text-sky hover:underline">
          Create an account
        </Link>
      </p>
      {notice && <p className="mt-6 rounded-field bg-moss-soft px-3.5 py-3 text-sm text-moss">{notice}</p>}
      {error && <p className="mt-6 rounded-field bg-rose-soft px-3.5 py-3 text-sm text-rose">{error}</p>}
      <div className="mt-8">
        <GoogleButton next={next} />
        <Divider />
        <LoginForm next={next} />
      </div>
    </>
  );
}
