import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { CategorySection } from "./CategorySection";
import { usePublicOpenings } from "./usePublicOpenings";
import OfferCard from "../../Components/Common/OfferCard";
import OfferCardLoading from "../../Components/Loadings/OfferCardLoading";

export function PublicOfferSection() {
  const [category, setCategory] = useState<string | null>(null);
  const openings = usePublicOpenings(category);
  const board = category ? `/find-jobs?${new URLSearchParams({ category })}` : "/find-jobs";

  return (
    <section id="openings" aria-labelledby="openings-heading" className="border-y border-[var(--hp-line)] bg-[var(--hp-surface)]">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="openings-heading" className="hp-heading text-3xl sm:text-4xl">Latest job openings</h2>
          <Link to={board} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--hp-accent-ink)] hover:underline">
            {category ? "View category" : "View job board"} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <CategorySection selected={category} onSelect={setCategory} />
        {openings.data && (
          <p role="status" className="sr-only">{openings.data.length} job openings shown.</p>
        )}

        <div className="mt-6 overflow-hidden rounded-[var(--hp-radius)] border border-[var(--hp-line)]">
          {openings.isPending && (
            <div role="status" className="divide-y divide-[var(--hp-line)] sm:grid sm:grid-cols-2 sm:divide-y-0">
              <span className="sr-only">Loading job openings</span>
              {Array.from({ length: 2 }, (_, index) => <OfferCardLoading key={index} />)}
            </div>
          )}

          {openings.isError && (
            <div className="flex flex-wrap items-center gap-4 py-5">
              <p role="alert" className="text-sm text-[var(--hp-muted)]">Job openings couldn’t be loaded.</p>
              <button type="button" className="hp-secondary" disabled={openings.isFetching} onClick={() => void openings.refetch()}>Try again</button>
            </div>
          )}

          {openings.data?.length === 0 && (
            <p className="py-6 text-[var(--hp-muted)]">
              {category ? "There are no openings in this category." : "There are no openings to display right now."}
            </p>
          )}

          <ul className="divide-y divide-[var(--hp-line)] sm:grid sm:grid-cols-2 sm:divide-y-0 sm:[&>li:nth-child(even)]:border-l sm:[&>li:nth-child(n+3)]:border-t [&>li]:border-[var(--hp-line)]">
            {openings.data?.map((offer) => (
              <li key={offer.id}>
                <OfferCard offer={offer} from={board} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
