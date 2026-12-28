import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate } from "@/lib/dates";
import { ArrowLeft, FileText } from "lucide-react";
import { Application, Message, Report } from "@/lib/models";
import { RouteTracker } from "@/components/ui/route-tracker";
import { StatusPill } from "@/components/ui/status";
import { Badge } from "@/components/ui/badge";
import { PlainText } from "@/components/ui/plain-text";
import { Section } from "@/components/dashboard/stat";

export const metadata: Metadata = { title: "Application" };

export default async function AdminApplication({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const a = await Application.findById(id)
    .populate<{ internship: { _id: unknown; title: string } }>("internship", "title")
    .populate<{ company: { _id: unknown; name: string } }>("company", "name")
    .lean();
  if (!a) notFound();
  const [messages, reports] = await Promise.all([Message.find({ application: a._id }).sort({ createdAt: 1 }).limit(300).lean(), Report.find({ target: a._id }).lean()]);
  return (
    <>
      <Link href="/admin/applications" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Applications
      </Link>
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">{a.snapshot?.name}</h1>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-ink-muted">
        applied to{" "}
        <Link href={`/admin/internships/${a.internship?._id}`} className="font-medium text-ink hover:underline">
          {a.internship?.title}
        </Link>{" "}
        at{" "}
        <Link href={`/admin/companies/${a.company?._id}`} className="font-medium text-ink hover:underline">
          {a.company?.name}
        </Link>{" "}
        on {fmtDate(a.createdAt, "date")} <StatusPill status={a.status} />
        {reports.length > 0 && <Badge tone="bad">Reported</Badge>}
      </p>
      <div className="mt-6 rounded-panel border border-line bg-paper-raised px-5 py-6 sm:px-8">
        <RouteTracker status={a.status} timeline={a.timeline} />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="Submission">
          <p className="text-sm text-ink-muted">
            {a.snapshot?.email} · {a.snapshot?.phone || "no phone"} · {a.snapshot?.college || "no college"}
          </p>
          <a href={`/api/files/resume?application=${a._id}`} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 font-medium text-sky hover:underline">
            <FileText size={16} /> {a.resume?.name || "Resume.pdf"}
          </a>
          {a.coverLetter && <PlainText text={a.coverLetter} className="mt-4 text-[15px] text-ink-soft" />}
          {a.answers.map((x) => (
            <div key={x.questionId} className="mt-4 text-[15px]">
              <p className="font-medium">{x.prompt}</p>
              <p className="whitespace-pre-line text-ink-soft">{x.answer || "—"}</p>
            </div>
          ))}
        </Section>
        <Section title={`Messages (${messages.length})`}>
          <ol className="max-h-[480px] space-y-2 overflow-y-auto">
            {messages.map((m) => (
              <li key={String(m._id)} className="rounded-field bg-paper-sunk px-3 py-2 text-sm">
                <span className="font-semibold">{m.senderRole === "student" ? "Student" : "Employer"}</span>{" "}
                <span className="text-ink-muted">{fmtDate(m.createdAt, "dateTime")}</span>
                <p className="mt-0.5 whitespace-pre-line">{m.body}</p>
              </li>
            ))}
            {!messages.length && <li className="text-sm text-ink-muted">No messages.</li>}
          </ol>
        </Section>
      </div>
      {reports.length > 0 && (
        <Section title="Reports">
          {reports.map((r) => (
            <p key={String(r._id)} className="text-[15px]">
              <span className="font-semibold">{r.reason}</span> — {r.details || "no details"} ({r.status})
            </p>
          ))}
        </Section>
      )}
    </>
  );
}
