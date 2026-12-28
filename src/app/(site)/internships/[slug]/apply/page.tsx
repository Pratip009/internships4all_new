import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Internship, Application, StudentProfile } from "@/lib/models";
import { siteToday } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { profileCompletion } from "@/lib/profile";
import { CompanyLogo } from "@/components/ui/avatar";
import { ApplyForm } from "@/components/apply-form";
import { Card, PageHead, WRAP } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";
import { serialize } from "@/lib/utils";
import { aiEnabled } from "@/lib/ai";

export const metadata: Metadata = { title: "Apply", robots: { index: false } };

export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  await connectDB();
  const i = await Internship.findOne({ slug }).populate<{ company: { name: string; logo?: { url?: string }; suspended?: boolean } }>("company", "name logo suspended").lean();
  if (!i) notFound();

  if (user.role !== "student") {
    return (
      <main id="main">
        <PageHead narrow title="Applications are for applicant accounts" />
        <div className={`${WRAP} max-w-[840px] pb-24 pt-10`}>
        <p className="mt-2 text-ink-muted">You're signed in as {user.role === "employer" ? "an employer" : "an admin"}. Sign in with an applicant account to apply.</p>
        <ButtonLink href={`/internships/${slug}`} variant="outline" className="mt-6">
          Back to listing
        </ButtonLink>
        </div>
      </main>
    );
  }
  const existing = await Application.findOne({ internship: i._id, student: user.id }).select("_id").lean();
  if (existing) redirect(`/student/applications/${existing._id}`);

  if (i.status !== "published" || i.deadline < siteToday() || i.company?.suspended) {
    return (
      <main id="main">
        <PageHead narrow title="This role has stopped taking applications" />
        <div className={`${WRAP} max-w-[840px] pb-24 pt-10`}>
        <p className="mt-2 text-ink-muted">Save similar roles so you don't miss the next one.</p>
        <ButtonLink href="/internships" className="mt-6">
          Browse open internships
        </ButtonLink>
        </div>
      </main>
    );
  }

  const profile = await StudentProfile.findOne({ user: user.id }).lean();
  const { percent, missing } = profileCompletion(profile, Boolean(user.image));

  return (
    <main id="main">
      <PageHead
        crumb="Apply"
        trail={[{ label: "Find internships", href: "/internships" }, { label: i.title, href: `/internships/${slug}` }]}
        media={<CompanyLogo company={i.company} size={72} />}
        title={i.title}
        text={`Applying to ${i.company?.name ?? "this company"}`}
      />
      <div className="bg-paper-sunk">
      <div className={`${WRAP} grid items-start gap-6 pb-20 pt-9 min-[960px]:grid-cols-[1fr_340px] min-[960px]:gap-8`}>
      <div>
      {percent < 70 && (
        <div className="mb-5 rounded-panel border border-marigold bg-marigold-soft p-4">
          <p className="font-semibold">Your profile is {percent}% complete</p>
          <p className="mt-1 text-sm text-ink-soft">
            Employers see your full profile with this application. Next up: {missing.slice(0, 2).map((m) => m.label.toLowerCase()).join(", ")}.{" "}
            <Link href="/student/profile" className="font-semibold text-ink underline underline-offset-4">
              Finish profile
            </Link>
          </p>
        </div>
      )}

      <div className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7">
        <ApplyForm
          internshipId={String(i._id)}
          studentId={user.id}
          aiEnabled={aiEnabled()}
          profileResume={profile?.resume?.url ? { name: profile.resume.name || "Resume.pdf" } : null}
          questions={serialize(i.questions.map((q) => ({ _id: String(q._id), prompt: q.prompt, required: q.required, kind: q.kind as "short" | "long" | "yesno" })))}
        />
      </div>
      </div>
      <aside className="grid gap-4 min-[960px]:sticky min-[960px]:top-24">
        <Card>
          <h2 className="mb-2 text-[17px] font-bold">What happens next</h2>
          <ol className="grid list-decimal gap-2 pl-5 text-[15px] text-ink-muted">
            <li>The company gets your application right away.</li>
            <li>You see when they open it, shortlist you or invite you to interview.</li>
            <li>We email you when your status changes.</li>
          </ol>
        </Card>
        <Card>
          <h2 className="mb-1 text-[17px] font-bold">Never pay to apply</h2>
          <p className="text-[15px] text-ink-muted">If a company asks you for money, report the listing.</p>
        </Card>
      </aside>
      </div>
      </div>
    </main>
  );
}
