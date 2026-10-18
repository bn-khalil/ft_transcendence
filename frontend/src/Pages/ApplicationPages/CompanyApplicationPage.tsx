import { Search, SlidersHorizontal } from 'lucide-react';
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
    <div className="p-8 h-screen flex flex-col">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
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

      {/* Main Content Area: Clean Flex Cards */}
      <div className="flex flex-col justify-between flex-1 gap-4 overflow-hidden">
        <div className="flex flex-col gap-3 overflow-y-auto flex-1">
          {applications.map((applicant, idx) => (
            <div
              className="flex flex-wrap items-center justify-between gap-4 p-4 border border-slate-200 bg-white rounded-md hover:border-global/40"
            >
              {/* Left: Avatar, Name & Role */}
              <div className="flex items-center gap-3 min-w-[200px]">
                <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-global/30 bg-global/10 text-global text-xs font-bold shrink-0">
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

              {/* Right: Date, Status Badge & Action Button */}
              <div className="flex flex-wrap items-center gap-6 text-xs">
                <div className="text-slate-500">
                  <span className="block text-[11px] text-gray-400">Applied Date</span>
                  <span className="font-medium text-slate-700">
                    {applicant.appliedDate ? format(applicant.appliedDate, 'MMMM d, yyyy') : 'N/A'}
                  </span>
                </div>

                <span
                  className={`px-3 py-1 rounded-full border font-semibold ${getStatusStyle(
                    applicant.status
                  )}`}
                >
                  {formatLabel(applicant.status)}
                </span>

                <Link
                  to={`/company/application/${applicant.applicationId}/details`}
                  className="px-4 py-2 border rounded-md border-global/30 text-global bg-global/10 font-semibold hover:bg-global hover:text-white transition-colors"
                >
                  See Application
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center">
          {page && applications.length > 0 && (
            <PaginationComponent page={page} onSearch={handleNavigatePages} />
          )}
        </div>
      </div>
    </div>
  );
}

export default CompanyApplicationPage;