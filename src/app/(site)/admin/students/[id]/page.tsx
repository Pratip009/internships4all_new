import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate } from "@/lib/dates";
import { ArrowLeft, FileText } from "lucide-react";
import { User, StudentProfile, Application } from "@/lib/models";
import { Avatar } from "@/components/ui/avatar";
import { Badge, Chip } from "@/components/ui/badge";
import { StatusPill } from "@/components/ui/status";
import { Section } from "@/components/dashboard/stat";
import { UserActions } from "../../user-actions";
import { StudentEditForm } from "./edit-form";

export const metadata: Metadata = { title: "Student" };

export default async function AdminStudent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const u = await User.findOne({ _id: id, role: "student" }).lean();
  if (!u) notFound();
  const [p, apps] = await Promise.all([
    StudentProfile.findOne({ user: u._id }).lean(),
    Application.find({ student: u._id }).sort({ createdAt: -1 }).populate<{ internship: { title: string } }>("internship", "title").populate<{ company: { name: string } }>("company", "name").lean(),
  ]);
  return (
    <>
      <Link href="/admin/students" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Students
      </Link>
      <header className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar src={u.image} name={u.name} size={72} />
        <div className="flex-1">
          <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">{u.name}</h1>
          <p className="text-ink-muted">{u.email}</p>
          <p className="mt-2 flex flex-wrap gap-2">
            {u.status === "blocked" ? <Badge tone="bad">Blocked{u.blockedReason && `: ${u.blockedReason}`}</Badge> : <Badge tone="good">Active</Badge>}
            <Badge tone={u.emailVerified ? "info" : "warn"}>{u.emailVerified ? "Email verified" : "Email unverified"}</Badge>
            <Badge>Joined {fmtDate(u.createdAt, "date")}</Badge>
            {u.lastLoginAt && <Badge>Last sign-in {fmtDate(u.lastLoginAt, "short")}</Badge>}
            <Badge>Profile {p?.completion ?? 0}%</Badge>
          </p>
        </div>
        <UserActions id={String(u._id)} status={u.status} name={u.name} />
      </header>

      <Section title="Edit details">
        <StudentEditForm id={String(u._id)} v={{ name: u.name, headline: p?.headline ?? "", phone: p?.phone ?? "", location: p?.location ?? "", college: p?.college ?? "" }} />
      </Section>

      <Section title="Profile">
        <div className="space-y-4 text-[15px]">
          {p?.about && <p className="whitespace-pre-line text-ink-soft">{p.about}</p>}
          <div className="flex flex-wrap gap-2">
            {(p?.skills ?? []).map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
          {p?.resume?.url && (
            <a href={`/api/files/resume?student=${u._id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-medium text-sky hover:underline">
              <FileText size={16} /> {p.resume.name || "Resume.pdf"}
            </a>
          )}
        </div>
      </Section>

      <Section title={`Applications (${apps.length})`}>
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {apps.map((a) => (
            <li key={String(a._id)}>
              <Link href={`/admin/applications/${a._id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-sunk">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{a.internship?.title}</span>
                  <span className="block text-sm text-ink-muted">
                    {a.company?.name} · {fmtDate(a.createdAt, "date")}
                  </span>
                </span>
                <StatusPill status={a.status} />
              </Link>
            </li>
          ))}
          {!apps.length && <li className="px-4 py-6 text-center text-sm text-ink-muted">No applications.</li>}
        </ul>
      </Section>
    </>
  );
}
