
import { useNavigate } from 'react-router-dom'
import type {OfferCardProps } from '../../Services/Types'
import Button from './Button'
import { Briefcase, Users } from 'lucide-react'
import { formatLabel } from '../../Sections/OfferSections/ListOffersSection'
import useUserStore from '../../Pages/AuthPages/userStore'



function OfferCard({offer}:OfferCardProps) {
 const user = useUserStore((state) => state.user)
  const navigate = useNavigate();

  return (
    <div className="cursor-pointer w-full border bg-white border-gray-200 p-5 md:p-6 flex justify-between gap-6 hover:shadow-md hover:border hover:bg-[#fffbf9] duration-400 hover:border-global/35 transition-all" onClick={() => user ? navigate(`/job/${offer.id}`) : navigate(`/offer/${offer.id}`)}>
      
      <div className="flex items-start gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-global/5 rounded-sm shadow-sm text-center flex items-center justify-center">
          {
            offer && offer.companyLogo ? 
            <img className='w-full h-full shadow-sm' src={offer.companyLogo} alt={offer.companyName}/>
            :
            <Briefcase className='text-global'/>
          }
        </div>

        <div className="space-y-2 ">
          <h3 className="font-bold text-md text-gray-900 max-md:text-sm">{offer.offerTitle}</h3>
          <p className="text-xs flex items-center gap-2 font-extralight text-gray-500 max-md:text-[10px]">
            {offer.companyName}  <div className="bg-black/50 w-1 h-1 rounded-full"></div>  {offer.offerCityName}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <div className="border-r border-gray-200 pr-2 py-1">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-semibold max-md:text-[8px] max-md:px- rounded-full">
                {formatLabel(offer.offerJobType)}
              </span>
            </div>
            <span className="px-3 py-1 bg-global/5 text-global text-[10px] max-md:text-[8px] max-md:px-2 font-bold rounded-full">
              {formatLabel(offer.offerCategories[0])}
            </span>
          </div>
        </div>
      </div>

      <div className="text-xs flex flex-col">
        <Button value='Apply Now' className='max-md:text-[10px] max-md:px-2'/>
          <div className="flex items-center justify-center gap-1.5 text-slate-700 text-xs 2xl:text-sm font-semibold mt-3">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>{offer.applicationsCount ?? 0}</span>
            <span className="text-slate-500 font-normal hidden sm:inline">applicants</span>
          </div>
      </div>

    </div>
  )
}

export default OfferCard