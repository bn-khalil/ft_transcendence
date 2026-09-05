import { Share2 } from 'lucide-react'
import Button from '../../Components/Common/Button'
import type { Offer } from '../../Services/Types'

export interface hereApplayProps{
    offer?: Offer,
    onClose?: ()=>void
}

function HeroApply({offer, onClose}:hereApplayProps) {

    return (
        <section className="bg-black w-full pt-35 pb-15 px-4 md:px-0 mb-2">
            <div className="w-full md:w-[75%] xl:w-[65%] 2xl:w-[50%] p-4 md:p-6 mx-auto bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start gap-4 w-full md:w-auto">
                <div className="w-12 h-12 bg-global text-white font-bold flex items-center justify-center text-sm rounded">
                    {offer?.offerTitle?.charAt(0) || 'C'}
                </div>

                <div className="space-y-1 overflow-hidden">
                    <h3 className="font-bold text-base md:text-lg text-gray-900">
                    {offer?.offerTitle}
                    </h3>
                    <p className="text-xs md:text-sm font-light text-gray-500 flex flex-wrap items-center gap-1">
                        <span>company</span>
                        <span className="text-gray-900">•</span>
                        <span>{offer?.offerCityName}</span>
                        <span className="text-gray-900">•</span>
                        <span className="capitalize">{offer?.jobType?.toLowerCase()}</span>
                    </p>
                </div>
                </div>

                <div className="w-full md:w-auto flex justify-between items-center">
                    <Share2 className='text-gray-500 cursor-pointer mr-5'/>
                    <div className="pl-3 border-l border-l-slate-200">
                        <Button onClick={onClose} value="Apply" className="w-full md:w-auto" />
                    </div>
                </div>

            </div>
        </section>
    )
}

export default HeroApply