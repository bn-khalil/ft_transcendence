import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import OfferCard from "../../Components/Common/OfferCard";
import OfferCardLoading from "../../Components/Loadings/OfferCardLoading";
import type { OfferDto } from "../../Services/Types";

interface SimilarJobsProps {
  similarJobs?: OfferDto[];
  backToJobs: string;
}

export default function SimilarJobsSection({ similarJobs, backToJobs }: SimilarJobsProps) {
  if (similarJobs?.length === 0) return null;

  return (
    <section id="job-similar" tabIndex={-1} className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-8 sm:px-8 sm:py-10" aria-labelledby="similar-jobs-heading">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="similar-jobs-heading" className="hp-heading text-xl sm:text-2xl">Similar jobs</h2>
        <Link to={backToJobs} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
          Return to job search <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </header>
      <div className="grid auto-rows-fr gap-3 lg:grid-cols-2" aria-busy={!similarJobs}>
        {similarJobs ? similarJobs.map((job) => (
          <div className="hp-panel min-w-0" key={job.id}><OfferCard offer={job} from={backToJobs} /></div>
        )) : Array.from({ length: 2 }, (_, index) => <div className="hp-panel" key={index}><OfferCardLoading /></div>)}
      </div>
    </section>
  );
}
