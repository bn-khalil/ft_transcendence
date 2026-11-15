import type { OfferDetailInfoProps } from '../../Services/Types'
import { Bold, Italic, Link2, List, Smile } from 'lucide-react'

function TextArea({OfferDetailInfo}:{OfferDetailInfo:OfferDetailInfoProps}) {
  return (
            <div className='grid grid-cols-1 md:grid-cols-2 max-md:gap-4 py-8'>
                <div className="">
                    <label className="font-bold text-gray-700 tracking-wider 2xl:text-lg">{OfferDetailInfo.title}</label>
                    <p className='text-xs text-gray-400 mt-1 2xl:text-md md:w-[50%]'>{OfferDetailInfo.desc}</p>
                </div>
                <div className="">
                    <div className="flex justify-between text-[10px] text-global mb-1">
                        <span>{OfferDetailInfo?.message}</span>
                    </div>
                    <div className={`border overflow-hidden ${
                        OfferDetailInfo.error ? 'border-red-400' : 'border-gray-200'
                    }`}>
                    <textarea
                        value={OfferDetailInfo.value ?? ""}
                        maxLength={500}
                        onChange={(e)=>OfferDetailInfo.setValue(e.target.value)}
                        rows={6} 
                        placeholder={OfferDetailInfo.palaceholder} 
                        className="w-full p-2.5 text-xs outline-none resize-none" 
                    />
                    <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 border-t border-gray-100 text-gray-400 text-sm">
                        <Smile className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                        <Bold className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                        <Italic className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                        <List className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                        <Link2 className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                    </div>
                    </div>
                    {OfferDetailInfo.error && (
                        <p className="text-xs text-red-400 mt-1">{OfferDetailInfo.error}</p>
                    )}
                    <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>Maximum 500 characters</span>
                    <span>{OfferDetailInfo.charSize} / 500</span>
                    </div>
                </div>
            </div>
  )
}

export default TextArea