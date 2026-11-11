import { CheckCircle2 } from 'lucide-react';
import type { Offer } from '../../Services/Types';
import { format } from 'date-fns';
import { formatLabel } from './ListOffersSection';

export interface DetailsOfferSectionProps {
    offer?: Offer
}

function DetailsOfferSection({offer}: DetailsOfferSectionProps) {

  return (
    <section className='w-[75%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] max-md:w-[90%] mx-auto pr-6 py-12 max-md:py-8 font-sans text-gray-400'>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-5">
                <section className="space-y-3">
                    <h2 className="text-2xl max-md:text-sm font-bold text-gray-900">Description</h2>
                    <p className="text-gray-500 text-md max-md:text-xs">
                        {offer?.offerBio}
                    </p>
                </section>
                {
                
                    offer && offer.offerResponsibilities.length > 0?
                        <section className="space-y-4">
                            <h2 className="text-2xl font-bold text-gray-900 max-md:text-sm">Responsibilities</h2>
                            {offer && offer.offerResponsibilities && offer.offerResponsibilities.map((item, index) => (
                                <li key={index} className="flex items-start gap-3 max-md:text-xs">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
                                    <span className="text-gray-500">{item}</span>
                                </li>
                            ))}
                        </section>:<></>
                }

                {
                    offer && offer.offerAdditions.length > 0?
                        <section className="space-y-4">
                            <h2 className="text-2xl font-bold text-slate-900 max-md:text-sm">Nice-To-Haves</h2>
                            <ul className="space-y-3 max-md:text-xs">
                                {offer?.offerAdditions.map((item, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <CheckCircle2 className="w-5 h-5 max-md:w-3 max-md:h-3 text-emerald-500 mt-0.5" />
                                        <span className="text-slate-600">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>:<></>
                }
            </div>
            <div className="space-y-8">
                <div className="w-full max-w-xs space-y-8 text-slate-800">
                    <section className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight max-md:text-sm">About this role</h2>
                        <div className="space-y-5 text-xs pt-1">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Apply Before</span>
                                <span className="font-bold text-slate-900 text-xs">
                                    {offer?.offerEndsAt ? format(offer.offerEndsAt, 'MMMM d, yyyy') : 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Job Posted On</span>
                                <span className="font-bold text-slate-900 text-xs">
                                    {offer?.offerStartAt ? format(offer.offerStartAt, 'MMMM d, yyyy') : 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Job Type</span>
                                <span className="font-bold px-3 text-global py-1 bg-orange-50 rounded">
                                    {offer && formatLabel(offer.jobType)}
                                </span>
                            </div>
                        </div>
                    </section>
                    <hr className="border-slate-200" />
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight max-md:text-sm">Categories</h2>
                        <div className="flex flex-wrap gap-2">
                            {offer?.offerCategories.map((cat, idx) => (
                                <span key={idx} className="px-3  py-1 max-md:text-[8px] bg-emerald-50 text-emerald-500 text-xs font-semibold rounded-full">
                                    {formatLabel(cat)}
                                </span>
                            ))}
                        </div>
                    </section>
                    <hr className="border-slate-200" />
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight max-md:text-sm">Required Skills</h2>
                        <div className="flex flex-wrap gap-2">
                            {offer?.offerRequirements.map((skill, idx) => (
                                <span key={idx} className="px-3 py-1.5 max-md:text-[8px] bg-orange-50 text-global text-xs font-medium rounded-full">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    </section>
  )
}

export default DetailsOfferSection