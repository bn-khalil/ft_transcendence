
function OfferCardLoading() {
  return (
    <div className="w-full border border-gray-200 p-5 md:p-6 flex justify-between gap-6 animate-pulse">
        
        <div className="flex items-start gap-4 w-[88%]">
            <div className="w-12 h-12 max-md:w-6 max-md:h-6 bg-gray-200 "></div>
            <div className="space-y-3 w-full">
            <div className="w-1/3 h-5 bg-gray-200 "></div>

            <div className="w-1/4 h-3 bg-gray-100 "></div>

            <div className="flex items-center gap-2 pt-1">
                <div className="w-14 h-5 bg-gray-100 rounded-full"></div>
                <div className="w-18 h-5 bg-gray-100 rounded-full"></div>
            </div>
            </div>
        </div>

        <div className="w-[12%] flex justify-end">
            <div className="w-full h-6 bg-gray-200"></div>
        </div>

        </div>
  )
}

export default OfferCardLoading