import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { fmtDate } from "@/lib/dates";
import { connectDB } from "@/lib/db";
import { Post } from "@/lib/models";
import { Markdown } from "@/components/ui/markdown";
import { PageHead, WRAP } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";
import { Illustration } from "@/components/ui/illustration";
import { postCover } from "@/lib/post-cover";

async function load(slug: string) {
  await connectDB();
  return Post.findOne({ slug, published: true }).lean();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.title, description: p.excerpt } : { title: "Article not found" };
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const p = await load((await params).slug);
  if (!p) notFound();
  return (
    <main id="main">
      <PageHead
        narrow
        crumb={p.title}
        trail={[{ label: "Career guides", href: "/blog" }]}
        title={p.title}
        text={
          <span className="text-base">
            {p.publishedAt && fmtDate(p.publishedAt, "long")} · {p.readMinutes} min read
          </span>
        }
      />
      <div className={`${WRAP} max-w-[840px] pb-20 pt-10`}>
      {p.cover?.url ? (
        <Image src={p.cover.url} alt="" width={1200} height={700} className="mb-10 w-full rounded-panel" priority />
      ) : (
        <Illustration name={postCover(p)} priority className="mb-10 aspect-[16/10] rounded-panel object-cover" />
      )}
      <Markdown source={p.body} />
      <div className="mt-16 rounded-panel bg-sky p-8 text-white">
        <p className="text-2xl font-extrabold">Ready to put this into practice?</p>
        <ButtonLink href="/internships" variant="white" className="mt-5">
          Browse internships
        </ButtonLink>
      </div>
      </div>
    </main>
  );
}
