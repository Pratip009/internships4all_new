import type { Metadata } from "next";
import { Taxonomy } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { AddTermForm, TermRow, ImportDefaults } from "./forms";

export const metadata: Metadata = { title: "Categories" };

const KINDS = [
  { kind: "category" as const, title: "Fields", body: "What students filter by: Design, Marketing…" },
  { kind: "industry" as const, title: "Industries", body: "Used on company profiles and listings." },
  { kind: "location" as const, title: "Cities", body: "Suggested in filters and forms." },
];

export default async function TaxonomyPage() {
  const rows = await Taxonomy.find().sort({ order: 1, name: 1 }).lean();
  return (
    <>
      <PageHeader title="Categories, industries and cities" description="Until you add your own, built-in defaults are used." actions={rows.length === 0 && <ImportDefaults />} />
      <div className="grid gap-8 lg:grid-cols-3">
        {KINDS.map((k) => {
          const list = rows.filter((r) => r.kind === k.kind);
          return (
            <section key={k.kind} className="rounded-panel border border-line bg-paper-raised p-5">
              <h2 className="text-lg font-bold">{k.title}</h2>
              <p className="mb-4 text-sm text-ink-muted">{k.body}</p>
              <AddTermForm kind={k.kind} />
              <ul className="mt-4 divide-y divide-line">
                {list.map((t) => (
                  <TermRow key={String(t._id)} id={String(t._id)} name={t.name} active={t.active} />
                ))}
                {!list.length && <li className="py-4 text-sm text-ink-muted">Using defaults.</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
