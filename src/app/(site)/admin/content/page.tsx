import type { Metadata } from "next";
import Link from "next/link";
import { fmtDate } from "@/lib/dates";
import { isValidObjectId } from "mongoose";
import { Banner, Testimonial, Faq, Page, Post } from "@/lib/models";
import { PageHeader } from "@/components/layout/dash-shell";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";
import { ContentForm, DeleteContent, type Kind } from "./forms";
import { serialize, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Website content" };

const TABS: { key: Kind; label: string; help: string }[] = [
  { key: "banner", label: "Banners", help: "A strip at the top of every page. The first active banner is shown." },
  { key: "testimonial", label: "Testimonials", help: "Up to three active ones appear on the homepage." },
  { key: "faq", label: "FAQs", help: "Shown on /faq; the first four also appear on the homepage." },
  { key: "page", label: "Pages", help: "About, Contact, Privacy and Terms live at /p/<slug>. The footer links to about, contact, privacy and terms." },
  { key: "post", label: "Career guides", help: "Articles at /blog, written in Markdown." },
];

async function list(kind: Kind) {
  switch (kind) {
    case "banner":
      return (await Banner.find().sort({ order: 1, createdAt: -1 }).lean()).map((b) => ({ id: String(b._id), title: b.message, meta: b.link || "No link", active: b.active, raw: b }));
    case "testimonial":
      return (await Testimonial.find().sort({ order: 1 }).lean()).map((t) => ({ id: String(t._id), title: t.name, meta: t.role, active: t.active, raw: t }));
    case "faq":
      return (await Faq.find().sort({ order: 1 }).lean()).map((f) => ({ id: String(f._id), title: f.question, meta: `For ${f.audience}`, active: f.active, raw: f }));
    case "page":
      return (await Page.find().sort({ slug: 1 }).lean()).map((p) => ({ id: String(p._id), title: p.title, meta: `/p/${p.slug}`, active: p.published, raw: p }));
    case "post":
      return (await Post.find().sort({ createdAt: -1 }).lean()).map((p) => ({ id: String(p._id), title: p.title, meta: p.publishedAt ? `Published ${fmtDate(p.publishedAt, "date")}` : "Draft", active: p.published, raw: p }));
  }
}

export default async function Content({ searchParams }: { searchParams: Promise<{ tab?: string; edit?: string; new?: string; saved?: string }> }) {
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab) ?? TABS[0]!;
  const items = await list(tab.key);
  const editing = sp.edit && isValidObjectId(sp.edit) ? items.find((i) => i.id === sp.edit) : null;
  const showForm = Boolean(editing || sp.new);

  return (
    <>
      <PageHeader title="Website content" />
      <nav className="mb-4 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`} aria-current={t.key === tab.key ? "page" : undefined} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium", t.key === tab.key ? "bg-sky text-white" : "text-ink-soft hover:bg-paper-sunk")}>
            {t.label}
          </Link>
        ))}
      </nav>
      <p className="mb-6 text-sm text-ink-muted">{tab.help}</p>
      {sp.saved && !showForm && <p className="mb-4 rounded-field bg-moss-soft px-4 py-3 text-sm text-moss">Saved.</p>}

      {showForm ? (
        <div className="max-w-3xl">
          <Link href={`?tab=${tab.key}`} className="mb-4 inline-block text-sm text-ink-muted hover:text-ink">
            Back to {tab.label.toLowerCase()}
          </Link>
          <ContentForm kind={tab.key} id={editing?.id ?? null} initial={editing ? (serialize(editing.raw) as Record<string, unknown>) : {}} />
        </div>
      ) : (
        <>
          <div className="mb-4">
            <ButtonLink href={`?tab=${tab.key}&new=1`}>Add {tab.label.toLowerCase().replace(/s$/, "")}</ButtonLink>
          </div>
          {items.length ? (
            <ul className="divide-y divide-line rounded-panel border border-line bg-paper-raised">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 px-4 py-3">
                  <Link href={`?tab=${tab.key}&edit=${i.id}`} className="min-w-0 flex-1">
                    <span className="block truncate font-medium hover:underline">{i.title}</span>
                    <span className="block truncate text-sm text-ink-muted">{i.meta}</span>
                  </Link>
                  <Badge tone={i.active ? "good" : "neutral"}>{i.active ? (tab.key === "post" || tab.key === "page" ? "Published" : "Active") : tab.key === "post" ? "Draft" : "Hidden"}</Badge>
                  <DeleteContent kind={tab.key} id={i.id} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={`No ${tab.label.toLowerCase()} yet`} />
          )}
        </>
      )}
    </>
  );
}
