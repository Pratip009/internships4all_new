import { Brand } from "@/components/layout/brand";
import { PageHead, WRAP } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <div className={`${WRAP} flex h-[72px] items-center`}>
        <Brand />
      </div>
      <main id="main">
        <PageHead title="We can't find that page" text="The link may be old, or the listing may have closed." />
        <div className={`${WRAP} flex flex-wrap gap-2.5 py-12`}>
          <ButtonLink href="/internships" size="lg">Find internships</ButtonLink>
          <ButtonLink href="/" size="lg" variant="outline">Go to the home page</ButtonLink>
        </div>
      </main>
    </>
  );
}
