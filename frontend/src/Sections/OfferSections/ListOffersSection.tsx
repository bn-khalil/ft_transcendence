import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ListFilter, MapPin, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Checkbox from "../../Components/Common/Checkbox";
import OfferCard from "../../Components/Common/OfferCard";
import OfferCardLoading from "../../Components/Loadings/OfferCardLoading";
import { jobTypes, listCategories } from "../../constants/Filters";
import { offersList } from "../../Services/OfferServices";
import { formatLabel } from "../../utils/formatOfferLabel";
import type { searchQueries } from "../../Services/Types";

type FilterName = "categories" | "jobTypes";

const filterGroups = [
  { name: "jobTypes", label: "Employment type", options: jobTypes },
  { name: "categories", label: "Category", options: listCategories },
] as const;

function ListOffersSection({ search, rankedCity, onSearch, onReset }: {
  search: searchQueries;
  rankedCity?: string;
  onSearch: (queries: searchQueries) => void;
  onReset: () => void;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const result = useQuery({
    queryKey: ["job-search", search],
    queryFn: async () => (await offersList(search)).data,
  });
  const active = filterGroups.flatMap(({ name }) => (search[name] ?? []).map((value) => ({ name, value })));
  const page = result.data;
  const offers = page?.content;
  const rangeStart = page && page.currentPage * page.pageSize + 1;
  const rangeEnd = page && offers && page.currentPage * page.pageSize + offers.length;

  function toggleFilter(filter: FilterName, value: string) {
    const values = search[filter] ?? [];
    onSearch({
      [filter]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value],
      page: 0,
    });
  }

  function clearFilters() {
    onSearch({ jobTypes: [], categories: [], page: 0 });
  }

  function goToPage(page: number) {
    onSearch({ page });
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <section className="grid gap-x-8 gap-y-3 pt-6 md:grid-cols-[12rem_minmax(0,1fr)] md:items-start lg:grid-cols-[14.5rem_minmax(0,1fr)]" aria-label="Job search results">
      <div className="min-w-0 md:col-start-1 lg:sticky lg:top-20">
        <button
          type="button"
          className="hp-secondary min-h-11 w-full justify-between gap-3 md:hidden"
          aria-expanded={filtersOpen}
          aria-controls="job-search-filters"
          onClick={() => setFiltersOpen((value) => !value)}
        >
          <span className="inline-flex items-center gap-2"><ListFilter aria-hidden="true" className="size-4" /> {filtersOpen ? "Hide filters" : "Filter jobs"}</span>
          {active.length > 0 && <span className="rounded bg-[var(--hp-accent-wash)] px-2 py-0.5 text-xs text-[var(--hp-accent-ink)]">{active.length} selected</span>}
        </button>
        <aside id="job-search-filters" aria-label="Job filters" className={`hp-panel mt-2 divide-y divide-[var(--hp-line)] px-4 md:mt-0 md:block lg:px-4 ${filtersOpen ? "block" : "hidden"}`}>
          <header className="flex items-center justify-between gap-2 py-4">
            <h2 className="hp-heading inline-flex items-center gap-2 text-lg"><SlidersHorizontal aria-hidden="true" className="size-4 text-[var(--hp-accent-ink)]" /> Filters</h2>
            {active.length > 0 && <button onClick={clearFilters} type="button" className="min-h-8 rounded text-xs font-semibold text-[var(--hp-accent-ink)] underline-offset-2 hover:underline">Clear all</button>}
          </header>
          {filterGroups.map(({ name, label, options }) => (
            <div key={name} className="py-4">
              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-bold">{label}</legend>
                {options.map((value) => (
                  <div key={value} className={`flex min-h-9 items-stretch rounded-md px-2 text-[var(--hp-ink)] transition-colors hover:bg-[var(--hp-canvas)] [&>label]:w-full ${search[name]?.includes(value) ? "bg-[var(--hp-accent-wash)]" : ""}`}>
                    <Checkbox word={value} checked={search[name]?.includes(value) ?? false} onChange={() => toggleFilter(name, value)}>
                      {formatLabel(value)}
                    </Checkbox>
                  </div>
                ))}
              </fieldset>
            </div>
          ))}
        </aside>
      </div>
      <div className="min-w-0">
        <header className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 ref={resultsHeading} tabIndex={-1} className="hp-heading scroll-mt-24 text-2xl">
              {search.searchKey ? <>Results for “{search.searchKey}”</> : "Job listings"}
            </h2>
            {rankedCity && <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[var(--hp-muted)]"><MapPin aria-hidden="true" className="size-3.5 shrink-0" /> Prioritizing roles near {rankedCity}</p>}
          </div>
          <p role="status" className="text-sm leading-6 tabular-nums text-[var(--hp-muted)]">
            {page && offers?.length ? (
              <><strong className="font-semibold text-[var(--hp-ink)]">{rangeStart?.toLocaleString()}–{rangeEnd?.toLocaleString()}</strong> of {page.totalItems.toLocaleString()} {page.totalItems === 1 ? "role" : "roles"}</>
            ) : page?.totalItems === 0 ? "0 roles" : ""}
          </p>
        </header>
        {active.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2" aria-label="Selected filters">
            {active.map(({ name, value }) => (
              <li key={`${name}-${value}`}>
                <button type="button" onClick={() => toggleFilter(name, value)} aria-label={`Remove ${formatLabel(value)} filter`} className="inline-flex min-h-9 items-center gap-2 rounded border border-[var(--hp-line)] bg-[var(--hp-surface)] px-2.5 text-xs font-semibold hover:bg-[var(--hp-accent-wash)]">
                  {formatLabel(value)} <X aria-hidden="true" className="size-3 text-[var(--hp-muted)]" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="hp-panel job-results-sheet overflow-clip" aria-busy={result.isPending}>
          {result.isPending ? (
            <div role="status" className="divide-y divide-[var(--hp-line)]">
              <span className="sr-only">Loading open positions</span>
              {Array.from({ length: 4 }, (_, index) => <OfferCardLoading key={index} />)}
            </div>
          ) : result.isError ? (
            <div role="alert" className="px-5 py-9 text-center">
              <p className="font-semibold">We couldn’t load open positions.</p>
              <button type="button" onClick={() => void result.refetch()} className="hp-secondary mt-4" disabled={result.isFetching}>Try again</button>
            </div>
          ) : offers?.length ? (
            <>
              <div aria-hidden="true" className="job-results-columns border-b border-[var(--hp-line)] bg-[var(--hp-canvas)] px-4 py-3 text-xs font-semibold text-[var(--hp-muted)] sm:px-5">
                <span>Role</span><span>Employment</span><span>Deadline</span>
              </div>
              <ul className="divide-y divide-[var(--hp-line)]">
                {offers.map((offer) => <li key={offer.id}><OfferCard offer={offer} structured /></li>)}
              </ul>
            </>
          ) : (
            <div className="px-5 py-10 text-center">
              <SearchX aria-hidden="true" className="mx-auto mb-3 size-6 text-[var(--hp-accent-ink)]" />
              <h3 className="hp-heading text-xl">{page?.totalItems ? "No results on this page" : page?.currentPage || search.searchKey || active.length ? "No matching jobs" : "No jobs to display yet"}</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--hp-muted)]">
                {page?.totalItems ? "Return to the first page to keep browsing." : search.searchKey || active.length ? "Try another role or skill, or clear your search." : "New listings will appear here as companies publish them."}
              </p>
              {page?.totalItems ? (
                <button type="button" onClick={() => goToPage(0)} className="hp-secondary mt-4">Go to first page</button>
              ) : (search.searchKey || active.length > 0) && (
                <button type="button" onClick={onReset} className="hp-secondary mt-4">Reset search</button>
              )}
            </div>
          )}
        </div>
        {page && page.totalPages > 1 && !!offers?.length && (
          <nav aria-label="Job results pages" className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--hp-line)] pt-4">
            <button type="button" disabled={!page.hasPrevious} onClick={() => goToPage(page.currentPage - 1)} className="hp-secondary gap-1.5">
              <ChevronLeft aria-hidden="true" className="size-4" /> Previous
            </button>
            <p className="text-center text-xs tabular-nums text-[var(--hp-muted)]">Page {page.currentPage + 1} of {page.totalPages}</p>
            <button type="button" disabled={!page.hasNext} onClick={() => goToPage(page.currentPage + 1)} className="hp-secondary gap-1.5">
              Next <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}

export default ListOffersSection;
