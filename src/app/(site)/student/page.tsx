import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { fmtDate } from "@/lib/dates";
import { CalendarClock, Video, Phone, MapPin } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Application, StudentProfile, Internship } from "@/lib/models";
import { profileCompletion } from "@/lib/profile";
import { recommendedFor, LIST_FIELDS } from "@/lib/queries/internships";
import { PageHeader } from "@/components/layout/dash-shell";
import { StatRow, Section } from "@/components/dashboard/stat";
import { RouteTracker } from "@/components/ui/route-tracker";
import { StatusPill } from "@/components/ui/status";
import { CompanyLogo } from "@/components/ui/avatar";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { EmptyState } from "@/components/ui/empty";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your dashboard" };

type Populated = { internship: { title: string; slug: string }; company: { name: string; logo?: { url?: string } } };

export default async function StudentHome() {
  const user = await requireRole("student");
  const [profile, apps, recs] = await Promise.all([
    StudentProfile.findOne({ user: user.id }).lean(),
    Application.find({ student: user.id }).sort({ updatedAt: -1 }).populate<Populated>([
      { path: "internship", select: "title slug" },
      { path: "company", select: "name logo" },
    ]).lean(),
    recommendedFor(user.id, 5),
  ]);
  const recentIds = (profile?.recentlyViewed ?? []).slice(0, 4).map((r) => r.internship);
  const recent = recentIds.length
    ? await Internship.find({ _id: { $in: recentIds }, status: "published" }).select(LIST_FIELDS).populate("company", "name slug logo verificationStatus").lean()
    : [];
  const savedSet = new Set((profile?.saved ?? []).map(String));
  const { percent, missing } = profileCompletion(profile, Boolean(user.image));

  const count = (...s: string[]) => apps.filter((a) => s.includes(a.status)).length;
  const active = apps.filter((a) => !["rejected", "withdrawn", "hired"].includes(a.status)).slice(0, 5);
  const interviews = apps.filter((a) => a.status === "interview" && a.interview?.at && new Date(a.interview.at) > new Date()).sort((a, b) => +new Date(a.interview!.at!) - +new Date(b.interview!.at!));
  const first = user.name.split(" ")[0];

  return (
    <>
      <PageHeader
        title={`Hi ${first}`}
        description={apps.length ? `You have ${active.length} active application${active.length === 1 ? "" : "s"}.` : "Let's land your first internship."}
        actions={<ButtonLink href="/internships" variant="white">Find internships</ButtonLink>}
      />

      {percent < 100 && (
        <div className="mb-7 grid gap-5 rounded-panel bg-ink p-6 text-white sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="relative h-24 w-24" aria-label={`Profile ${percent}% complete`}>
            <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#FF5C39" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(percent / 100) * 97.4} 97.4`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-2xl font-bold">{percent}%</span>
          </div>
          <div>
            <p className="text-[19px] font-bold tracking-[-0.01em]">Profile strength</p>
            <p className="mt-1 text-sm text-white/70">Employers shortlist complete profiles first. Next steps:</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {missing.slice(0, 3).map((m) => (
                <li key={m.key}>
                  <Link href={`/student/profile#${m.key}`} className="inline-block rounded-full bg-white/10 px-3 py-1 text-sm hover:bg-white hover:text-sky">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <StatRow
        items={[
          { label: "Applied", value: apps.length, href: "/student/applications" },
          { label: "In review", value: count("submitted", "viewed"), href: "/student/applications?status=review" },
          { label: "Shortlisted", value: count("shortlisted"), href: "/student/applications?status=shortlisted", highlight: count("shortlisted") > 0 },
          { label: "Interviews", value: count("interview"), href: "/student/applications?status=interview", highlight: count("interview") > 0 },
          { label: "Not selected", value: count("rejected"), href: "/student/applications?status=rejected" },
          { label: "Saved", value: profile?.saved?.length ?? 0, href: "/student/saved" },
        ]}
      />

      {interviews.length > 0 && (
        <Section title="Upcoming interviews">
          <div className="grid gap-3 sm:grid-cols-2">
            {interviews.map((a) => {
              const Icon = a.interview?.mode === "video" ? Video : a.interview?.mode === "phone" ? Phone : MapPin;
              return (
                <Link key={String(a._id)} href={`/student/applications/${a._id}`} className="flex gap-4 rounded-panel border-2 border-marigold bg-paper-raised p-4 hover:bg-marigold-soft/40">
                  <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-[12px] bg-sky py-2 text-white">
                    <span className="text-xs uppercase text-white/90">{fmtDate(a.interview!.at!, "month")}</span>
                    <span className="font-display text-2xl font-bold leading-none">{fmtDate(a.interview!.at!, "day")}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{a.internship?.title}</p>
                    <p className="truncate text-sm text-ink-muted">{a.company?.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                      <Icon size={14} /> {fmtDate(a.interview!.at!, "weekdayTime")} · in {formatDistanceToNowStrict(a.interview!.at!)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Section>
      )}

      <Section
        title="Active applications"
        action={
          apps.length > 0 && (
            <Link href="/student/applications" className="text-sm font-semibold text-sky hover:underline">
              View all
            </Link>
          )
        }
      >
        {active.length ? (
          <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
            {active.map((a) => (
              <li key={String(a._id)}>
                <Link href={`/student/applications/${a._id}`} className="grid gap-4 p-4 hover:bg-paper-sunk sm:grid-cols-[1fr_minmax(220px,300px)] sm:items-center sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo company={a.company} size={44} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 truncate font-semibold">
                        {a.internship?.title}
                        {a.unreadForStudent > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">{a.unreadForStudent} new</span>}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {a.company?.name} · updated {formatDistanceToNowStrict(a.updatedAt, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <RouteTracker status={a.status} timeline={a.timeline} compact />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<CalendarClock size={28} />}
            title="No active applications"
            body="Applications you send show up here with a live status, so you always know where you stand."
            action={<ButtonLink href="/internships">Browse internships</ButtonLink>}
          />
        )}
      </Section>

      <Section
        title="Recommended for you"
        action={
          <Link href="/internships" className="text-sm font-semibold text-sky hover:underline">
            Browse all
          </Link>
        }
      >
        {recs.length ? (
          <CardGrid>
            {recs.map((r) => (
              <InternshipCard key={String(r.item._id)} item={r.item} saved={savedSet.has(String(r.item._id))} signedInStudent match={r.match} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState title="Add skills to get matches" body="We recommend internships based on your skills and preferences." action={<ButtonLink href="/student/profile#skills" variant="outline">Add skills</ButtonLink>} />
        )}
      </Section>

      {recent.length > 0 && (
        <Section title="Recently viewed">
          <CardGrid>
            {recent.map((i) => (
              <InternshipCard key={String(i._id)} item={i} saved={savedSet.has(String(i._id))} signedInStudent />
            ))}
          </CardGrid>
        </Section>
      )}

      {apps.some((a) => a.status === "hired" || a.status === "offered") && (
        <Section title="Offers">
          <ul className="space-y-2">
            {apps
              .filter((a) => a.status === "hired" || a.status === "offered")
              .map((a) => (
                <li key={String(a._id)}>
                  <Link href={`/student/applications/${a._id}`} className="flex items-center justify-between rounded-panel border border-line bg-moss-soft/50 p-4">
                    <span className="font-semibold">
                      {a.internship?.title} — {a.company?.name}
                    </span>
                    <StatusPill status={a.status} />
                  </Link>
                </li>
              ))}
          </ul>
        </Section>
      )}
    </>
  );
}
