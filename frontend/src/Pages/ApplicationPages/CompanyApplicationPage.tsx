import { Plus, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ApplicationsCompany, ApplicationsList, Page } from '../../Services/Types';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';
import { HttpStatusCode } from 'axios';
import { format } from 'date-fns';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import useDataStore from "../AuthPages/store";

export const formatLabel = (value?: string): string => {
  if (!value) return 'N/A';
  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getStatusStyle = (status: ApplicationsList['status']) => {
  switch (status) {
    case 'IN_REVIEW':
      return 'border-amber-400 text-amber-600 bg-amber-50';
    case 'SHORTLISTED':
      return 'border-global text-global bg-global/10';
    case 'REJECTED':
      return 'border-red-400 text-red-600 bg-red-50';
    case 'HIRED':
      return 'border-green-400 text-green-600 bg-green-50';
    case 'INTERVIEW':
      return 'border-sky-400 text-sky-600 bg-sky-50';
    default:
      return 'border-gray-200 text-gray-600 bg-gray-50';
  }
};

function CompanyApplicationPage() {
  const [applications, setApplications] = useState<ApplicationsCompany[]>([]);
  const [page, setPage] = useState<Page>();
  const company = useDataStore(state=>state.user)

  const listAllApplications = async (pageNumber = 0) => {
    try {
      const response = await getApplicationsByCompany(company.id, {
        page: pageNumber,
        size: 7,
      });
      if (response && response.status === HttpStatusCode.Ok) {
        setApplications(response.data.content);
        setPage(response.data);
      }
    } catch (error: any) {}
  };

  useEffect(() => {
    listAllApplications(0);
  }, []);

  const handleNavigatePages = ({ page }: { page: number }) => {
    listAllApplications(page);
  };

  return (
    <div className="p-8 h-[85vh] overflow-y-auto flex flex-col w-full bg-white">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-lg text-slate-900 font-semibold">
          Total Applications: <span className="text-global">{page?.totalItems ?? 0}</span>
        </h1>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute text-gray-400 left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Applicants"
              className="pl-9 pr-4 py-2 border border-slate-200 text-sm focus:outline-none focus:border-global w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 text-sm font-medium text-slate-900 hover:bg-slate-50">
            <SlidersHorizontal className="w-4 h-4 text-slate-600" />
            <span>Filter</span>
          </button>
        </div>
      </div>
      {
        applications ?
    
          applications.length > 0 ? 
            <div className="flex flex-col gap-3">
            {
              applications.map((applicant) => (
                <div
                  className="flex  w-full items-center justify-between gap-4 p-4 border border-slate-200 bg-white rounded-md hover:bg-global/4 hover:shadow transition-color transition-all"
                >
                  <div className="flex items-center gap-3 min-w-50">
                    <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-global/30 bg-global/10 text-global text-xs font-bold">
                      {applicant.userPhoto ? (
                        <img
                          src={applicant.userPhoto}
                          alt={applicant.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {applicant.username
                            ? applicant.username
                                .split(' ')
                                .map((n: string) => n[0])
                                .slice(0, 2)
                                .join('')
                                .toUpperCase()
                            : 'U'}
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">{applicant.username}</h2>
                      <p className="text-xs text-slate-500">{formatLabel(applicant.offerTitle)}</p>
                    </div>
                  </div>

                  <div className="text-slate-500">
                    <span className="block text-[11px] text-gray-400">Applied Date</span>
                    <span className="font-medium text-slate-700">
                      {applicant.appliedDate ? format(applicant.appliedDate, 'MMMM d, yyyy') : 'N/A'}
                    </span>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full border text-xs font-bold opacity-80 ${getStatusStyle(
                      applicant.status
                    )}`}
                  >
                    {formatLabel(applicant.status)}
                  </span>
                  <Link
                    to={`/company/application/${applicant.applicationId}/details`}
                    className="px-4 py-2 border rounded-md border-global/30 text-global bg-global/10 font-semibold hover:bg-global hover:text-white transition-color transition-all"
                  >
                    See Application
                  </Link>
                </div>
              ))
            }
          </div>
          :
          
            <div className="border border-slate-200 flex flex-col items-center justify-center p-8 text-center shadow-xs">
              <div className="w-16 h-16 2xl:w-20 2xl:h-20 bg-orange-50 text-global rounded-full flex items-center justify-center mb-4">
                <SearchX className="w-8 h-8 2xl:w-10 2xl:h-10" />
              </div>
              <h3 className="text-base sm:text-lg 2xl:text-xl font-bold text-slate-800">
                No job applications found
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mt-1 mb-6">
                You haven't apply for any jobs yet. Create your first opening to start receiving candidates.
              </p>
              <Link
                to="/company/offer/create"
                className="px-5 py-2.5 bg-global text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job</span>
              </Link>
            </div>

          :(
            <div className="flex flex-col w-full items-center justify-between gap-3">
            {
              Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex  w-full items-center justify-between gap-4 p-4 border border-slate-200 bg-white rounded-md animate-pulse"
                >
                  <div className="flex items-center gap-3 min-w-50">
                    <div className="w-10 h-10 rounded-full bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-32 bg-slate-200 rounded" />
                      <div className="h-2.5 w-24 bg-slate-200 rounded" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2.5 w-16 bg-slate-200 rounded" />
                    <div className="h-3.5 w-24 bg-slate-200 rounded" />
                  </div>
                  <div className="h-8 w-24 bg-slate-200 rounded-full" />
                  <div className="h-9 w-32 bg-slate-200 rounded-md" />
                </div>
              ))
            }

          </div>
        )
      }
        <div className="flex justify-center mt-10">
          {page && applications.length > 0 && (
            <PaginationComponent page={page} onSearch={handleNavigatePages} />
          )}
        </div>

    </div>
  );
}

export default CompanyApplicationPage;