import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate } from "@/lib/dates";
import { connectDB } from "@/lib/db";
import { Page } from "@/lib/models";
import { getSettings } from "@/lib/settings";
import { PROMISES } from "@/lib/site-content";
import { Markdown } from "@/components/ui/markdown";
import { ButtonLink } from "@/components/ui/button";
import { ContactForm } from "@/components/forms/contact-form";
import { Photo } from "@/components/site/photo";
import { Card, Checks, PageHead, WRAP } from "@/components/site/blocks";

async function load(slug: string) {
  await connectDB();
  return Page.findOne({ slug, published: true }).lean();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return { title: p?.title ?? "Page not found" };
}

export default async function StaticPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ topic?: string }> }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();

  if (slug === "about")
    return (
      <main id="main">
        <PageHead crumb="About" title={p.title} text="Internships for everyone in Hudson County, not only four-year students." />
        <div className={`${WRAP} grid items-start gap-10 pb-20 pt-12 min-[900px]:grid-cols-2 min-[900px]:gap-14`}>
          <div>
            <Markdown source={p.body} />
            <h2 className="mb-3 mt-6 text-xl font-bold">What we promise</h2>
            <Checks items={PROMISES.map((x) => `${x.title}: ${x.text}`)} className="mb-6" />
            <ButtonLink href="/p/contact" size="lg">Contact us</ButtonLink>
          </div>
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px]">
            <Photo name="patient-care" alt="Care worker in blue scrubs smiling with an older patient" />
          </div>
        </div>
      </main>
    );

  if (slug === "contact") {
    const [{ topic }, settings] = await Promise.all([searchParams, getSettings()]);
    return (
      <main id="main">
        <PageHead crumb="Contact" title="Contact us" text="Questions, feedback or a problem with a listing? We reply within two business days." />
        <div className={`${WRAP} grid items-start gap-10 pb-20 pt-10 ${settings.supportEmail ? "min-[960px]:grid-cols-[1fr_340px]" : "max-w-[800px]"}`}>
          {settings.supportEmail && <ContactForm topic={topic === "school" ? "I'm a school or training program" : undefined} />}
          <aside className="grid gap-4">
            <Card>
              <Markdown source={p.body} className="[&_h2]:mt-4 [&_h2]:text-lg [&_p]:mb-3 [&_p]:text-[15px]" />
            </Card>
            <Card>
              <h2 className="mb-1 text-[17px] font-bold">Quick answers</h2>
              <p className="text-ink-muted">
                Read the{" "}
                <Link href="/faq" className="font-medium text-sky underline">
                  FAQ
                </Link>{" "}
                for how verification, posting and applying work.
              </p>
            </Card>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main id="main">
      <PageHead crumb={p.title} title={p.title} />
      <div className={`${WRAP} max-w-[800px] pb-20 pt-10`}>
        <p className="text-sm text-ink-muted">Last updated {fmtDate(p.updatedAt, "long")}</p>
        <Markdown source={p.body} className="mt-6" />
      </div>
    </main>
  );
}
