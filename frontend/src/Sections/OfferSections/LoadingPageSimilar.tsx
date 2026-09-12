
export function LoadingPage() {

    return (
        <section className="relative overflow-hidden w-full py-16 max-md:p-4 animate-pulse">

  <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 right-0 -top-90 -translate-y-90 -skew-y-40"></div>
  <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 -right-5 bottom-0 bottom -skew-y-40"></div>
  <div className="absolute border-3 -z-50 border-global/50 w-150 h-150 right-0 bottom-0 translate-y-130 -translate-x-60 bottom -skew-y-30"></div>

  <div className="md:w-[75%] xl:w-[65%] 2xl:w-[55%] mx-auto space-y-8">
    <div className="flex items-center justify-between">
      <div className="h-7 w-44 bg-gray-200 rounded"></div>
      <div className="h-4 w-24 bg-gray-200 rounded"></div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      {[Array(4)].map((_, idx) => (
        <div key={idx} className="bg-white p-5 md:p-6 flex items-start gap-4 border border-gray-200">
          <div className="w-12 h-12 shrink-0 bg-gray-200 rounded-none"></div>

          <div className="space-y-3 w-full">
            <div className="h-5 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mt-4"></div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
              <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
              <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
            </div>
          </div>
        </div>
      ))}
    </div>

  </div>
        </section>
    )
}