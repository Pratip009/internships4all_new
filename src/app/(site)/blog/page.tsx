import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { fmtDate } from "@/lib/dates";
import { connectDB } from "@/lib/db";
import { Post } from "@/lib/models";
import { H2, PageHead, WRAP } from "@/components/site/blocks";
import { PLANNED_GUIDES } from "@/lib/site-content";
import { Illustration } from "@/components/ui/illustration";
import { postCover } from "@/lib/post-cover";

export const metadata: Metadata = { title: "Career guides", description: "Practical advice on resumes, interviews and landing your first internship." };

export default async function Blog() {
  await connectDB();
  const posts = await Post.find({ published: true }).sort({ publishedAt: -1 }).limit(50).select("title slug excerpt cover publishedAt readMinutes tags").lean();
  const [lead, ...rest] = posts;
  return (
    <main id="main">
      <PageHead crumb="Career guides" title="Career guides" text="Straight answers on resumes, interviews and getting your first offer." />
      <div className={`${WRAP} pb-20 pt-10`}>
      {!lead ? (
        <>
          <H2>Guides are on the way</H2>
          <p className="mt-2 text-ink-muted">These are the first topics we're writing.</p>
          <ul className="mt-7 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {PLANNED_GUIDES.map((g) => (
              <li key={g.title} className="overflow-hidden rounded-panel border border-line">
                <Illustration name={postCover({ title: g.title, tags: [g.tag] })} className="aspect-[16/10] object-cover" />
                <div className="p-[22px]">
                  <p className="text-sm font-bold text-sky">{g.tag}</p>
                  <h3 className="mb-1.5 mt-2 text-[19px] font-bold">{g.title}</h3>
                  <p className="text-sm text-ink-muted">Coming soon</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Link href={`/blog/${lead.slug}`} className="group grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            {lead.cover?.url ? (
              <Image src={lead.cover.url} alt="" width={900} height={560} className="aspect-[16/10] w-full rounded-panel object-cover" />
            ) : (
              <Illustration name={postCover(lead)} priority className="aspect-[16/10] rounded-panel object-cover" />
            )}
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] group-hover:underline group-hover:decoration-marigold group-hover:decoration-4 group-hover:underline-offset-4">{lead.title}</h2>
              <p className="mt-3 text-ink-soft">{lead.excerpt}</p>
              <p className="mt-4 text-sm text-ink-muted">
                {lead.publishedAt && fmtDate(lead.publishedAt, "date")} · {lead.readMinutes} min read
              </p>
            </div>
          </Link>
          <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <li key={String(p._id)}>
                <Link href={`/blog/${p.slug}`} className="group block">
                  {p.cover?.url ? (
                    <Image src={p.cover.url} alt="" width={600} height={375} className="mb-4 aspect-[16/10] w-full rounded-panel object-cover" />
                  ) : (
                    <Illustration name={postCover(p)} className="mb-4 aspect-[16/10] rounded-panel object-cover" />
                  )}
                  <h3 className="text-[19px] font-bold tracking-[-0.01em] leading-snug group-hover:underline group-hover:decoration-marigold group-hover:decoration-[3px] group-hover:underline-offset-4">{p.title}</h3>
                  <p className="mt-2 line-clamp-3 text-[15px] text-ink-muted">{p.excerpt}</p>
                  <p className="mt-3 text-sm text-ink-muted">{p.readMinutes} min read</p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      </div>
    </main>
  );
}
