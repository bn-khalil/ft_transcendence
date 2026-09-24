
import { useNavigate } from 'react-router-dom'
import type { Offer, OfferDto } from '../../Services/Types'
import Button from './Button'
import useDataStore from '../../Pages/AuthPages/store'
import { Briefcase } from 'lucide-react'

export interface OfferCardProps{
  onClick: any,
  offer:OfferDto
}



function OfferCard({offer, onClick}:OfferCardProps) {
  const user = useDataStore(state=>state)
  const navigate = useNavigate();

  return (
    <div className="cursor-pointer w-full border bg-white border-gray-200 p-5 md:p-6 flex justify-between gap-6 hover:shadow-md hover:border hover:bg-global/2 duration-400 hover:border-global/40 transition-all" onClick={() => user ? navigate(`/job/${offer.id}`) : navigate(`/offer/${offer.id}`)}>
      
      <div className="flex items-start gap-4">
        {/* <div className={`w-12 h-12 max-md:w-6 max-md:h-6 text-white font-bold rounded-none flex items-center justify-center text-sm`}>
          {offer.companyId}
        </div> */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-global/5 rounded-sm shadow-sm text-center flex items-center justify-center">
          <Briefcase className='text-global'/>
        </div>

        <div className="space-y-2 ">
          <h3 className="font-bold text-lg text-gray-900 max-md:text-sm">{offer.offerTitle}</h3>
          <p className="text-xs font-extralight text-gray-500 max-md:text-[10px]">
            {offer.companyName}  <span className="text-gray-300 mx-1">•</span>  {offer.offerCityName}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <div className="border-r border-gray-200 pr-2 py-1">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-semibold max-md:text-[8px] max-md:px- rounded-full">
                {offer.offerJobType}
              </span>
            </div>
            <span className="px-3 py-1 bg-global/5 text-global text-[10px] max-md:text-[8px] max-md:px-2 font-bold rounded-full">
              {offer.offerCategories[0]}
            </span>
          </div>
        </div>
      </div>

      <div className="text-xs">
        <Button value='Apply Now' className='max-md:text-[10px] max-md:px-2'/>
        <p className="pt-2 tracking-wider max-md:text-[10px]">
          <span className='mr-1 text-black max-md:text-[10px]'>{offer.applicationsCount}</span>
            Applayed
        </p>
      </div>

    </div>
  )
}

export default OfferCard