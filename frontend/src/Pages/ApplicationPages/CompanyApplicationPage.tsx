import { Plus, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ApplicationsCompany, ApplicationsList, Page } from '../../Services/Types';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import useCompanyStore from '../AuthPages/Companystore';
import ApplicationCard from '../../Components/Common/ApplicationCard';

export const formatLabel = (value?: string): string => {
  if (!value) return 'N/A';
  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const getStatusStyle = (status: ApplicationsList['status']) => {
  switch (status) {
    case 'IN_REVIEW':
      return 'text-amber-600 bg-amber-50';
    case 'SHORTLISTED':
      return 'text-global bg-global/10';
    case 'REJECTED':
      return 'text-red-600 bg-red-50';
    case 'HIRED':
      return 'text-green-600 bg-green-50';
    case 'INTERVIEW':
      return 'text-sky-600 bg-sky-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

function CompanyApplicationPage() {
  const [applications, setApplications] = useState<ApplicationsCompany[]>([]);
  const [page, setPage] = useState<Page>();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const company = useCompanyStore((state) => state.company)


  const listAllApplications = async (pageNumber = 0, search = searchTerm, category = statusFilter) => {
    if (!company.id) return;
    try {
      const response = await getApplicationsByCompany(company.id, {
        page: pageNumber,
        size: 7,
        search: search.trim(),
      }, category || undefined);
      if (response && response.status === HttpStatusCode.Ok) {
        setApplications(response.data.content);
        setPage(response.data);
      }
    } catch (error: any) {}
  };

  useEffect(() => {
    listAllApplications(0);
  }, [company.id, searchTerm, statusFilter]);

  const handleNavigatePages = ({ page }: { page: number }) => {
    listAllApplications(page);
  };

  return (
    <div className="p-8 h-[85vh] overflow-y-auto flex flex-col w-full bg-white">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-lg text-slate-900 font-semibold">
          Total Applications: <span className="text-global">{page?.totalItems ?? 0}</span>
        </h1>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 absolute text-gray-400 left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Applicants"
              className="pl-9 pr-4 py-2 border border-slate-200 text-sm focus:outline-none focus:border-global w-full sm:w-64"
            />
          </div>
          <div className="relative flex items-center border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-slate-600 mr-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">All</option>
              <option value="INIT_REVIEW">Initial Review</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="INTERVIEW">Interview</option>
              <option value="HIRED">Hired</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>
      {
        applications ?
    
          applications.length > 0 ? 
            <ApplicationCard applications={applications}/>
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