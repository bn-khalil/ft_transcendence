import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import careerStudio from "../../assets/career-studio.webp";
import careerStudioSmall from "../../assets/career-studio-small.webp";
import { IntroSection } from "../../Sections/PublicSections/IntroSection";
import { PublicOfferSection } from "../../Sections/PublicSections/PublicOfferSection";
import { usePublicOpenings } from "../../Sections/PublicSections/usePublicOpenings";
import "./landing.css";

const shortcuts = [
  { label: "Remote", query: "type=REMOTE" },
  { label: "Design", query: "category=DESIGN" },
  { label: "Technology", query: "category=TECHNOLOGY" },
];

function OpeningSpotlight() {
  const { data, isPending } = usePublicOpenings();
  const [now] = useState(() => Date.now());
  const opening = data?.find((offer) => !offer.offerEndsAt || new Date(offer.offerEndsAt).getTime() >= now);

  return (
    <aside aria-label="From the job board" className="hp-landing-spotlight">
      <img
        src={careerStudio}
        srcSet={`${careerStudioSmall} 720w, ${careerStudio} 1280w`}
        sizes="(min-width: 1280px) 585px, (min-width: 768px) 45vw, 92vw"
        alt=""
        width={1280}
        height={853}
        className="hp-landing-photo"
      />
      {isPending ? (
        <div role="status" className="hp-spotlight-link">
          <span className="sr-only">Loading an opening</span>
          <span className="hp-skeleton size-10 shrink-0" aria-hidden="true" />
          <span aria-hidden="true" className="min-w-0 flex-1 space-y-2">
            <span className="hp-skeleton block h-3 w-20" />
            <span className="hp-skeleton block h-4 w-4/5" />
          </span>
        </div>
      ) : opening ? (
        <Link to={`/offer/${opening.id}`} state={{ listing: opening }} className="hp-spotlight-link group">
          <span className="hp-spotlight-icon">
            {opening.companyLogo ? <img src={opening.companyLogo} alt="" className="size-full object-cover" /> : <BriefcaseBusiness size={18} aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-[var(--hp-accent-ink)]">Featured opening</span>
            <span className="mt-0.5 block break-words font-bold text-[var(--hp-ink)] group-hover:underline">{opening.offerTitle}</span>
            {(opening.companyName || opening.offerCityName) && <span className="mt-0.5 block break-words text-sm text-[var(--hp-muted)]">
              {[opening.companyName, opening.offerCityName].filter(Boolean).join(" · ")}
            </span>}
          </span>
          <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-[var(--hp-accent-ink)]" />
        </Link>
      ) : (
        <Link to="/find-jobs" className="hp-spotlight-link group">
          <span className="hp-spotlight-icon"><BriefcaseBusiness size={18} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 font-bold group-hover:underline">Explore the job board</span>
          <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-[var(--hp-accent-ink)]" />
        </Link>
      )}
    </aside>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  function searchJobs(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = String(new FormData(event.currentTarget).get("q")).trim();
    navigate(keyword ? `/find-jobs?${new URLSearchParams({ q: keyword })}` : "/find-jobs");
  }

  return (
    <div className="hp-landing">
      <section className="hp-landing-hero" aria-labelledby="career-heading">
        <div className="min-w-0">
          <h1 id="career-heading" className="hp-landing-title">
            Find your <span>next move.</span>
          </h1>
          <p className="hp-landing-summary">
            Find roles that fit and keep track of every step from application to interview.
          </p>
          <form role="search" aria-label="Search jobs" action="/find-jobs" onSubmit={searchJobs} className="hp-landing-search">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 pl-2.5 sm:pl-3">
              <Search aria-hidden="true" className="size-5 shrink-0 text-[var(--hp-accent-ink)]" />
              <span className="sr-only">Role or skill</span>
              <input name="q" type="search" placeholder="Search roles or skills" className="min-h-11 w-full min-w-0 rounded text-sm text-[var(--hp-ink)] placeholder:text-[var(--hp-muted)] sm:text-base" />
            </label>
            <button type="submit" className="hp-primary min-h-11 shrink-0 sm:px-5">
              <span className="sm:hidden">Search</span><span className="hidden sm:inline">Search jobs</span>
              <ArrowRight size={17} aria-hidden="true" className="hidden min-[375px]:block" />
            </button>
          </form>
          <nav aria-label="Quick job searches" className="mt-4 flex max-w-lg flex-wrap items-center gap-2">
            {shortcuts.map(({label, query}) => (
              <Link key={label} to={`/find-jobs?${query}`} className="hp-landing-shortcut">
                {label} <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
        <OpeningSpotlight />
      </section>

      <PublicOfferSection />
      <IntroSection />
    </div>
  );
}
