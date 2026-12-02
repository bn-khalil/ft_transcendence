
import { useNavigate } from 'react-router-dom'
import type {OfferCardProps } from '../../Services/Types'
import Button from './Button'
import { Briefcase, Users } from 'lucide-react'
import { formatLabel } from '../../Sections/OfferSections/ListOffersSection'
import useUserStore from '../../Pages/AuthPages/userStore'

function OfferCard({offer}:OfferCardProps) {
    const user = useUserStore((state) => state.user)
    const navigate = useNavigate();

    const isAuthenticatedUser = Boolean(localStorage.getItem('token') && user?.id && user?.role === 'USER');

    return (
      <div
        className="cursor-pointer w-full border bg-white border-gray-200 p-4 sm:p-5 md:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 hover:shadow-sm hover:bg-[#fffbf9] hover:border-global/35 duration-300 transition-all"
        onClick={() => navigate(isAuthenticatedUser ? `/job/${offer.id}` : `/offer/${offer.id}`)}
      >

        <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-global/5 rounded-sm shadow-xs overflow-hidden flex items-center justify-center">
            {
              offer && offer.companyLogo ?
              <img className='w-full h-full object-cover' src={offer.companyLogo} alt={offer.companyName}/>
              :
              <Briefcase className='text-global'/>
            }
          </div>

          <div className="space-y-2 min-w-0">
            <h3 title={offer.offerTitle} className="font-bold text-sm md:text-base text-gray-900 truncate">
              {offer.offerTitle}
            </h3>
            <p className="text-xs flex items-center gap-x-2 gap-y-1 font-extralight text-gray-500 max-md:text-[10px] min-w-0">
              <span className="truncate">{offer.companyName}</span>
              <span className="bg-black/50 w-1 h-1 rounded-full shrink-0"></span>
              <span className="truncate">{offer.offerCityName}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-semibold max-md:text-[8px] max-md:px-2 rounded-full whitespace-nowrap">
                {formatLabel(offer.offerJobType)}
              </span>
              <div className="border-r h-5 border-gray-200"></div>
              <span className="px-3 py-1 bg-global/5 text-global text-[10px] max-md:text-[8px] max-md:px-2 font-bold rounded-full whitespace-nowrap">
                {formatLabel(offer.offerCategories?.[0])}
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs shrink-0 flex flex-wrap sm:flex-col items-center sm:items-stretch justify-between sm:justify-center gap-3 border-t border-gray-100 pt-3 sm:border-t-0 sm:pt-0">
          <Button value='Apply Now' className='max-md:text-[10px] max-md:px-2'/>
          <div className="flex items-center justify-center gap-1.5 text-slate-700 text-xs 2xl:text-sm font-semibold sm:mt-3">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>{offer.applicationsCount ?? 0}</span>
            <span className="text-slate-500 font-normal">applicants</span>
          </div>
        </div>

      </div>
    )
}

export default OfferCard