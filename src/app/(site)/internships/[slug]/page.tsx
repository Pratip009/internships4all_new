import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDay, siteToday } from "@/lib/dates";
import { WORK_AUTHORIZATION, jobTypeLabel } from "@/lib/constants";
import { DEFAULT_TAXONOMY } from "@/lib/taxonomy-defaults";
import { BadgeCheck, Briefcase, CalendarDays, Clock, Globe, DollarSign, GraduationCap, MapPin, TrainFront, Users } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Internship, Application, Company } from "@/lib/models";
import { getCurrentUser } from "@/lib/session";
import { recordView } from "@/lib/student-service";
import { liveFilter, LIST_FIELDS } from "@/lib/queries/internships";
import { formatStipend, appUrl } from "@/lib/utils";
import { CompanyLogo } from "@/components/ui/avatar";
import { Badge, Chip } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PlainText } from "@/components/ui/plain-text";
import { StatusPill } from "@/components/ui/status";
import { SaveButton } from "@/components/save-button";
import { ReportButton } from "@/components/report-button";
import { ShareButton } from "@/components/share-button";
import { deadlineLabel } from "@/lib/listing";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { Card, PageHead, WRAP } from "@/components/site/blocks";
import { QuickApply } from "@/components/quick-apply";
import { MatchBadge } from "@/components/match-badge";
import { studentMatcher } from "@/lib/queries/match-context";

type CompanyLite = { _id: unknown; name: string; slug: string; logo?: { url?: string }; verificationStatus: string; tagline?: string; description?: string; website?: string; industry?: string; size?: string; location?: string; owner: unknown };

async function load(slug: string) {
  await connectDB();
  return Internship.findOne({ slug }).populate<{ company: CompanyLite }>("company", "name slug logo verificationStatus tagline description website industry size location owner").lean();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const i = await load((await params).slug);
  if (!i) return { title: "Internship not found" };
  return {
    title: `${i.title} at ${i.company?.name}`,
    description: i.summary || i.description.slice(0, 160),
    robots: i.status === "published" ? undefined : { index: false },
  };
}

/** "Journal Square, Jersey City" → Jersey City, NJ. The state is added only for places on our own New Jersey list. */
function postalPlace(location: string) {
  const known = (DEFAULT_TAXONOMY.location as readonly string[]).includes(location);
  return known ? { addressLocality: location.split(", ").pop(), addressRegion: "NJ" } : { addressLocality: location };
}

const MODE: Record<string, string> = { remote: "Remote", onsite: "On-site", hybrid: "Hybrid" };
const LEVEL: Record<string, string> = { beginner: "No experience needed", intermediate: "Some experience", advanced: "Experienced" };

export default async function InternshipPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [i, user] = await Promise.all([load(slug), getCurrentUser()]);
  if (!i || !i.company) notFound();

  const isOwner = user?.role === "employer" && String(i.company.owner) === user.id;
  const isAdmin = user?.role === "admin";
  const isPublic = i.status === "published" || i.status === "closed";
  if (!isPublic && !isOwner && !isAdmin) notFound();

  const student = user?.role === "student" ? user : null;
  const [application, matcher, similar] = await Promise.all([
    student ? Application.findOne({ internship: i._id, student: student.id }).select("status").lean() : null,
    studentMatcher(student?.id),
    Internship.find({ ...liveFilter(), _id: { $ne: i._id }, $or: [{ category: i.category }, { skills: { $in: i.skills } }] })
      .limit(4)
      .select(LIST_FIELDS)
      .populate("company", "name slug logo verificationStatus")
      .lean(),
  ]);
  if (!isOwner && i.status === "published") {
    await Internship.updateOne({ _id: i._id }, { $inc: { views: 1 } });
    if (student) await recordView(student.id, String(i._id));
  }
  const saved = matcher.saved.has(String(i._id));
  const fit = student ? matcher.match(i) : undefined;
  const canQuickApply = Boolean(student && matcher.profile?.resume?.url && !i.questions.some((q) => q.required));
  const dl = deadlineLabel(i.deadline);
  const open = i.status === "published" && i.deadline >= siteToday();
  const companyLive = await Company.exists({ _id: i.company._id, suspended: false });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: i.title,
    description: i.description,
    datePosted: i.publishedAt,
    validThrough: i.deadline,
    employmentType: i.jobType === "first_job" ? "OTHER" : "INTERN",
    hiringOrganization: { "@type": "Organization", name: i.company.name, sameAs: i.company.website || undefined },
    jobLocationType: i.workMode === "remote" ? "TELECOMMUTE" : undefined,
    jobLocation: i.workMode !== "remote" ? { "@type": "Place", address: { "@type": "PostalAddress", ...postalPlace(i.location), addressCountry: "US" } } : undefined,
    applicantLocationRequirements: i.workMode === "remote" ? { "@type": "Country", name: "USA" } : undefined,
    baseSalary: i.stipend?.paid && i.stipend.period === "hour"
      ? { "@type": "MonetaryAmount", currency: "USD", value: { "@type": "QuantitativeValue", minValue: i.stipend.min, maxValue: i.stipend.max, unitText: "HOUR" } }
      : undefined,
    url: `${appUrl()}/internships/${i.slug}`,
  };

  const facts = [
    { icon: GraduationCap, label: "Type", value: jobTypeLabel(i.jobType) },
    { icon: DollarSign, label: "Pay", value: i.academicCredit ? (i.stipend?.paid ? `${formatStipend(i.stipend)} + school credit` : "School credit") : formatStipend(i.stipend) },
    { icon: Clock, label: "Duration", value: `${i.durationMonths} ${i.durationMonths === 1 ? "month" : "months"}` },
    { icon: MapPin, label: "Where", value: i.workMode === "remote" ? "Remote" : `${MODE[i.workMode]} · ${i.location}` },
    { icon: CalendarDays, label: "Starts", value: i.startDate ? fmtDay(i.startDate, "date") : "Immediately" },
    ...(i.hoursPerWeek ? [{ icon: Clock, label: "Hours", value: `${i.hoursPerWeek} a week` }] : []),
    ...(i.commute && i.workMode !== "remote" ? [{ icon: TrainFront, label: "Getting there", value: i.commute }] : []),
    { icon: Users, label: "Openings", value: String(i.openings) },
    { icon: Briefcase, label: "Experience", value: LEVEL[i.experienceLevel] ?? "" },
  ];

  return (
    <main id="main">
      {open && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}

      <PageHead
        crumb={i.title}
        trail={[{ label: "Find internships", href: "/internships" }]}
        media={<CompanyLogo company={i.company} size={72} />}
        title={i.title}
        text={
          <Link href={`/companies/${i.company.slug}`} className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline">
            {i.company.name}
            {i.company.verificationStatus === "approved" && <BadgeCheck size={19} aria-label="Verified company" />}
          </Link>
        }
      />
      <div className="bg-paper-sunk">
      <div className={`${WRAP} pb-20 pt-9`}>
      {(isOwner || isAdmin) && i.status !== "published" && (
        <div className="mb-6 rounded-panel bg-marigold-soft px-4 py-3 text-sm text-[#9A2A10]">
          Preview — this listing is <strong>{i.status}</strong> and isn't visible to students.
          {i.moderationNote && <span className="block pt-1">Reviewer note: {i.moderationNote}</span>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:gap-8">
        <article>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-panel border border-line bg-paper-raised p-5 sm:p-7 sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="flex items-center gap-1.5 text-sm text-ink-muted">
                  <f.icon size={15} /> {f.label}
                </dt>
                <dd className="mt-1 font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ShareButton title={i.title} />
            <ReportButton targetType="internship" target={String(i._id)} signedIn={!!user} />
            {i.grantEligible && <Badge tone="info">May qualify for NJ internship grant</Badge>}
            <span className="text-sm text-ink-muted">{i.applicationsCount} applicant{i.applicationsCount === 1 ? "" : "s"}</span>
          </div>

          <Card className="mt-5 space-y-9 sm:p-7">
          <section>
            <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">About the role</h2>
            <PlainText text={i.description} className="prose-brand" />
          </section>

          {i.responsibilities.length > 0 && (
            <section>
              <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">What you'll do</h2>
              <ul className="prose-brand list-disc space-y-1.5 pl-5">
                {i.responsibilities.map((r, k) => (
                  <li key={k}>{r}</li>
                ))}
              </ul>
            </section>
          )}
          {i.requirements.length > 0 && (
            <section>
              <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">Who should apply</h2>
              <ul className="prose-brand list-disc space-y-1.5 pl-5">
                {i.requirements.map((r, k) => (
                  <li key={k}>{r}</li>
                ))}
              </ul>
              {i.qualifications && <PlainText text={i.qualifications} className="prose-brand mt-4" />}
            </section>
          )}
          {(i.workAuthorization || (i.healthRequirements?.length ?? 0) > 0) && (
            <section>
              <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">Before you start</h2>
              <ul className="prose-brand list-disc space-y-1.5 pl-5">
                {i.workAuthorization && <li>{WORK_AUTHORIZATION.find((w) => w.value === i.workAuthorization)?.label}</li>}
                {i.healthRequirements?.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </section>
          )}
          <section>
            <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {i.skills.map((s) => (
                <Link key={s} href={`/internships?q=${encodeURIComponent(s)}`}>
                  <Chip className="hover:border-sky">{s}</Chip>
                </Link>
              ))}
            </div>
          </section>
          {i.perks.length > 0 && (
            <section>
              <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">Perks</h2>
              <div className="flex flex-wrap gap-2">
                {i.perks.map((p) => (
                  <Badge key={p} tone="good">
                    {p}
                  </Badge>
                ))}
              </div>
            </section>
          )}
          </Card>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-panel border border-line bg-paper-raised p-5 shadow-lift">
            <p className={dl.urgent ? "font-semibold text-rose" : "text-ink-muted"}>{open ? dl.text : "Applications are closed"}</p>
            <div className="mt-4 flex gap-2">
              {application ? (
                <ButtonLink href={`/student/applications/${application._id}`} variant="dark" className="flex-1">
                  View my application
                </ButtonLink>
              ) : isOwner ? (
                <ButtonLink href={`/employer/internships/${i._id}/edit`} variant="dark" className="flex-1">
                  Edit listing
                </ButtonLink>
              ) : open && companyLive && canQuickApply ? (
                <QuickApply internshipId={String(i._id)} />
              ) : open && companyLive ? (
                <ButtonLink variant="accent" href={user ? `/internships/${i.slug}/apply` : `/login?next=/internships/${i.slug}/apply`} size="lg" className="flex-1">
                  Apply now
                </ButtonLink>
              ) : (
                <ButtonLink href="/internships" variant="outline" className="flex-1">
                  Find similar roles
                </ButtonLink>
              )}
              {!isOwner && <SaveButton id={String(i._id)} saved={saved} signedInStudent={!!student} withLabel />}
            </div>
            {!application && open && companyLive && canQuickApply && (
              <p className="mt-3 text-sm text-ink-muted">
                Sends your profile and resume.{" "}
                <Link href={`/internships/${i.slug}/apply`} className="font-medium text-sky hover:underline">
                  Add a cover letter instead
                </Link>
              </p>
            )}
            {application && (
              <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
                Status: <StatusPill status={application.status} />
              </p>
            )}
            {user?.role === "employer" && !isOwner && <p className="mt-3 text-sm text-ink-muted">Employer accounts can't apply. Sign in with an applicant account to apply.</p>}
          </div>

          {fit && (
            <div className="rounded-panel border border-line bg-paper-raised p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display font-semibold">How you match</p>
                <MatchBadge score={fit.score} />
              </div>
              {fit.matched.length > 0 && (
                <div className="mt-4">
                  <p className="mb-1.5 text-sm text-ink-muted">Skills you have</p>
                  <div className="flex flex-wrap gap-1.5">
                    {fit.matched.map((k) => (
                      <span key={k} className="rounded-full bg-moss-soft px-2.5 py-0.5 text-[13px] font-medium text-moss">{k}</span>
                    ))}
                  </div>
                </div>
              )}
              {fit.missing.length > 0 && (
                <div className="mt-4">
                  <p className="mb-1.5 text-sm text-ink-muted">Not on your profile yet</p>
                  <div className="flex flex-wrap gap-1.5">
                    {fit.missing.map((k) => (
                      <span key={k} className="rounded-full border border-dashed border-line px-2.5 py-0.5 text-[13px] text-ink-soft">{k}</span>
                    ))}
                  </div>
                  <Link href="/student/profile#skills" className="mt-3 inline-block text-sm font-medium text-sky hover:underline">
                    Have these? Add them to your profile
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="rounded-panel border border-line bg-paper-raised p-5">
            <div className="flex items-center gap-3">
              <CompanyLogo company={i.company} size={44} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{i.company.name}</p>
                <p className="truncate text-sm text-ink-muted">{[i.company.industry, i.company.size && `${i.company.size} people`].filter(Boolean).join(", ")}</p>
              </div>
            </div>
            {i.company.description && <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-ink-soft">{i.company.description}</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <Link href={`/companies/${i.company.slug}`} className="font-semibold text-sky hover:underline">
                Company profile
              </Link>
              {i.company.website && (
                <a href={i.company.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-ink-muted hover:text-ink">
                  <Globe size={14} /> Website
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-[28px] font-extrabold tracking-[-0.02em]">Similar roles</h2>
          <CardGrid>
            {similar.map((s) => (
              <InternshipCard key={String(s._id)} item={s} signedInStudent={!!student} saved={matcher.saved.has(String(s._id))} match={student ? matcher.match(s) : undefined} />
            ))}
          </CardGrid>
        </section>
      )}
      </div>
      </div>
    </main>
  );
}
