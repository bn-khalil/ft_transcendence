import { Briefcase, FileText } from 'lucide-react'
import React from 'react'

function CreateOfferStepSection({currentStep}:{currentStep: number}) {
  return (

            <div className="border border-gray-200 bg-white  p-3 sm:px-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 md:divide-x divide-gray-200">
                    
                    <div className="flex items-center gap-4 md:pr-6">
                        <div className="w-11 h-11 rounded-full bg-global text-white flex items-center justify-center shadow-sm">
                            <Briefcase className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <span className={`text-xs font-semibold text-global`}>Step 1/2</span>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider pt-1.5">Job Information</h3>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 pt-3 md:pt-0 md:pl-6">
                        <div className={`w-11 h-11 rounded-full ${currentStep >= 2 ? "bg-global text-white" : "bg-global/10 text-global"}  flex items-center justify-center`}>
                            <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <span className={`text-xs font-semibold ${currentStep >= 2 ? "text-global" : "text-gray-400"} text-global`}>Step 2/2</span>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider pt-1.5">Job Description</h3>
                        </div>
                    </div>

                </div>
            </div>
  )
}

export default CreateOfferStepSection