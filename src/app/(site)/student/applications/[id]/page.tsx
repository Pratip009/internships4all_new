import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate } from "@/lib/dates";
import { CalendarClock, ExternalLink, FileText, MapPin, Phone, Video, PartyPopper } from "lucide-react";
import { requireRole } from "@/lib/session";
import { Application, Message } from "@/lib/models";
import { RouteTracker } from "@/components/ui/route-tracker";
import { StatusPill } from "@/components/ui/status";
import { CompanyLogo } from "@/components/ui/avatar";
import { MessageThread } from "@/components/messages";
import { PlainText } from "@/components/ui/plain-text";
import { WithdrawButton } from "./withdraw-button";

export const metadata: Metadata = { title: "Application" };

type Populated = { internship: { title: string; slug: string; status: string }; company: { name: string; slug: string; logo?: { url?: string } } };

export default async function ApplicationDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ applied?: string }> }) {
  const [{ id }, { applied }] = await Promise.all([params, searchParams]);
  if (!isValidObjectId(id)) notFound();
  const user = await requireRole("student");
  const app = await Application.findOne({ _id: id, student: user.id })
    .populate<Populated>([{ path: "internship", select: "title slug status" }, { path: "company", select: "name slug logo" }])
    .lean();
  if (!app) notFound();
  const messages = await Message.find({ application: app._id }).sort({ createdAt: 1 }).limit(300).lean();
  if (app.unreadForStudent) await Application.updateOne({ _id: app._id }, { unreadForStudent: 0 });

  const canWithdraw = !["hired", "rejected", "withdrawn"].includes(app.status);
  const iv = app.interview;
  const ModeIcon = iv?.mode === "video" ? Video : iv?.mode === "phone" ? Phone : MapPin;

  return (
    <div className="space-y-8">
      {applied && (
        <div className="flex items-center gap-3 rounded-panel bg-moss-soft px-5 py-4 text-moss">
          <PartyPopper size={22} />
          <p className="font-medium">Application sent. We emailed you a confirmation and we'll notify you as soon as {app.company?.name} responds.</p>
        </div>
      )}

      <header className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <CompanyLogo company={app.company} size={56} />
          <div>
            <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em] sm:text-3xl">{app.internship?.title}</h1>
            <p className="text-ink-muted">
              <Link href={`/companies/${app.company?.slug}`} className="hover:underline">
                {app.company?.name}
              </Link>{" "}
              · Applied {fmtDate(app.createdAt, "date")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={app.status} />
          <Link href={`/internships/${app.internship?.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-sky hover:underline">
            View listing <ExternalLink size={13} />
          </Link>
        </div>
      </header>

      <section className="rounded-panel border border-line bg-paper-raised px-5 py-6 sm:px-8">
        <RouteTracker status={app.status} timeline={app.timeline} />
      </section>

      {app.status === "interview" && iv?.at && (
        <section className="rounded-panel border-2 border-marigold bg-paper-raised p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarClock size={20} /> Your interview
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-ink-muted">When</dt>
              <dd className="font-semibold">{fmtDate(iv.at, "meeting")}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Length</dt>
              <dd className="font-semibold">{iv.durationMins} minutes</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Format</dt>
              <dd className="flex items-center gap-1.5 font-semibold">
                <ModeIcon size={16} /> {iv.mode === "video" ? "Video call" : iv.mode === "phone" ? "Phone call" : "In person"}
              </dd>
            </div>
          </dl>
          {iv.mode === "video" && iv.link && (
            <a href={iv.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 rounded-field bg-sky px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-deep">
              Join video call <ExternalLink size={14} />
            </a>
          )}
          {iv.mode === "in-person" && iv.location && <p className="mt-4 text-[15px]">{iv.location}</p>}
          {iv.instructions && <PlainText text={iv.instructions} className="mt-4 text-[15px] text-ink-soft" />}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <MessageThread
          messages={messages}
          viewerRole="student"
          applicationId={String(app._id)}
          otherName={app.company?.name ?? "the employer"}
          disabled={app.status === "withdrawn" ? "You withdrew this application, so messaging is closed." : undefined}
        />
        <aside className="space-y-6">
          <section className="rounded-panel border border-line bg-paper-raised p-5">
            <h2 className="font-display font-semibold">What you sent</h2>
            <a href={`/api/files/resume?application=${app._id}`} target="_blank" rel="noopener" className="mt-3 flex items-center gap-2 text-sm font-medium text-sky hover:underline">
              <FileText size={16} /> {app.resume?.name || "Resume.pdf"}
            </a>
            {app.coverLetter && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium">Cover letter</summary>
                <PlainText text={app.coverLetter} className="mt-2 text-sm text-ink-soft" />
              </details>
            )}
            {app.answers.length > 0 && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium">Your answers</summary>
                <dl className="mt-2 space-y-3 text-sm">
                  {app.answers.map((a) => (
                    <div key={a.questionId}>
                      <dt className="font-medium">{a.prompt}</dt>
                      <dd className="whitespace-pre-line text-ink-soft">{a.answer || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
          </section>
          {canWithdraw && (
            <WithdrawButton applicationId={String(app._id)} />
          )}
        </aside>
      </div>
    </div>
  );
}
