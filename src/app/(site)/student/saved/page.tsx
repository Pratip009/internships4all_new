import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { Internship, StudentProfile, Application } from "@/lib/models";
import { siteToday } from "@/lib/dates";
import { LIST_FIELDS } from "@/lib/queries/internships";
import { PageHeader } from "@/components/layout/dash-shell";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { EmptyState } from "@/components/ui/empty";
import { ButtonLink } from "@/components/ui/button";
import { Bookmark } from "lucide-react";

export const metadata: Metadata = { title: "Saved internships" };

export default async function Saved() {
  const user = await requireRole("student");
  const profile = await StudentProfile.findOne({ user: user.id }).select("saved").lean();
  const ids = profile?.saved ?? [];
  const [items, applied] = await Promise.all([
    Internship.find({ _id: { $in: ids } }).select(LIST_FIELDS + " status").populate("company", "name slug logo verificationStatus").lean(),
    Application.find({ student: user.id, internship: { $in: ids } }).select("internship").lean(),
  ]);
  const appliedSet = new Set(applied.map((a) => String(a.internship)));
  const now = siteToday();
  const open = items.filter((i) => i.status === "published" && i.deadline >= now).sort((a, b) => +a.deadline - +b.deadline);
  const closed = items.filter((i) => !open.includes(i));

  return (
    <>
      <PageHeader title="Saved internships" description="Sorted by deadline. We'll remind you two days before a saved listing closes." />
      {open.length ? (
        <CardGrid>
          {open.map((i) => (
            <InternshipCard key={String(i._id)} item={i} saved signedInStudent applied={appliedSet.has(String(i._id))} />
          ))}
        </CardGrid>
      ) : (
        <EmptyState icon={<Bookmark size={28} />} title="Nothing saved yet" body="Tap the bookmark on any listing to keep it here." action={<ButtonLink href="/internships">Browse internships</ButtonLink>} />
      )}
      {closed.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold text-ink-muted">Closed</h2>
          <div className="opacity-60">
            <CardGrid>
              {closed.map((i) => (
                <InternshipCard key={String(i._id)} item={i} saved signedInStudent />
              ))}
            </CardGrid>
          </div>
        </section>
      )}
    </>
  );
}
