import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton, Divider } from "@/components/google-button";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Create your free account</h1>
      <p className="mt-2 text-ink-muted">
        Already have one?{" "}
        <Link href="/login" className="font-semibold text-sky hover:underline">
          Sign in
        </Link>{" "}
        ·{" "}
        <Link href="/es/registro" lang="es" className="font-semibold text-sky underline">
          Español
        </Link>
      </p>
      <div className="mt-8">
        <GoogleButton label="Sign up with Google" next="/onboarding" />
        <Divider />
        <RegisterForm defaultRole={role === "employer" ? "employer" : "student"} />
      </div>
    </>
  );
}
