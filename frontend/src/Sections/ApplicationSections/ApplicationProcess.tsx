import React from 'react'

function ApplicationProcess() {
  return (
    <div className='px-6 md:px-8 mt-4'>
            <h2 className="text-base font-bold text-gray-700 tracking-wider  mb-5">Current Stage</h2>
            <div className="w-full grid grid-cols-4 gap-2 text-center">
                <div className="bg-global text-white font-bold text-md flex justify-center tracking-wider items-center py-2 ">In-Review</div>
                <div className="bg-global/5 tracking-wider flex justify-center  font-bold items-center py-2 text-global text-md ">Shortlisted</div>
                <div className="bg-global/5 tracking-wider flex justify-center font-bold items-center py-2 text-global text-md ">Interview</div>
                <div className="bg-global/5 tracking-wider flex justify-center font-bold items-center py-2 text-global text-md ">Hired / Rejected</div>
            </div>

            <div className="h-full w-full mt-7">
                <h1 className="text-base font-bold text-gray-700 tracking-wider mb-5 text-md ">Stage</h1>
            </div>

    </div>
  )
}

export default ApplicationProcess