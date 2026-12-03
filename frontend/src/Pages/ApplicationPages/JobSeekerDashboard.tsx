import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, CalendarDays, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { getApplicationsByUser } from "../../Services/ApplicationServices";
import type { ApplicationsList, Page } from "../../Services/Types";
import useUserStore from "../AuthPages/userStore";
import { formatLabel, getStatusStyle } from "./CompanyApplicationPage";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function JobSeekerDashboard() {
  const { id: userId, firstname } = useUserStore((state) => state.user);
  const dashboard = useQuery({
    queryKey: ["job-seeker-dashboard", userId],
    enabled: Boolean(userId),
    staleTime: 0,
    queryFn: async () => {
      const [recent, interviews] = await Promise.all([
        getApplicationsByUser(userId, { page: 0, size: 3 }),
        getApplicationsByUser(userId, { page: 0, size: 1 }, "INTERVIEW"),
      ]);
      const applications: Page & { content: ApplicationsList[] } = recent.data;
      const interviewPage: Page = interviews.data;
      return {
        recent: applications.content,
        total: applications.totalItems,
        interviewing: interviewPage.totalItems,
      };
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {firstname ? `Welcome, ${firstname}` : "Your job search"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">Track your job applications and interview progress.</p>

      {dashboard.isPending ? (
        <p role="status" className="mt-6 border border-slate-200 bg-white p-5">
          {userId ? "Loading your activity…" : "Your profile is unavailable. Sign in again to view your activity."}
        </p>
      ) : dashboard.isError ? (
        <div role="alert" className="mt-6 border border-slate-200 bg-white p-5">
          <p>Could not load your application activity.</p>
          <button
            type="button"
            onClick={() => void dashboard.refetch()}
            disabled={dashboard.isFetching}
            className="mt-3 font-semibold text-orange-700 underline underline-offset-4 disabled:opacity-50"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <dl className="mt-7 grid max-w-md grid-cols-2 gap-3 sm:gap-4">
            <div className="relative border border-slate-200 border-t-2 border-t-global bg-white p-4 sm:p-5">
              <dt className="font-semibold text-slate-700">Total applications</dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{dashboard.data.total.toLocaleString()}</dd>
              <FileText aria-hidden="true" className="absolute right-4 bottom-4 hidden size-7 text-global sm:block" strokeWidth={1.5} />
            </div>
            <div className="relative border border-slate-200 border-t-2 border-t-global bg-white p-4 sm:p-5">
              <dt className="font-semibold text-slate-700">In interview</dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{dashboard.data.interviewing.toLocaleString()}</dd>
              <CalendarDays aria-hidden="true" className="absolute right-4 bottom-4 hidden size-7 text-global sm:block" strokeWidth={1.5} />
            </div>
          </dl>

          <section aria-labelledby="recent-applications" className="mt-7 border border-slate-200 bg-white">
            <h2 id="recent-applications" className="border-b border-slate-200 px-4 py-4 text-base font-semibold text-slate-900 sm:px-6">
              Recent applications
            </h2>
            {dashboard.data.recent.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {dashboard.data.recent.map((application) => {
                  const appliedDate = application.appliedDate ? new Date(application.appliedDate) : null;
                  const status = application.status;

                  return (
                    <li key={String(application.applicationId)}>
                      <Link
                        to={`/@me/applications/${application.applicationId}/details`}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors hover:bg-global/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-global sm:grid-cols-[minmax(0,1fr)_auto_7rem_1rem] sm:gap-x-5 sm:px-6"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-orange-50 text-orange-700">
                            {application.companyPhoto ? (
                              <img src={application.companyPhoto} alt="" loading="lazy" className="size-full object-cover" />
                            ) : (
                              <Building2 aria-hidden="true" className="size-5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="break-words font-semibold text-slate-900">{application.offerTitle}</p>
                            <p className="mt-0.5 break-words text-xs text-slate-600">{application.companyName}</p>
                          </div>
                        </div>
                        <span className="col-start-1 row-start-2 pl-13 text-xs tabular-nums text-slate-600 sm:col-auto sm:row-auto sm:pl-0">
                          {appliedDate && !Number.isNaN(appliedDate.getTime()) ? (
                            <time dateTime={appliedDate.toISOString()}>{dateFormat.format(appliedDate)}</time>
                          ) : "Date unavailable"}
                        </span>
                        <span className={`col-start-2 row-start-1 justify-self-start rounded-full px-2.5 py-1 text-xs font-medium sm:col-auto sm:row-auto ${getStatusStyle(status)}`}>
                          {status === "INIT_REVIEW" ? "Submitted" : formatLabel(status)}
                        </span>
                        <ArrowRight aria-hidden="true" className="hidden size-4 text-slate-500 sm:block" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-4 py-8 text-center text-slate-600 sm:px-6">You haven’t applied for any jobs yet.</p>
            )}
            <div className="border-t border-slate-200 px-4 py-4 text-center">
              <Link
                to={dashboard.data.recent.length ? "/@me/applications" : "/jobs"}
                className="inline-flex items-center gap-2 font-semibold text-orange-700 hover:underline underline-offset-4"
              >
                {dashboard.data.recent.length ? "View all applications" : "Find jobs"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default JobSeekerDashboard;
