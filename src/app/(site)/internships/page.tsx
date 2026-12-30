import type { Metadata } from "next";
import { Suspense } from "react";
import { searchInternships, type SearchParams } from "@/lib/queries/internships";
import { getTaxonomy } from "@/lib/taxonomy";
import { getCurrentUser } from "@/lib/session";
import { studentMatcher } from "@/lib/queries/match-context";
import { CardGrid, InternshipCard } from "@/components/internship-card";
import { PageHead, WRAP } from "@/components/site/blocks";
import { InternshipFilters, SortSelect } from "@/components/internship-filters";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { SearchSuggest } from "@/components/search-suggest";
import { SaveSearchButton } from "@/components/save-search-button";

export const metadata: Metadata = { title: "Browse internships", description: "Search paid, remote and on-site internships from verified companies." };

export default async function InternshipsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const [{ items, total, page, pages }, categories, industries, locations, user] = await Promise.all([
    searchInternships(sp),
    getTaxonomy("category"),
    getTaxonomy("industry"),
    getTaxonomy("location"),
    getCurrentUser(),
  ]);
  const isStudent = user?.role === "student";
  const { saved, match } = await studentMatcher(isStudent ? user!.id : null);
  const q = typeof sp.q === "string" ? sp.q : "";

  return (
    <main id="main">
      <PageHead crumb="Find internships" title="Find internships" text="Internships, externships and first jobs in Jersey City, Hudson County and Newark. Pay is shown in US dollars per hour." />
      <div className={`${WRAP} pb-20 pt-9`}>
      <form className="flex gap-2.5" role="search" action="/internships">
        {Object.entries(sp).map(([k, v]) =>
          k === "q" || k === "page" ? null : (Array.isArray(v) ? v : [v]).map((x, i) => x && <input key={k + i} type="hidden" name={k} value={x} />),
        )}
        <div className="flex h-12 flex-1 items-center rounded-field border border-line bg-paper-raised px-3.5 focus-within:border-sky focus-within:ring-2 focus-within:ring-sky/20">
          <SearchSuggest defaultValue={q} placeholder="Search by role, skill or company" inputClassName="h-11" />
        </div>
        <button className={buttonClass("primary", "lg")}>Search</button>
      </form>

      <div className="mt-7 grid gap-8 lg:grid-cols-[280px_1fr]">
        <Suspense>
          <InternshipFilters categories={categories} industries={industries} locations={locations} />
        </Suspense>
        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px] text-ink-muted">
              <span className="font-semibold text-ink">{total.toLocaleString("en-US")}</span> {total === 1 ? "role" : "roles"}
              {q && (
                <>
                  {" "}
                  for “<span className="text-ink">{q}</span>”
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              {total > 0 && (isStudent || !user) && <SaveSearchButton signedIn={isStudent} />}
              <Suspense>
                <SortSelect />
              </Suspense>
            </div>
          </div>
          {items.length ? (
            <CardGrid>
              {items.map((i) => (
                <InternshipCard key={String(i._id)} item={i} saved={saved.has(String(i._id))} signedInStudent={isStudent} match={isStudent ? match(i) : undefined} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState
              art="empty-search"
              title="No roles match these filters"
              body="Remove a filter or two, or search for a broader skill. Or set an alert and we'll email you when a match is posted."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {(isStudent || !user) && <SaveSearchButton signedIn={isStudent} />}
                  <ButtonLink href="/internships" variant="outline" size="sm">
                    Clear all filters
                  </ButtonLink>
                </div>
              }
            />
          )}
          <Pagination page={page} pages={pages} basePath="/internships" params={sp} />
        </section>
      </div>
      </div>
    </main>
  );
}
