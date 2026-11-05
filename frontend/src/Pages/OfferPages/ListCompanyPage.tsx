import { ArrowLeft, ArrowRight, Briefcase, Calendar, ChevronsUpDown, MoreHorizontal, Plus, SearchX, Trash2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { OfferList, Page } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { deleteOffer, getOffersByCompany } from '../../Services/OfferServices';
import { format } from 'date-fns';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { formatLabel } from '../../Sections/OfferSections/ListOffersSection';
import useCompanyStore from '../AuthPages/Companystore';
import { useMessage } from '../../context/MessageContext';

function ListCompanyPage() {
    const [offers, setOffers] = useState<OfferList[]>([]);
    const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
    const [page, setPage] = useState<Page>();
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const company = useCompanyStore((state) => state.company)
    const message = useMessage();
    

    const handleDelete = async (e: React.MouseEvent, offerId: string) => {
        e.stopPropagation();

        try {
            const response = await deleteOffer(offerId);
            if (response && response.status == HttpStatusCode.Ok) {
                setOffers(offers.filter((o) => o.offerId !== offerId));
                setOpenMenuIndex(null);
                navigate("/company/offers");
            }
        } catch (error: any) {
          const errorMsg: string = error?.message || 'Failed to Delete offer. Please try again.'
          message.showMessage("error", errorMsg, "Delete Failed")
        }
    }


    const listAllOffers= async (pageNumber = 0) => {
        try {
            const response = await getOffersByCompany(company.id, {
                page: pageNumber,
                size: 7
            });
            if (response && response.status == HttpStatusCode.Ok){
                setOffers(response.data.content)
                setPage(response.data)
                setLoading(false)
            }

        } catch (error: any) {
          const errorMsg: string = error?.message || 'Failed to load offers. Please try again.'
          message.showMessage("error", errorMsg, "Loading Failed")
        }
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
      <div className="w-full 2xl:max-w-[70%] 3xl:max-w-[80%] h-full flex flex-col gap-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-bold tracking-wider text-slate-900">
              Offer Listings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 tracking-wider">
              Manage your published positions and view live candidate applications.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {loading ? (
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
            <div className="flex-1 min-h-[380px] bg-white border border-dashed border-slate-300  flex flex-col items-center justify-center p-8 text-center shadow-xs">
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
                className="px-5 py-2.5 bg-global text-white text-xs sm:text-sm font-semibold  transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job</span>
              </Link>
            </div>
          ) : (
            offers.map((offer, idx) => (
              <div
                key={idx}
                onClick={()=>navigate("")}
                className="group cursor-pointer w-full bg-white hover:border-global/40 border border-slate-200/80 p-4 sm:p-5 2xl:p-6 hover:shadow-xs hover:bg-global/1 transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left Section: Role & Details */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-1">
                  <div className="w-10 h-10 2xl:w-12 2xl:h-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-global shrink-0">
                    <Briefcase className="w-5 h-5 2xl:w-6 2xl:h-6" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800  transition-colors">
                        {offer.offerTitle}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs 2xl:text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Posted: {offer.datePosted ? format(new Date(offer.datePosted), 'dd MMM yyyy') : '20 May 2026'}
                      </span>
                      <ArrowRight className='w-4'/>
                      <span>Due: {offer.dueDate ? format(new Date(offer.dueDate), 'dd MMM yyyy') : '24 Jun 2026'}</span>
                    </div>
                  </div>
                </div>

                {/* Right Section: Badges, Stats & Actions */}
                <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-6 pt-3 lg:pt-0 border-t border-slate-100 lg:border-t-0">
                  <span className="px-3 py-1 rounded-full text-global bg-global/5 text-xs 2xl:text-sm font-medium">
                    {formatLabel(offer.jobType) || 'Fulltime'}
                  </span>

                  <div className="inline-flex items-center gap-1.5 text-slate-700 text-xs 2xl:text-sm font-semibold bg-slate-100/70 px-3 py-1 rounded-md">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>{offer.applications ?? 0}</span>
                    <span className="text-slate-500 font-normal hidden sm:inline">applicants</span>
                  </div>
                  <div className="relative cursor-pointer">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuIndex(openMenuIndex === idx ? null : idx);
                      }}
                      className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>

                    {openMenuIndex === idx && (
                      <div className="absolute right-0 -top-[140%] z-10">
                        <button
                          onClick={(e) => handleDelete(e, offer.offerId)}
                          className="flex items-center gap-2 px-4 py-2 cursor-pointer hover:bg-rose-50 hover:border-rose-300 transition-all bg-white border border-slate-200 rounded-lg -shadow-lg text-red-500 text-sm whitespace-nowrap"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete offer
                        </button>
                      </div>
                    )}
                  </div>


                </div>
              </div>
            ))
          )}
        </div>

        {page && offers && offers.length > 0 && (
          <div className="w-full flex justify-center py-4">
            <PaginationComponent page={page} onSearch={handleNavigatePages} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ListCompanyPage