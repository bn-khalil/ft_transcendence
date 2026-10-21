import { Link, useNavigate } from "react-router-dom";
import type { Offer, OfferDto } from "../../Services/Types";
import { Briefcase } from "lucide-react";
import OfferCard from "../../Components/Common/OfferCard";

export interface similarJobsProps {
    similarJobs?: OfferDto[]
}



export default function SimilarJobsSection({similarJobs}:similarJobsProps) {

  return (
    <section className="relative overflow-hidden w-full py-16 max-md:p-4">

        {/* <div className="absolute border-3 -z-50 border-global/12 w-150 h-150 right-0 -top-90 -translate-y-90 -skew-y-40"></div> */}
        <div className="absolute border-2 -z-50 border-global/12 w-150 h-150 -right-5 bottom-0  bottom -skew-y-40"></div>
        <div className="absolute border-2 -z-50 border-global/12 w-150 h-150 right-0 bottom-0 translate-y-130  -translate-x-60  bottom -skew-y-30"></div>

        <div className="md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="max-md:text-md md:text-2xl font-extrabold text-slate-900 tracking-widest">
                    Similar <span className="text-global">Jobs</span>
                </h2>
                <Link
                    to={`/find-jobs`}
                    className="text-global hover:text-global-hover text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                    Show all jobs <span>→</span>
                </Link>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {
            !similarJobs || similarJobs.length != 0 ? (
              similarJobs?.map((job) => (
                  <OfferCard onClick={`/job/${job.id}`} key={job.id} offer={job}/>
              ))
            ):(
              [...Array(8)].map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white p-5 md:p-6 flex items-start gap-4 border border-gray-200"
                >
                  <div className="w-12 h-12 bg-gray-200" />

                  <div className="space-y-2 w-full animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/3 mt-6" />

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <div className="h-6 w-20 bg-gray-200 rounded-full" />
                      <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />
                      <div className="h-6 w-16 bg-gray-200 rounded-full" />
                      <div className="h-6 w-24 bg-gray-200 rounded-full" />
                    </div>
                  </div>
                </div>
              ))
            )
          }


        </div>

      </div>
    </section>
  );
}