import type { OfferList } from "../../Services/Types";
import { ArrowRight, Briefcase, Calendar, Eye, MoreHorizontal, Trash2, Users, X } from "lucide-react";
import { formatLabel } from "../../Sections/OfferSections/ListOffersSection";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

export interface OfferCompanyCardProps {
    offer: OfferList,
    setOpenMenuIndex: any,
    openMenuIndex: number | null,
    handleDelete: any,
    idx: number

}

function OfferCompanyCard({offer, setOpenMenuIndex, openMenuIndex, handleDelete, idx}: OfferCompanyCardProps) {
  const navigate = useNavigate();
  return (
    <div
    onClick={() => navigate(`/company/offers/${offer.offerId}`)}
    className="rounded-md hover:border-global/40 border border-slate-200/80 p-3 hover:shadow-xs hover:bg-global/1 transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 cursor-pointer"
    >
    <div className="flex sm:flex-row sm:items-center gap-3 sm:gap-4 flex-1">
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
                    Posted: {offer.datePosted ? format(new Date(offer.datePosted), 'dd MMM yyyy') : 'NA'}
                </span>
                <ArrowRight className='w-4'/>
                <span>Due: {offer.dueDate ? format(new Date(offer.dueDate), 'dd MMM yyyy') : 'NA'}</span>
            </div>
        </div>
    </div>

    <div className="flex items-center justify-end gap-3 sm:gap-6 pt-3 lg:pt-0 border-t border-slate-100 lg:border-t-0">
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
            {openMenuIndex != idx ? <MoreHorizontal className="w-5 h-5" /> : <X className='w-5 h-5'/> }
        </button>

        {openMenuIndex === idx && (
            <div className="absolute right-0 bottom-full mb-1 z-10 flex flex-col bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuIndex(null);
                    navigate(`/company/offers/${offer.offerId}`);
                }}
                className="flex items-center gap-2 px-4 py-2 font-semibold cursor-pointer hover:bg-global/10 transition-all text-slate-700 text-sm whitespace-nowrap"
            >
                <Eye className="w-4 h-4" />
                View / Edit
            </button>
            <button
                onClick={(e) => handleDelete(e, offer.offerId)}
                className="flex items-center gap-2 px-4 py-2 font-semibold cursor-pointer hover:bg-rose-50 transition-all border-t border-slate-100 text-rose-500 text-sm whitespace-nowrap"
            >
                <Trash2 className="w-4 h-4" />
                Delete
            </button>
            </div>
        )}
        </div>
    </div>
    </div>
  )
}

export default OfferCompanyCard