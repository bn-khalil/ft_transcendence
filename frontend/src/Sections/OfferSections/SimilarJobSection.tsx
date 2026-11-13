import { Link } from "react-router-dom";
import type { OfferDto } from "../../Services/Types";
import OfferCard from "../../Components/Common/OfferCard";
import OfferCardLoading from "../../Components/Loadings/OfferCardLoading";

export interface similarJobsProps {
    similarJobs?: any[],
    effectDisplay?: boolean,
    className?: any
}

export default function SimilarJobsSection({similarJobs, effectDisplay = false, className}:similarJobsProps) {

  return (
    <section className="relative overflow-hidden w-full py-16 max-md:p-4">
        {
          effectDisplay?
            <>
              <div className="absolute border-2 -z-50 border-global/12 w-150 h-150 -right-5 bottom-0  bottom -skew-y-40"></div>
              <div className="absolute border-2 -z-50 border-global/12 w-150 h-150 right-0 bottom-0 translate-y-130  -translate-x-60  bottom -skew-y-30"></div>
            </>
          :<></>

        }
        <div className={`${className} mx-auto space-y-8`}>
          <div className="flex items-center justify-between">
              <h2 className="max-md:text-md md:text-2xl font-extrabold text-slate-900 tracking-widest">
                  Similar <span className="text-global">Jobs</span>
              </h2>
              <Link to={`/find-jobs`} className="text-global hover:text-global-hover text-sm font-semibold inline-flex items-center gap-2 transition-colors">
                  Show all jobs <span>→</span>
              </Link>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
            {
              !similarJobs || similarJobs.length != 0 ? (
                similarJobs?.map((job) => (
                    <OfferCard onClick={`/job/${job.id}`} key={job.id} offer={job}/>
                ))
              ):(
                [...Array(8)].map((_, idx) => (
                  <OfferCardLoading key={idx}/>
                ))
              )
            }
          </div>
        </div>
    </section>
  );
}