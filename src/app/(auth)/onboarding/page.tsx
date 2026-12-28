import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser, dashboardPath } from "@/lib/session";
import { RoleForm } from "@/components/forms/simple-forms";

export const metadata: Metadata = { title: "Welcome" };

export default async function Onboarding() {
  const user = await requireUser();
  if (user.role) redirect(dashboardPath(user.role as never));
  return (
    <>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Welcome, {user.name.split(" ")[0]}</h1>
      <p className="mt-3 text-ink-soft">How will you use Internships4all?</p>
      <div className="mt-8">
        <RoleForm />
      </div>
    </>
  );
}
