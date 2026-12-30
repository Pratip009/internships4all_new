import { Brand } from "@/components/layout/brand";
import { PageHead, WRAP } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";
import { Illustration } from "@/components/ui/illustration";

export default function NotFound() {
  return (
    <>
      <div className={`${WRAP} flex h-[72px] items-center`}>
        <Brand />
      </div>
      <main id="main">
        <PageHead title="We can't find that page" text="The link may be old, or the listing may have closed." />
        <div className={`${WRAP} grid items-center gap-10 py-12 md:grid-cols-2`}>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="/internships" size="lg">Find internships</ButtonLink>
            <ButtonLink href="/" size="lg" variant="outline">Go to the home page</ButtonLink>
          </div>
          <Illustration name="wrong-turn" priority className="max-w-[420px] md:justify-self-end" />
        </div>
      </main>
    </>
  );
}
