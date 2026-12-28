import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { User } from "@/lib/models";
import { PageHead, WRAP } from "@/components/site/blocks";
import { AccountForm, PasswordForm, DeleteForm } from "./forms";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const user = await requireUser();
  const withPw = await User.findById(user.id).select("+password").lean();
  const prefs = {
    emailStatusUpdates: user.notificationPrefs?.emailStatusUpdates ?? true,
    emailNewApplications: user.notificationPrefs?.emailNewApplications ?? true,
    emailInternshipAlerts: user.notificationPrefs?.emailInternshipAlerts ?? true,
    emailDeadlineReminders: user.notificationPrefs?.emailDeadlineReminders ?? true,
  };
  const section = "rounded-panel border border-line bg-paper-raised p-5 sm:p-7";
  return (
    <main id="main">
      <PageHead narrow title="Settings" text="Your account, emails and password." />
      <div className="bg-paper-sunk">
      <div className={`${WRAP} max-w-[840px] space-y-5 pb-20 pt-8`}>
      <section className={section}>
        <AccountForm name={user.name} email={user.email} role={user.role ?? ""} prefs={prefs} />
      </section>
      <section className={section}>
        <h2 className="mb-1 text-[19px] font-bold tracking-[-0.01em]">Password</h2>
        <p className="mb-5 text-sm text-ink-muted">Signed in with: {user.providers?.length ? user.providers.map((p) => (p === "google" ? "Google" : "Email and password")).join(", ") : "Email and password"}</p>
        <PasswordForm hasPassword={Boolean(withPw?.password)} />
      </section>
      {user.role !== "admin" && (
        <section className={section}>
          <h2 className="mb-1 text-[19px] font-bold tracking-[-0.01em] text-rose">Delete account</h2>
          <p className="mb-5 max-w-lg text-sm text-ink-muted">
            {user.role === "employer"
              ? "Deletes your company, all listings and every application you've received. This can't be undone."
              : "Deletes your profile, resume and all your applications. This can't be undone."}
          </p>
          <DeleteForm email={user.email} />
        </section>
      )}
      </div>
      </div>
    </main>
  );
}
