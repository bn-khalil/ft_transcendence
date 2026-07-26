import type { Job } from '../../Sections/OfferSections/ListOffersSection'
import Button from './Button'

function OfferCard({offer}:{offer:Job}) {
  return (
<div className="cursor-pointer w-full border border-gray-200 p-5 md:p-6 flex flex-col md:flex-row  justify-between gap-6 hover:shadow-md transition-all">
      
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 ${offer.logoBg} text-white font-bold rounded-none flex items-center justify-center shrink-0 text-sm`}>
          {offer.logoText}
        </div>

        <div className="space-y-2">
          <h3 className="font-bold text-lg text-gray-900">{offer.title}</h3>
          <p className="text-xs text-gray-500">
            {offer.company} <span className="text-gray-300 mx-1">•</span> {offer.location}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="border-r border-gray-200 pr-2 py-1">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full">
                {offer.tags[0]}
              </span>
            </div>
            <span className="px-3 py-1 border border-orange-400 text-orange-500 text-xs font-bold rounded-full">
              {offer.tags[1]}
            </span>
            <span className="px-3 py-1 border border-orange-400 text-orange-500 text-xs font-bold rounded-full">
              {offer.tags[2]}
            </span>
          </div>
        </div>
      </div>

      <div className="">
        <Button value='Apply Now'/>
        <p className="pt-2">
          <span className='mr-1 font-bold text-black'>(14)</span>
            Application
        </p>
      </div>

    </div>
  )
}

export default OfferCard