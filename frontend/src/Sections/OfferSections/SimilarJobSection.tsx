import { Link, useNavigate } from "react-router-dom";
import type { Offer } from "../../Services/Types";

export interface similarJobsProps {
    similarJobs?: Offer[]
}



export default function SimilarJobsSection({similarJobs}:similarJobsProps) {
  const navigate = useNavigate();

  const navg = (jobId: string) => {
      window.scrollTo({
          top: 0,
          behavior: "smooth",
      });
      navigate(`/job/${jobId}`)
  };
  return (
    <section className="relative overflow-hidden w-full bg-orange-50/50 py-16 max-md:p-4">

        <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 right-0 -top-90 -translate-y-90 -skew-y-40"></div>
        <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 -right-5 bottom-0  bottom -skew-y-40"></div>
        <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 right-0 bottom-0 translate-y-130  -translate-x-60  bottom -skew-y-30"></div>

        <div className="md:w-[75%] xl:w-[65%] 2xl:w-[50%] mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="max-md:text-md md:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Similar Jobs
                </h2>
                <Link
                    to={`/find-jobs`}
                    className="text-global hover:text-global-hover text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                    Show all jobs <span>→</span>
                </Link>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {similarJobs?.map((job) => (
            <div key={job.id} onClick={()=>navg(job.id)} className="bg-white p-5 md:p-6 flex items-start gap-4 border border-slate-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className={`w-12 h-12 shrink-0 text-white font-bold flex items-center justify-center text-lg rounded-none`} >
                {job.offerTitle.charAt(0) || "O"}
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-base md:text-lg text-slate-900">
                {job.offerTitle}
                </h3>
                <p className="text-xs md:text-sm text-slate-500 font-normal">
                company <span className="mx-1">•</span> {job.offerCityName}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full">
                    {job.jobType}
                  </span>
                  <div className="h-4 bg-slate-200 mx-1 hidden sm:block" />
                  {job?.offerCategories?.map((cat, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 border border-global text-global text-xs font-medium rounded-full"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}