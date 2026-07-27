import type { Job } from '../../Sections/OfferSections/ListOffersSection'
import Button from './Button'

function OfferCard({offer}:{offer:Job}) {
  return (
<div className="cursor-pointer w-full border border-gray-200 p-5 md:p-6 flex   justify-between gap-6 hover:shadow-md transition-all">
      
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 max-md:w-6 max-md:h-6 text-white font-bold rounded-none flex items-center justify-center shrink-0 text-sm`}>
          {offer.logoText}
        </div>

        <div className="space-y-2 ">
          <h3 className="font-bold text-lg text-gray-900 max-md:text-sm">{offer.title}</h3>
          <p className="text-xs text-gray-500 max-md:text-[10px]">
            {offer.company} <span className="text-gray-300 mx-1">•</span> {offer.location}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <div className="border-r border-gray-200 pr-2 py-1">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold max-md:text-[8px] max-md:px- rounded-full">
                {offer.tags[0]}
              </span>
            </div>
            <span className="px-3 py-1 border border-global text-global text-xs max-md:text-[8px] max-md:px-2 font-bold rounded-full">
              {offer.tags[1]}
            </span>
            <span className="px-3 py-1 border border-global text-global text-xs max-md:text-[8px] max-md:px-2 font-bold rounded-full">
              {offer.tags[2]}
            </span>
          </div>
        </div>
      </div>

      <div className="text-xs">
        <Button value='Apply Now' className='max-md:text-[10px] max-md:px-2'/>
        <p className="pt-2 text-center font-bold max-md:text-[10px]">
          <span className='mr-1 text-black max-md:text-[10px]'>14</span>
            application
        </p>
      </div>

    </div>
  )
}

export default OfferCard