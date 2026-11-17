import { CheckCircle2, OctagonX, Share2 } from 'lucide-react'
import Button from '../../Components/Common/Button'
import type { CompanyData, Offer } from '../../Services/Types'
import cover1 from "../../assets/cover2.svg"
import { useNavigate } from 'react-router'

export interface hereApplayProps{
    offer?: Offer,
    onClose?: ()=>void,
    company?: CompanyData,
    isApplyed: boolean
}

function HeroApply({offer, onClose, company, isApplyed}:hereApplayProps) {
    const isClosed = !!offer?.offerEndsAt && new Date(offer.offerEndsAt) < new Date();
    const navigate = useNavigate();
    return (
        <section className="bg-black w-full h-75 flex flex-col justify-center md:px-0 mb-2 relative max-md:px-6">
            <img src={cover1} className='w-full h-full object-cover absolute'/>
            <div className="relative w-full md:w-[75%] xl:w-[90%] 2xl:w-[55%] mb-20 p-4 md:p-6 mx-auto bg-white  flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start gap-4 w-full md:w-auto">
                    <div className="w-12 h-12 bg-global text-white font-bold flex items-center justify-center text-sm rounded">
                        {
                            company && company.logoUrl ? (<img src={company.logoUrl} className='w-full h-full object-cover rounded cursor-pointer' onClick={()=> navigate(`/companies/${company.id}`)}/>) : company?.name?.charAt(0)?.toUpperCase() || 'C'
                        }
                    </div>

                    <div className="space-y-1 overflow-hidden">
                        <h3 className="font-bold text-base md:text-lg text-gray-900">
                            {offer?.offerTitle}
                        </h3>
                        <p className="text-xs md:text-sm font-light text-gray-500 flex flex-wrap items-center gap-1">
                            <span>{company?.name}</span>
                            <span className="text-gray-900">•</span>
                            <span>{offer?.offerCityName}</span>
                            <span className="text-gray-900">•</span>
                            <span className="capitalize">{offer?.jobType?.toLowerCase()}</span>
                        </p>
                    </div>
                </div>

                <div className="w-full md:w-auto flex justify-between items-center ">
                    <Share2 className='text-gray-500 cursor-pointer mr-5'/>
                    <div className="pl-3 border-l border-l-slate-200">
                    {!isApplyed ? (
                        !isClosed?
                            <Button onClick={onClose} value="Apply" className="w-full md:w-auto cursor-pointer" />:
                            <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-500 font-bold border border-rose-200 rounded-md text-xs cursor-not-allowed">
                                <OctagonX className='w-4 h-4'/>
                                <span>Closed</span>
                            </div>
                        ) : (
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-semibold select-none">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Applied</span>
                        </div>
                    )}
                        
                    </div>
                </div>

            </div>
        </section>
    )
}

export default HeroApply