import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Globe, MapPin, Users, CalendarDays } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Company, Internship } from "@/lib/models";
import { liveFilter, LIST_FIELDS } from "@/lib/queries/internships";
import { getCurrentUser } from "@/lib/session";
import { CompanyLogo } from "@/components/ui/avatar";
import { PlainText } from "@/components/ui/plain-text";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { PageHead, WRAP } from "@/components/site/blocks";
import { EmptyState } from "@/components/ui/empty";
import { ReportButton } from "@/components/report-button";

async function load(slug: string) {
  await connectDB();
  return Company.findOne({ slug, suspended: false }).lean();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  return c ? { title: `${c.name} internships`, description: c.tagline || c.description.slice(0, 160) } : { title: "Company not found" };
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await load((await params).slug);
  if (!c) notFound();
  const user = await getCurrentUser();
  const isOwner = user?.role === "employer" && String(c.owner) === user.id;
  if (c.verificationStatus !== "approved" && !isOwner && user?.role !== "admin") notFound();
  const listings = await Internship.find({ ...liveFilter(), company: c._id }).sort({ publishedAt: -1 }).select(LIST_FIELDS).populate("company", "name slug logo verificationStatus").lean();
  const links = [
    c.website && { href: c.website, label: "Website" },
    c.socials?.linkedin && { href: c.socials.linkedin, label: "LinkedIn" },
    c.socials?.twitter && { href: c.socials.twitter, label: "X" },
    c.socials?.instagram && { href: c.socials.instagram, label: "Instagram" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <main id="main">
      <PageHead
        crumb={c.name}
        trail={[{ label: "Companies", href: "/companies" }]}
        media={<CompanyLogo company={c} size={84} />}
        title={
          <span className="inline-flex flex-wrap items-center gap-2.5">
            {c.name}
            {c.verificationStatus === "approved" && <BadgeCheck size={28} aria-label="Verified company" />}
          </span>
        }
        text={c.tagline}
      >
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#E3E9FF]">
            {c.industry && <span>{c.industry}</span>}
            {c.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} /> {c.location}
              </span>
            )}
            {c.size && (
              <span className="inline-flex items-center gap-1">
                <Users size={14} /> {c.size} people
              </span>
            )}
            {c.foundedYear && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} /> Since {c.foundedYear}
              </span>
            )}
          </p>
      </PageHead>
      <div className="bg-paper-sunk">
      <div className={`${WRAP} pb-20 pt-9`}>
      {links.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-4 text-sm font-semibold">
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-sky hover:underline">
              <Globe size={14} /> {l.label}
            </a>
          ))}
        </div>
      )}
      {c.description && (
        <section className="rounded-panel border border-line bg-paper-raised p-5 sm:p-7">
          <h2 className="mb-3 text-[19px] font-bold tracking-[-0.01em]">About</h2>
          <PlainText text={c.description} className="prose-brand" />
        </section>
      )}
      <section className="mt-10">
        <h2 className="mb-4 text-[19px] font-bold tracking-[-0.01em]">
          Open internships <span className="text-ink-muted">{listings.length}</span>
        </h2>
        {listings.length ? (
          <CardGrid>
            {listings.map((i) => (
              <InternshipCard key={String(i._id)} item={i} signedInStudent={user?.role === "student"} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState art="empty-listings" title="No open internships right now" body="Check back soon — new roles are posted every week." />
        )}
      </section>
      <div className="mt-10">
        <ReportButton targetType="company" target={String(c._id)} label="Report this company" signedIn={!!user} />
      </div>
      </div>
      </div>
    </main>
  );
}
