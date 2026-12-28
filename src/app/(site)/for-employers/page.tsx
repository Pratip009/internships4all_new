import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/site/photo";
import { Card, Eyebrow, Grant, H2, PageHead, Section } from "@/components/site/blocks";
import { WHY_HIRE } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Hire interns",
  description: "Post internships and externships, reach local applicants and manage your hiring in one place.",
  alternates: { canonical: "/for-employers", languages: { "en-US": "/for-employers", es: "/es/empleadores" } },
};

const STEPS = [
  { title: "Create your company page", body: "Add your details and logo. Our team verifies every company, usually within one business day." },
  { title: "Post an internship", body: "Describe the role, set the hourly pay and add screening questions. Matching applicants are alerted right away." },
  { title: "Review and shortlist", body: "See complete profiles, tailored resumes and answers side by side. Rate candidates, add notes and filter by skills." },
  { title: "Interview and hire", body: "Send interview invitations with date, time and place or link. Candidates are notified at every step." },
];
const EXAMPLES = [
  { name: "Maria G.", detail: "Medical assistant program · Journal Square", stage: "Shortlisted" },
  { name: "Jordan T.", detail: "Computer science student · Hoboken", stage: "Interview" },
  { name: "Aisha K.", detail: "Billing and coding graduate · Bayonne", stage: "Viewed" },
];

export default function ForEmployers() {
  return (
    <main id="main">
      <PageHead crumb="For employers" title="Hire interns and externs who live near you" text="Post a role, reach matched local applicants and run your whole pipeline in one place. Your first role is free." />
      <Section wrap="grid gap-10 min-[900px]:grid-cols-2 min-[900px]:gap-14">
        <div>
          <Eyebrow>How hiring works</Eyebrow>
          <H2>From posting to hire in four steps</H2>
          <ol className="mt-5 grid gap-[18px]">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-panel border border-line bg-paper-raised p-[22px]">
                <span aria-hidden className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-sky-soft font-extrabold text-sky">{i + 1}</span>
                <div>
                  <h3 className="mb-1 text-[19px] font-bold">{s.title}</h3>
                  <p className="text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <ButtonLink href="/register?role=employer" variant="accent" size="lg">Post an internship</ButtonLink>
            <ButtonLink href="/login" variant="outline" size="lg">Employer sign in</ButtonLink>
          </div>
        </div>
        <div>
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px]">
            <Photo name="employer-interview-handshake" alt="Hiring manager shaking hands with a candidate after an interview" />
          </div>
          <Card className="mt-[18px]">
            <h3 className="mb-3 text-[19px] font-bold">Your pipeline, per candidate</h3>
            <ul className="grid gap-2.5">
              {EXAMPLES.map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2.5 rounded-field border border-line px-3.5 py-3">
                  <span>
                    {c.name}
                    <span className="block text-[13px] text-ink-muted">{c.detail}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-sky-soft px-2.5 py-1 text-[13px] font-bold text-sky">{c.stage}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] text-ink-muted">Example candidates.</p>
          </Card>
        </div>
      </Section>
      <Section alt>
        <H2>Why hire here</H2>
        <div className="mt-6 grid gap-[18px] md:grid-cols-3">
          {WHY_HIRE.map((w) => (
            <Card key={w.title}>
              <h3 className="mb-1.5 text-[19px] font-bold">{w.title}</h3>
              <p className="text-ink-muted">{w.text}</p>
            </Card>
          ))}
        </div>
        <Grant className="mt-6" />
      </Section>
    </main>
  );
}
