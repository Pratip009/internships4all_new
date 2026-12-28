import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate } from "@/lib/dates";
import { ArrowLeft, Download, ExternalLink, Mail, MapPin, Phone, GraduationCap } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Company, Application, StudentProfile, Message, User } from "@/lib/models";
import { Avatar } from "@/components/ui/avatar";
import { StatusPill } from "@/components/ui/status";
import { Chip } from "@/components/ui/badge";
import { RouteTracker } from "@/components/ui/route-tracker";
import { PlainText } from "@/components/ui/plain-text";
import { MessageThread } from "@/components/messages";
import { ReportButton } from "@/components/report-button";
import { MatchBadge } from "@/components/match-badge";
import { MarkViewed, StatusControl, InterviewScheduler, NoteForm, Rating } from "./controls";

export const metadata: Metadata = { title: "Candidate" };

export default async function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const user = await requireRole("employer");
  const company = await Company.findOne({ owner: user.id }).select("_id").lean();
  const app = company && (await Application.findOne({ _id: id, company: company._id }).populate<{ internship: { _id: unknown; title: string; skills: string[] } }>("internship", "title skills").lean());
  if (!app) notFound();
  const [profile, student, messages, noteAuthors] = await Promise.all([
    StudentProfile.findOne({ user: app.student }).lean(),
    User.findById(app.student).select("image name").lean(),
    Message.find({ application: app._id }).sort({ createdAt: 1 }).limit(300).lean(),
    User.find({ _id: { $in: app.notes.map((n) => n.author) } }).select("name").lean(),
  ]);
  if (app.unreadForEmployer) await Application.updateOne({ _id: app._id }, { unreadForEmployer: 0 });
  const authorName = new Map(noteAuthors.map((u) => [String(u._id), u.name]));
  const s: { name?: string | null; email?: string | null; phone?: string | null; headline?: string | null; college?: string | null; location?: string | null; skills?: string[] } = app.snapshot ?? {};
  const wanted = new Set((app.internship?.skills ?? []).map((x) => x.toLowerCase()));
  const skills = profile?.skills ?? s.skills ?? [];

  return (
    <div className="space-y-8">
      {app.status === "submitted" && <MarkViewed id={String(app._id)} />}
      <Link href={`/employer/internships/${app.internship?._id}/applications`} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> {app.internship?.title} applicants
      </Link>

      <header className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar src={student?.image} name={s.name} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">{s.name}</h1>
          {(profile?.headline || s.headline) && <p className="mt-0.5 text-ink-soft">{profile?.headline || s.headline}</p>}
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
            <a href={`mailto:${s.email}`} className="inline-flex items-center gap-1.5 hover:text-ink">
              <Mail size={14} /> {s.email}
            </a>
            {s.phone && (
              <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1.5 hover:text-ink">
                <Phone size={14} /> {s.phone}
              </a>
            )}
            {s.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} /> {s.location}
              </span>
            )}
            {s.college && (
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap size={14} /> {s.college}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="flex items-center gap-2">
            {(app.matchScore ?? 0) > 0 && <MatchBadge score={app.matchScore ?? 0} />}
            <StatusPill status={app.status} />
          </span>
          <Rating id={String(app._id)} value={app.rating ?? 0} />
        </div>
      </header>

      <section className="rounded-panel border border-line bg-paper-raised px-5 py-6 sm:px-8">
        <RouteTracker status={app.status} timeline={app.timeline} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          <section className="overflow-hidden rounded-panel border border-line bg-paper-raised">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <h2 className="font-display font-semibold">Resume {app.resume?.custom && <span className="text-sm font-normal text-ink-muted">(tailored for this role)</span>}</h2>
              <div className="flex gap-3 text-sm font-semibold">
                <a href={`/api/files/resume?application=${app._id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sky hover:underline">
                  Open <ExternalLink size={13} />
                </a>
                <a href={`/api/files/resume?application=${app._id}&download=1`} className="inline-flex items-center gap-1 text-sky hover:underline">
                  <Download size={14} /> Download
                </a>
              </div>
            </div>
            <iframe src={`/api/files/resume?application=${app._id}#view=FitH`} title={`${s.name} resume`} className="hidden h-[640px] w-full bg-paper-sunk md:block" />
          </section>

          {app.coverLetter && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Cover letter</h2>
              <PlainText text={app.coverLetter} className="prose-brand" />
            </section>
          )}
          {app.answers.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Screening answers</h2>
              <dl className="space-y-4">
                {app.answers.map((a) => (
                  <div key={a.questionId} className="rounded-panel border border-line bg-paper-raised p-4">
                    <dt className="font-semibold">{a.prompt}</dt>
                    <dd className="mt-1 whitespace-pre-line text-ink-soft">{a.answer || <span className="text-ink-muted">Not answered</span>}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section>
            <h2 className="mb-3 text-lg font-bold">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((k) => (
                <Chip key={k} className={wanted.has(k.toLowerCase()) ? "border-moss bg-moss-soft text-moss" : ""}>
                  {k}
                </Chip>
              ))}
            </div>
            {wanted.size > 0 && <p className="mt-2 text-sm text-ink-muted">Green skills match this listing.</p>}
          </section>

          {profile?.about && (
            <section>
              <h2 className="mb-3 text-lg font-bold">About</h2>
              <PlainText text={profile.about} className="prose-brand" />
            </section>
          )}

          {(profile?.education?.length ?? 0) > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Education</h2>
              <ul className="space-y-3">
                {profile!.education.map((e) => (
                  <li key={String(e._id)}>
                    <p className="font-semibold">
                      {e.degree}
                      {e.field && `, ${e.field}`}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {e.institution} {e.startYear && `· ${e.startYear}–${e.endYear ?? "present"}`} {e.grade && `· ${e.grade}`}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(profile?.experience?.length ?? 0) > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Experience</h2>
              <ul className="space-y-4">
                {profile!.experience.map((e) => (
                  <li key={String(e._id)}>
                    <p className="font-semibold">
                      {e.title} · {e.company}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {e.startDate} – {e.current ? "present" : e.endDate}
                    </p>
                    {e.description && <p className="mt-1 whitespace-pre-line text-[15px] text-ink-soft">{e.description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(profile?.projects?.length ?? 0) > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Projects</h2>
              <ul className="space-y-4">
                {profile!.projects.map((p) => (
                  <li key={String(p._id)}>
                    <p className="font-semibold">
                      {p.link ? (
                        <a href={p.link} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">
                          {p.title} <ExternalLink size={13} className="inline" />
                        </a>
                      ) : (
                        p.title
                      )}
                    </p>
                    {p.description && <p className="mt-1 whitespace-pre-line text-[15px] text-ink-soft">{p.description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(profile?.certifications?.length ?? 0) > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Certifications</h2>
              <ul className="space-y-1.5 text-[15px]">
                {profile!.certifications.map((c) => (
                  <li key={String(c._id)}>
                    <span className="font-medium">{c.name}</span>
                    <span className="text-ink-muted">
                      {c.issuer && ` · ${c.issuer}`} {c.year && ` · ${c.year}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(profile?.achievements?.length ?? 0) > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Achievements</h2>
              <ul className="list-disc space-y-1 pl-5 text-[15px] text-ink-soft">
                {profile!.achievements.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </section>
          )}
          {profile?.links && (profile.links.linkedin || profile.links.github || profile.links.portfolio) && (
            <section className="flex flex-wrap gap-4 text-sm font-semibold">
              {(["linkedin", "github", "portfolio"] as const).map(
                (k) =>
                  profile.links?.[k] && (
                    <a key={k} href={profile.links[k]} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-sky hover:underline">
                      {k === "linkedin" ? "LinkedIn" : k === "github" ? "GitHub" : "Portfolio"} <ExternalLink size={13} />
                    </a>
                  ),
              )}
            </section>
          )}

          <MessageThread messages={messages} viewerRole="employer" applicationId={String(app._id)} otherName={s.name ?? "the candidate"} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
          <section className="space-y-3 rounded-panel border border-line bg-paper-raised p-5">
            <h2 className="font-display font-semibold">Decision</h2>
            {app.status !== "withdrawn" && app.status !== "rejected" && (
              <InterviewScheduler
                id={String(app._id)}
                existing={app.interview?.at ? { ...app.interview, at: app.interview.at.toISOString(), mode: app.interview.mode ?? undefined, link: app.interview.link ?? undefined, location: app.interview.location ?? undefined, instructions: app.interview.instructions ?? undefined, durationMins: app.interview.durationMins ?? undefined } : undefined}
              />
            )}
            {app.interview?.at && app.status === "interview" && <p className="text-sm text-ink-muted">Interview: {fmtDate(app.interview.at, "meeting")}</p>}
            <div className="border-t border-line pt-3">
              <StatusControl id={String(app._id)} status={app.status} />
            </div>
          </section>

          <section className="space-y-4 rounded-panel border border-line bg-paper-raised p-5">
            <h2 className="font-display font-semibold">Team notes</h2>
            {app.notes.length > 0 && (
              <ul className="space-y-3">
                {app.notes.map((n) => (
                  <li key={String(n._id)} className="rounded-field bg-marigold-soft/50 p-3 text-sm">
                    <p className="whitespace-pre-line">{n.text}</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {authorName.get(String(n.author)) ?? "Team"} · {fmtDate(n.at, "dateTime")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <NoteForm id={String(app._id)} />
          </section>

          <section className="rounded-panel border border-line bg-paper-raised p-5 text-sm">
            <h2 className="mb-2 font-display font-semibold">History</h2>
            <ol className="space-y-1.5">
              {[...app.timeline].reverse().map((t, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>
                    <StatusPill status={t.status ?? ""} />
                    {t.note && <span className="mt-1 block text-ink-muted">“{t.note}”</span>}
                  </span>
                  <span className="shrink-0 text-ink-muted">{fmtDate(t.at, "short")}</span>
                </li>
              ))}
            </ol>
          </section>
          <ReportButton targetType="application" target={String(app._id)} label="Report this applicant" signedIn />
        </aside>
      </div>
    </div>
  );
}
