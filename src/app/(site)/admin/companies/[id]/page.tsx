import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { fmtDate } from "@/lib/dates";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Company, Internship, Report } from "@/lib/models";
import { CompanyLogo } from "@/components/ui/avatar";
import { VerifyStatus, ListingStatus } from "@/components/ui/status";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/dashboard/stat";
import { CompanyControls, CompanyEditForm } from "./controls";

export const metadata: Metadata = { title: "Company" };

export default async function AdminCompany({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const c = await Company.findById(id).populate<{ owner: { _id: unknown; name: string; email: string; status: string; createdAt: Date } }>("owner", "name email status createdAt").lean();
  if (!c) notFound();
  const [listings, reports] = await Promise.all([Internship.find({ company: c._id }).sort({ createdAt: -1 }).select("title status applicationsCount createdAt").lean(), Report.countDocuments({ target: c._id })]);
  return (
    <>
      <Link href="/admin/companies" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Companies
      </Link>
      <header className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7 flex flex-col gap-5 sm:flex-row sm:items-center">
        <CompanyLogo company={c} size={72} />
        <div className="flex-1">
          <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">{c.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <VerifyStatus status={c.verificationStatus} />
            {c.suspended && <Badge tone="bad">Suspended</Badge>}
            {c.featured && <Badge tone="warn">Featured</Badge>}
            {reports > 0 && <Badge tone="bad">{reports} report{reports > 1 ? "s" : ""}</Badge>}
            <Link href={`/companies/${c.slug}`} className="inline-flex items-center gap-1 text-sm text-sky hover:underline">
              Public page <ExternalLink size={12} />
            </Link>
          </p>
          {c.verificationNote && <p className="mt-2 text-sm text-rose">Note to employer: {c.verificationNote}</p>}
        </div>
      </header>
      <div className="mt-6">
        <CompanyControls id={String(c._id)} name={c.name} status={c.verificationStatus} suspended={c.suspended} featured={c.featured} />
      </div>

      <Section title="Verification checklist">
        <dl className="grid gap-4 rounded-panel border border-line bg-paper-raised p-5 sm:grid-cols-2">
          {[
            ["Owner", `${c.owner?.name} (${c.owner?.email})`],
            ["Contact", `${c.contactEmail}${c.contactPhone ? ` · ${c.contactPhone}` : ""}`],
            ["Website", c.website || "—"],
            ["LinkedIn", c.socials?.linkedin || "—"],
            ["Industry / size", `${c.industry || "—"} · ${c.size || "—"}`],
            ["Location", c.location || "—"],
            ["Joined", fmtDate(c.createdAt, "date")],
            ["Email domain matches website", c.website && c.contactEmail && c.website.includes(c.contactEmail.split("@")[1] ?? "§") ? "Yes" : "No — check manually"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-ink-muted">{k}</dt>
              <dd className="break-words font-medium">
                {String(v).startsWith("http") ? (
                  <a href={String(v)} target="_blank" rel="noopener noreferrer nofollow" className="text-sky hover:underline">
                    {v}
                  </a>
                ) : (
                  v
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={`Listings (${listings.length})`}>
        <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
          {listings.map((l) => (
            <li key={String(l._id)}>
              <Link href={`/admin/internships/${l._id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-sunk">
                <span>
                  <span className="block font-medium">{l.title}</span>
                  <span className="text-sm text-ink-muted">
                    {l.applicationsCount} applicants · {fmtDate(l.createdAt, "date")}
                  </span>
                </span>
                <ListingStatus status={l.status} />
              </Link>
            </li>
          ))}
          {!listings.length && <li className="px-4 py-6 text-center text-sm text-ink-muted">No listings.</li>}
        </ul>
      </Section>

      <Section title="Edit company">
        <CompanyEditForm
          id={String(c._id)}
          v={{ name: c.name, tagline: c.tagline, description: c.description, website: c.website, industry: c.industry, size: c.size, location: c.location, contactEmail: c.contactEmail, contactPhone: c.contactPhone }}
        />
      </Section>
    </>
  );
}
