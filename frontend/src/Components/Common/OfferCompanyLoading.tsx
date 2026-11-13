function OfferCompanyLoading() {
  return (
    <div className="w-full bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 2xl:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse shadow-xs">
      <div className="space-y-2.5">
        <div className="h-5 w-48 sm:w-64 bg-slate-200 rounded"></div>
        <div className="flex gap-2">
          <div className="h-4 w-20 bg-slate-100 rounded"></div>
          <div className="h-4 w-24 bg-slate-100 rounded"></div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-7 w-20 bg-slate-200 rounded-full"></div>
        <div className="h-7 w-20 bg-slate-100 rounded-full"></div>
        <div className="h-8 w-8 bg-slate-100 rounded-full ml-2"></div>
      </div>
    </div>
  )
}

export default OfferCompanyLoading