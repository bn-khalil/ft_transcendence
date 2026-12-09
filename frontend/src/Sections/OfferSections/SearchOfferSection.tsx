import { ArrowRight, ChevronDown, MapPin, Search } from "lucide-react";
import { useEffect, useRef, type FormEvent } from "react";
import type { City } from "../../Services/Types";

interface SearchOfferSectionProps {
  keyword: string;
  near: string;
  cities: City[];
  profileLocation: string;
  onSearch: (keyword: string, near: string) => void;
}

export default function SearchOfferSection({ keyword, near, cities, profileLocation, onSearch }: SearchOfferSectionProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  const locationInput = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (searchInput.current) searchInput.current.value = keyword;
  }, [keyword]);

  useEffect(() => {
    if (locationInput.current) locationInput.current.value = near;
  }, [near]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSearch(String(form.get("search")).trim(), String(form.get("near")));
  }

  return (
    <section className="relative isolate overflow-hidden rounded-[var(--hp-radius)] border border-[var(--hp-rail-line)] bg-[var(--hp-workspace-rail)] px-4 pb-4 pt-6 sm:px-7 sm:pb-6 sm:pt-8 lg:px-9 lg:pt-10" aria-labelledby="find-jobs-heading">
      <span aria-hidden="true" className="pointer-events-none absolute -right-14 -top-50 -z-10 hidden size-[31rem] rounded-full border border-[var(--hp-rail-line)] md:block" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-22 -top-58 -z-10 hidden size-[35rem] rounded-full border border-[var(--hp-rail-line)] md:block" />
      <h1 id="find-jobs-heading" className="hp-heading border-l-2 border-[var(--hp-rail-accent)] pl-3 text-[clamp(2.4rem,6vw,4rem)] leading-none !text-[var(--hp-rail-ink)] sm:pl-4">
        Find jobs<span className="text-[var(--hp-rail-accent)]">.</span>
      </h1>
      <form role="search" aria-label="Find jobs" onSubmit={submitSearch} className="mt-5 grid gap-2 rounded-xl border border-[var(--hp-line)] bg-[var(--hp-surface)] p-2 sm:mt-7 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] sm:items-center lg:gap-2.5">
        <label className="grid min-w-0 gap-0.5 rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] px-3 pb-1.5 pt-2 text-xs font-semibold focus-within:border-[var(--hp-action)] sm:pl-4">
          Role or skill
          <span className="flex min-w-0 items-center gap-2">
            <Search aria-hidden="true" className="size-4 shrink-0 text-[var(--hp-accent-ink)]" />
            <input ref={searchInput} name="search" type="search" defaultValue={keyword} placeholder="e.g. Product designer" className="min-h-8 min-w-0 flex-1 rounded-sm text-sm text-[var(--hp-ink)] placeholder:text-[var(--hp-muted)]" />
          </span>
        </label>
        <label className="grid min-w-0 gap-0.5 rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] px-3 pb-1.5 pt-2 text-xs font-semibold focus-within:border-[var(--hp-action)] sm:pl-4">
          Prioritize jobs near
          <span className="relative flex min-w-0 items-center gap-2">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-[var(--hp-accent-ink)]" />
            <select ref={locationInput} name="near" defaultValue={near} className="min-h-8 min-w-0 flex-1 appearance-none rounded-sm bg-[var(--hp-canvas)] pr-5 text-sm text-[var(--hp-ink)]">
              {profileLocation && <option value="">{profileLocation} (profile location)</option>}
              <option value="anywhere">Any location</option>
              {cities.map((city) => <option key={city.name} value={city.name}>{city.label}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-[var(--hp-muted)]" />
          </span>
        </label>
        <button type="submit" className="hp-primary min-h-11 justify-center gap-2 sm:h-full sm:px-5">Search jobs <ArrowRight aria-hidden="true" className="size-4" /></button>
      </form>
    </section>
  );
}
