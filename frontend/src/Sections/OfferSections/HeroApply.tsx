
import { useEffect, useState } from 'react'
import Button from '../../Components/Common/Button'
import type { Offer } from '../../Services/Types'
import { HttpStatusCode } from 'axios';
import { getOffer } from '../../Services/OfferServices';

export interface hereApplayProps{
    offer?: Offer
}

function HeroApply({offer}:hereApplayProps) {

    return (
        <section className='bg-black w-full pt-20 pb-15 mb-2'>
            <div className="w-[75%] p-5 mx-auto bg-white flex items-center justify-between">
                <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 max-md:w-6 max-md:h-6 bg-global text-white font-bold rounded-none flex items-center justify-center text-sm`}>
                        {offer?.offerTitle?.charAt(0)}
                    </div>

                    <div className="space-y-1 ">
                        <h3 className="font-bold text-lg text-gray-900 max-md:text-sm">{offer?.offerTitle}</h3>
                        <p className="text-sm font-extralight text-gray-500 max-md:text-[10px]">
                            company 
                            <span className="text-gray-900 mx-1">•</span> 
                            {offer?.offerCityName}
                            <span className="text-gray-900 mx-1">•</span>
                            {offer?.jobType.toLowerCase()}

                        </p>
                    </div>

                </div>
                <Button value='Apply'/>
            </div>
        </section>
    )
}

export default HeroApply