import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { Company } from "@/lib/models";
import { getTaxonomy } from "@/lib/taxonomy";
import { PageHeader } from "@/components/layout/dash-shell";
import { InternshipForm } from "@/components/forms/internship-form";
import { toFormValues } from "@/lib/internship-form-values";
import { aiEnabled } from "@/lib/ai";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";

export const metadata: Metadata = { title: "Post an internship" };

export default async function NewInternship() {
  const user = await requireRole("employer");
  const [company, categories, locations] = await Promise.all([Company.findOne({ owner: user.id }).select("verificationStatus suspended").lean(), getTaxonomy("category"), getTaxonomy("location")]);
  if (!company)
    return <EmptyState art="empty-company" title="Set up your company first" body="Listings show your company details, so add those before posting." action={<ButtonLink href="/employer/company">Set up company</ButtonLink>} />;
  return (
    <>
      <PageHeader title="Post an internship" description="Clear, specific listings get more relevant applicants." />
      <InternshipForm id={null} initial={toFormValues(null)} status="draft" categories={categories} locations={locations} aiEnabled={aiEnabled()} canPublish={company.verificationStatus === "approved" && !company.suspended} />
    </>
  );
}
