import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Internship, Company, Testimonial, Faq } from "@/lib/models";
import { studentMatcher } from "@/lib/queries/match-context";
import { liveFilter, LIST_FIELDS } from "@/lib/queries/internships";
import { getCurrentUser } from "@/lib/session";
import { getTaxonomy } from "@/lib/taxonomy";
import { HEALTHCARE_FIELDS } from "@/lib/taxonomy-defaults";
import { MIN_ROLES_TO_SHOW_COUNT } from "@/lib/constants";
import { EMPLOYER_POINTS, PROGRAMS, WAVES, shortPlace } from "@/lib/site-content";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { ButtonLink } from "@/components/ui/button";
import { CompanyLogo, Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty";
import { Photo } from "@/components/site/photo";
import { HowItWorks } from "@/components/site/how-it-works";
import { Checks, Eyebrow, FaqList, Grant, H2, Promises, SecHead, Section, Stairs, Verified, WRAP } from "@/components/site/blocks";

export const metadata = { alternates: { canonical: "/", languages: { "en-US": "/", es: "/es" } } };

const fieldHref = (f: string) => `/internships?category=${encodeURIComponent(f)}`;
const TRACK = ["bg-sky", "bg-sky", "bg-sky", "bg-marigold", "bg-line"];

export default async function Home() {
  await connectDB();
  const user = await getCurrentUser();
  const [fresh, liveCount, featuredCompanies, testimonials, faqs, categories] = await Promise.all([
    Internship.find(liveFilter()).sort({ featured: -1, publishedAt: -1 }).limit(6).select(LIST_FIELDS).populate("company", "name slug logo verificationStatus").lean(),
    Internship.countDocuments(liveFilter()),
    Company.find({ featured: true, verificationStatus: "approved", suspended: false }).limit(8).select("name slug logo tagline industry").lean(),
    Testimonial.find({ active: true }).sort({ order: 1 }).limit(3).lean(),
    Faq.find({ active: true }).sort({ order: 1 }).limit(5).lean(),
    getTaxonomy("category"),
  ]);
  const isStudent = user?.role === "student";
  const { saved, match } = await studentMatcher(isStudent ? user!.id : null);
  const otherFields = categories.filter((c) => c !== "Healthcare" && !(HEALTHCARE_FIELDS as readonly string[]).includes(c)).slice(0, 10);
  const resumeHref = isStudent ? "/student/profile" : "/register?role=student";
  const postHref = user?.role === "employer" ? "/employer/internships/new" : "/register?role=employer";

  return (
    <main id="main">
      <section className="bg-gradient-to-b from-sky-soft to-paper pb-16 pt-10 sm:pt-14">
        <div className={`${WRAP} grid items-center gap-12 min-[900px]:grid-cols-[1.05fr_.95fr]`}>
          <div>
            <Eyebrow>Internships, externships and first jobs in New Jersey</Eyebrow>
            <h1 className="text-[36px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[52px]">Start your career close to home.</h1>
            <p className="mt-4 max-w-[620px] text-lg text-ink-muted">Internships4All connects people in Jersey City and Hudson County with local employers. Applicants join free. Employers post their first role free.</p>
            <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
              <div className="flex flex-col gap-2.5 rounded-panel border border-t-4 border-line border-t-sky bg-paper-raised p-5 shadow-lift">
                <h2 className="text-lg font-bold">I'm looking for work</h2>
                <p className="text-[15px] text-ink-muted">Post your resume once and apply to verified local roles.</p>
                <ButtonLink href={resumeHref} variant="accent" size="lg" className="mt-auto w-full">Post your resume</ButtonLink>
                <Link href="/internships" className="text-center text-sm font-semibold text-sky hover:underline">Browse internships</Link>
              </div>
              <div className="flex flex-col gap-2.5 rounded-panel border border-t-4 border-line border-t-marigold bg-paper-raised p-5 shadow-lift">
                <h2 className="text-lg font-bold">I'm hiring</h2>
                <p className="text-[15px] text-ink-muted">Reach local interns, externs and graduates. Your first post is free.</p>
                <ButtonLink href={postHref} size="lg" className="mt-auto w-full">Post an internship</ButtonLink>
                <Link href="/for-employers" className="text-center text-sm font-semibold text-sky hover:underline">How hiring works</Link>
              </div>
            </div>
          </div>
          <div className="relative max-[899px]:-order-1">
            <div className="relative aspect-[4/3.4] overflow-hidden rounded-3xl shadow-[0_30px_60px_rgba(11,18,32,.18)] max-[899px]:aspect-[16/10] max-[599px]:aspect-square">
              <Photo name="applicant-at-laptop" alt="Young professional smiling while working on a laptop at an office desk" priority />
            </div>
            <div className="absolute bottom-3 left-3 w-[min(300px,80%)] rounded-panel border border-line bg-paper-raised px-4 py-3.5 shadow-[0_18px_40px_rgba(11,18,32,.18)] min-[1240px]:-left-7 min-[900px]:bottom-7">
              <p className="text-[15px] font-bold">Medical Assistant Extern</p>
              <p className="text-[13px] text-ink-muted">Example of the tracker every applicant gets</p>
              <div aria-hidden className="mb-1.5 mt-2.5 flex gap-1">
                {TRACK.map((c, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-[3px] ${c}`} />
                ))}
              </div>
              <p className="flex justify-between text-xs text-ink-muted">
                <span>Applied</span>
                <span>Interview</span>
                <span>Offer</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <Promises />

      <Section>
        <SecHead eyebrow="How it works" title="Three simple steps on each side" />
        <HowItWorks />
      </Section>

      <Section alt>
        <SecHead
          eyebrow="Open roles"
          title="Fresh this week"
          text={liveCount >= MIN_ROLES_TO_SHOW_COUNT ? `${liveCount.toLocaleString("en-US")} roles are open right now.` : undefined}
          action={<ButtonLink href="/internships" variant="outline" size="lg">See all internships</ButtonLink>}
        />
        {fresh.length ? (
          <CardGrid>
            {fresh.map((i) => (
              <InternshipCard key={String(i._id)} item={i} saved={saved.has(String(i._id))} signedInStudent={isStudent} match={isStudent ? match(i) : undefined} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState art="empty-listings" title="New roles are on their way" body="Local employers are setting up now. Create your profile and we'll email you when a match is posted." action={<ButtonLink href={resumeHref}>Create a profile</ButtonLink>} />
        )}
      </Section>

      <Section>
        <SecHead eyebrow="Browse by field" title="Find roles in your field" />
        <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          <Link href={fieldHref("Healthcare")} className="flex min-h-16 items-center justify-between gap-3 rounded-[14px] bg-sky px-5 py-[18px] font-bold text-white hover:bg-sky-deep sm:col-span-2">
            <span>
              Healthcare
              <span className="mt-0.5 block text-[13px] font-normal text-[#E3E9FF]">Medical assistant, phlebotomy, EKG, patient care, billing and coding, front desk</span>
            </span>
            <span aria-hidden>→</span>
          </Link>
          {otherFields.map((f) => (
            <Link key={f} href={fieldHref(f)} className="flex min-h-16 items-center justify-between gap-3 rounded-[14px] border border-line bg-paper-raised px-5 py-[18px] font-bold hover:border-sky hover:text-sky">
              {f} <span aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section alt wrap="grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-14">
        <div className="relative aspect-[5/4] max-h-[560px] w-full overflow-hidden rounded-[22px] min-[900px]:aspect-[4/5]">
          <Photo name="healthcare-blood-pressure" alt="Healthcare worker in scrubs checking a patient's blood pressure in a clinic" />
        </div>
        <div>
          <Verified>A BHI Learning company</Verified>
          <H2 className="mt-3">Healthcare externships, from training to first job</H2>
          <p className="mt-3 text-ink-muted">We are the sister company of BHI Learning, the student portal of Bright Horizon Institute, a healthcare training school in Jersey City since 2009. Trainees need clinical hours and first jobs. Local clinics, labs and practices need trained staff. We bring the two together, and trainees from any school are welcome.</p>
          <ul className="my-6 grid gap-2.5 sm:grid-cols-2">
            {PROGRAMS.map((p) => (
              <li key={p.name}>
                <Link href={fieldHref(p.name)} className="block h-full rounded-field border border-line bg-paper-raised px-3.5 py-3 text-[15px] font-bold hover:border-sky">
                  {p.name}
                  <span className="block text-[13px] font-normal text-ink-muted">{p.where}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href={fieldHref("Healthcare")} size="lg">See healthcare roles</ButtonLink>
            <ButtonLink href="https://www.bhilearning.com/" target="_blank" rel="noopener" size="lg" variant="outline">Visit BHI Learning</ButtonLink>
          </div>
        </div>
      </Section>

      <Section wrap="grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-14">
        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px] min-[900px]:order-2">
          <Photo name="employer-interview-handshake" alt="Hiring manager shaking hands with a candidate after an interview" />
        </div>
        <div>
          <Eyebrow>For employers</Eyebrow>
          <H2>Hire people who live and train near you</H2>
          <Checks items={EMPLOYER_POINTS} className="my-6" />
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href={postHref} variant="accent" size="lg">Post your first role free</ButtonLink>
            <ButtonLink href="/for-employers" variant="outline" size="lg">How hiring works</ButtonLink>
          </div>
          <Grant className="mt-6" />
        </div>
      </Section>

      <section className="relative flex min-h-[520px] items-end overflow-hidden text-white">
        <Photo name="jersey-city-liberty-state-park" alt="View of the Hudson River and skyline from Liberty State Park, Jersey City" sizes="100vw" plain />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,18,32,.94),rgba(11,18,32,.82)_45%,rgba(11,18,32,.2))] max-[899px]:bg-ink/80 max-[899px]:bg-none" />
        <div className={`${WRAP} relative py-16`}>
          <div className="max-w-[600px]">
            <p className="mb-3 text-sm font-bold">Where we work</p>
            <H2>Local roles you can reach by PATH, light rail or bus</H2>
            <p className="mt-3 text-[#E3E9FF]">We start where our applicants live and train, around Journal Square, and grow outward from there.</p>
            {WAVES.map((w) => (
              <div key={w.title} className="mt-4">
                <h3 className="mb-2 text-sm font-bold">{w.title}</h3>
                <ul className="flex flex-wrap gap-2">
                  {w.places.map((p) => (
                    <li key={p}>
                      <Link href={`/internships?location=${encodeURIComponent(p)}`} className="inline-block rounded-full border border-white/30 bg-[#0B1220]/50 px-3 py-1.5 text-sm hover:bg-white/25">{shortPlace(p)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section wrap="grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-14">
        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px]">
          <Photo name="students-laptop" alt="Group of students looking at a laptop together in a lecture hall" />
        </div>
        <div>
          <Eyebrow>Schools and colleges</Eyebrow>
          <H2>For colleges and training schools</H2>
          <p className="mt-3 text-ink-muted">Your students need internships, externships and first jobs. Talk to us about local placements for them.</p>
          <Checks items={["Externship placements for healthcare programs", "Internships for college students in every field", "A free profile and application tracker for each student"]} className="my-6" />
          <ButtonLink href="/p/contact?topic=school" size="lg">Partner with us</ButtonLink>
        </div>
      </Section>

      {featuredCompanies.length > 0 && (
        <Section alt>
          <SecHead title="Companies hiring interns" action={<ButtonLink href="/companies" variant="outline" size="lg">All companies</ButtonLink>} />
          <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {featuredCompanies.map((c) => (
              <Link key={String(c._id)} href={`/companies/${c.slug}`} className="flex items-center gap-3 rounded-panel border border-line bg-paper-raised p-4 hover:border-sky">
                <CompanyLogo company={c} size={46} />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{c.name}</span>
                  <span className="block truncate text-sm text-ink-muted">{c.tagline || c.industry}</span>
                </span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {testimonials.length > 0 && (
        <Section>
          <SecHead title="People who started here" />
          <div className="grid gap-[18px] md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={String(t._id)} className="rounded-panel border border-line bg-paper-raised p-[22px]">
                <blockquote className="text-[17px]">“{t.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <Avatar src={t.photo?.url} name={t.name} size={40} />
                  <span>
                    <span className="block font-bold">{t.name}</span>
                    <span className="block text-sm text-ink-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {faqs.length > 0 && (
        <Section alt wrap="max-w-[900px]">
          <SecHead eyebrow="FAQ" title="Questions, answered" action={<Link href="/faq" className="font-bold text-sky hover:underline">All questions →</Link>} />
          <FaqList items={faqs} />
        </Section>
      )}

      <section className="relative overflow-hidden bg-sky text-white">
        <Stairs />
        <div className={`${WRAP} relative flex flex-wrap items-center justify-between gap-6 py-16`}>
          <div>
            <H2>Ready to get started?</H2>
            <p className="mt-2 text-[#E3E9FF]">It's free for applicants, and your first job post is free too.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href={resumeHref} variant="accent" size="lg">Post your resume</ButtonLink>
            <ButtonLink href={postHref} variant="white" size="lg">Post a job</ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
