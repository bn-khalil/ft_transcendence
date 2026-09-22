import { Briefcase, Calendar, ChevronsUpDown, MoreHorizontal, Plus, SearchX, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { OfferList, Page } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getOffersByCompany } from '../../Services/OfferServices';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

function ListCompanyPage() {
    const [offers, setOffers] = useState<OfferList[]>([]);
    const [page, setPage] = useState<Page>();
    const [loading, setLoading] = useState(true);

    const listAllOffers= async (pageNumber = 0) => {
        console.log("hello this")
        try {
            const response = await getOffersByCompany("a30d01d7-b0d7-4ff9-9804-ca410ef7905d", {
                page: pageNumber,
                size: 7
            });
            if (response && response.status == HttpStatusCode.Ok){
                setOffers(response.data.content)
                setPage(response.data)
                setLoading(false)
            }
            console.log(response);
        } catch (error: any) {}
    }
    
    useEffect(()=>{
        listAllOffers(0);
        console.log(loading)
    },[])

    const handleNavigatePages = ({page}: {page: number})=> {
        listAllOffers(page);
    }
  return (
<div className="w-full h-full bg-global/1 p-4 sm:p-6 md:p-8 xl:p-10 2xl:p-12 flex justify-center">
      {/* Max Container for Ultra-Wide / iMac Screens */}
      <div className="w-full 2xl:w-[80%] 3xl:w-[50%] red-400 flex flex-col flex-1 justify-between gap-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div>
            <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-bold tracking-tight text-slate-900">
              Job Listings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your published positions and view live candidate applications.
            </p>
          </div>
          <Link
            to="/company/offer/create"
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 2xl:px-6 2xl:py-3 bg-global text-white text-xs sm:text-sm font-semibold rounded-md shadow-xs hover:bg-[#ea6a0f] transition-all"
          >
            <Plus className="w-4 h-4 2xl:w-5 2xl:h-5" />
            <span>Post a job</span>
          </Link>
        </div>

        {/* Content List Area */}
        <div className="flex-1 flex flex-col gap-3">
          {loading ? (
            /* Skeleton Loading State */
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`skeleton-${idx}`}
                className="w-full bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 2xl:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="h-5 w-48 sm:w-64 bg-slate-200 rounded"></div>
                  <div className="flex gap-2">
                    <div className="h-4 w-20 bg-slate-100 rounded"></div>
                    <div className="h-4 w-24 bg-slate-100 rounded"></div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-7 w-20 bg-slate-200 rounded-full"></div>
                  <div className="h-7 w-20 bg-slate-100 rounded-full"></div>
                  <div className="h-8 w-8 bg-slate-100 rounded-full ml-2"></div>
                </div>
              </div>
            ))
          ) : offers.length === 0 ? (
            /* Empty State */
            <div className="flex-1 min-h-[380px] bg-white border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-8 text-center shadow-xs">
              <div className="w-16 h-16 2xl:w-20 2xl:h-20 bg-orange-50 text-global rounded-full flex items-center justify-center mb-4">
                <SearchX className="w-8 h-8 2xl:w-10 2xl:h-10" />
              </div>
              <h3 className="text-base sm:text-lg 2xl:text-xl font-bold text-slate-800">
                No job postings found
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mt-1 mb-6">
                You haven't posted any jobs yet. Create your first opening to start receiving candidates.
              </p>
              <Link
                to="/company/offer/create"
                className="px-5 py-2.5 bg-global text-white text-xs sm:text-sm font-semibold rounded-md hover:bg-[#ea6a0f] transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job</span>
              </Link>
            </div>
          ) : (
            /* Card List */
            offers.map((offer, idx) => (
              <div
                key={offer.offerId || idx}
                className="group w-full bg-white hover:border-global/40 border border-slate-200/80 rounded-xl p-4 sm:p-5 2xl:p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left Section: Role & Details */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-1">
                  <div className="w-10 h-10 2xl:w-12 2xl:h-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-global shrink-0">
                    <Briefcase className="w-5 h-5 2xl:w-6 2xl:h-6" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800 group-hover:text-global transition-colors">
                        {offer.offerTitle}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                        </span>
                        Live
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs 2xl:text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Posted: {offer.datePosted ? format(new Date(offer.datePosted), 'dd MMM yyyy') : '20 May 2026'}
                      </span>
                      <span>•</span>
                      <span>Due: {offer.dueDate ? format(new Date(offer.dueDate), 'dd MMM yyyy') : '24 Jun 2026'}</span>
                    </div>
                  </div>
                </div>

                {/* Right Section: Badges, Stats & Actions */}
                <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-6 pt-3 lg:pt-0 border-t border-slate-100 lg:border-t-0">
                  <span className="px-3 py-1 rounded-full border border-slate-200 text-slate-700 bg-slate-50 text-xs 2xl:text-sm font-medium">
                    {offer.jobType || 'Fulltime'}
                  </span>

                  <div className="inline-flex items-center gap-1.5 text-slate-700 text-xs 2xl:text-sm font-semibold bg-slate-100/70 px-3 py-1 rounded-md">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>{offer.applications ?? 0}</span>
                    <span className="text-slate-500 font-normal hidden sm:inline">applicants</span>
                  </div>

                  <button 
                    aria-label="Actions"
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination Container */}
        {page && offers && offers.length > 0 && (
          <div className="w-full flex justify-center py-4 shrink-0">
            <PaginationComponent page={page} onSearch={handleNavigatePages} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ListCompanyPage