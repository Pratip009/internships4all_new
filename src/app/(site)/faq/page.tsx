import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { Faq } from "@/lib/models";
import { EmptyState } from "@/components/ui/empty";
import { FaqList, PageHead, WRAP } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Frequently asked questions" };

const GROUPS = [
  { key: "student", title: "For applicants" },
  { key: "employer", title: "For employers" },
  { key: "all", title: "General" },
];

export default async function FaqPage() {
  await connectDB();
  const faqs = await Faq.find({ active: true }).sort({ order: 1 }).lean();
  return (
    <main id="main">
      <PageHead crumb="FAQ" title="Questions, answered" text="For applicants, employers and schools." />
      <div className={`${WRAP} max-w-[800px] pb-20 pt-6`}>
        {!faqs.length && <EmptyState title="No FAQs yet" />}
        {GROUPS.map((g) => {
          const list = faqs.filter((f) => f.audience === g.key);
          return list.length ? (
            <section key={g.key} className="mt-8">
              <h2 className="mb-1 text-2xl font-extrabold tracking-[-0.02em]">{g.title}</h2>
              <FaqList items={list} />
            </section>
          ) : null;
        })}
      </div>
    </main>
  );
}
