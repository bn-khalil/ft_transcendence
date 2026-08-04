import { CheckCircle2 } from 'lucide-react';
import React from 'react'
import type { Offer } from '../../Services/Types';

export interface DetailsOfferSectionProps {
    offer?: Offer   
}

function DetailsOfferSection({offer}: DetailsOfferSectionProps) {
  return (
    <section className='w-[75%] mx-auto pr-6 py-12 bg-white font-sans text-gray-400'>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-gray-900">Description</h2>
                    <p className="text-gray-500 leading-relaxed">
                        {offer?.offerBio}
                    </p>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-bold text-gray-900">Responsibilities</h2>
                    <ul className="space-y-3">
                    {offer?.offerResponsibilities?.map((item, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="text-gray-500">{item}</span>
                        </li>
                    ))}
                    </ul>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-bold text-slate-900">Nice-To-Haves</h2>
                    <ul className="space-y-3">
                    {offer?.offerAdditions.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="text-slate-600">{item}</span>
                        </li>
                    ))}
                    </ul>
                </section>
            </div>
            <div className="space-y-8">

            </div>
        </div>
    </section>
  )
}

export default DetailsOfferSection