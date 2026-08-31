import { ArrowLeft, Briefcase, ChevronDown, FileText, Gift } from 'lucide-react'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { jobTypes } from '../../constants/Filters';
import Checkbox from "../../Components/Common/Checkbox"

function CreateOfferPage() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [jobtypes, setJobTypes] = useState<String[]>([]);

    const handleBack = () => {
        if (currentStep > 1)
            setCurrentStep((prev) => prev - 1);
    };


	const handleJobTypesChange = (jobType: string) => {
		setJobTypes((prev)=> {
			let updated = jobtypes;
			if (prev.includes(jobType))
				updated = prev.filter((item) => item !== jobType);
			else
				updated = [...prev, jobType];
			return updated;
		})
    }
  return (
    <div className='p-8 h-screen flex flex-col overflow-hidden'>
        <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex text-slate-900 items-center gap-4">
                <ArrowLeft onClick={() => navigate(-1)} className="cursor-pointer" />
                <h1 className="text-lg font-bold tracking-wider">Post a Job</h1>
            </div>
        </div>

        <div className="flex h-[85%] flex-col justify-between">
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

            <div className=" w-full h-full mt-6 space-y-8">
                <div className='border-b pb-5 border-gray-200'>
                    <h2 className=" font-bold text-gray-700 tracking-wider">Basic Information</h2>
                    <p className="text-xs text-gray-400 mt-1">This information will be displayed publicly</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-5 border-gray-200">
                    <div className="">
                        <h3 className="text-sm font-bold text-gray-700 tracking-wider">Job Title</h3>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                            Job titles must describe one position
                        </p>
                    </div>
                    <div className=" space-y-1.5">
                        <input
                            type="text"
                            placeholder="e.g. Software Engineer"
                            // value={jobTitle}
                            // onChange={(e) => setJobTitle(e.target.value)}
                            className="w-[50%] px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-global"
                        />
                        <p className="text-xs text-gray-400">At least 80 characters</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-5 border-gray-200">
                    <div>
                        <h3 className="text-sm font-bold text-gray-700 tracking-wider">Type of Employment</h3>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                            You can select multiple types of employment
                        </p>
                    </div>
                    
                    <div className="space-y-3 pt-1">
                        {
                            [
                                'Full-Time',
                                'Part-Time',
                                'Remote',
                                'Internship',
                                'Contract',
                            ].map((jobtype)=>(
                                <Checkbox onChange={handleJobTypesChange} key={jobtype} >{jobtype}</Checkbox>
                            ))
                        }
                    </div>

                    {/* <div className='mt-5'>
                        <h3 className="text-sm font-bold text-gray-700 tracking-wider">Categories</h3>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                            You can select multiple job categories
                        </p>
                    </div>
                    <div className="space-y-2 mt-5">
                        <label className="text-xs font-bold text-gray-700 block">
                            Select Job Categories
                        </label>
                        <div className="relative w-[50%]">
                            <select
                                // value={category}
                                // onChange={(e) => setCategory(e.target.value)}
                                className="w-full appearance-none px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 bg-white focus:outline-none focus:border-global cursor-pointer pr-10"
                            >
                                <option value="">Select Job Categories</option>
                                <option value="engineering">Engineering</option>
                                <option value="design">Design</option>
                                <option value="marketing">Marketing</option>
                                <option value="sales">Sales</option>
                                <option value="finance">Finance</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div> */}
                </div>
            </div>


            <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                    onClick={()=>setCurrentStep(currentStep + 1)}
                    type="button"
                    className="px-6 py-2.5 bg-global hover:bg-[#ea6a0f] text-white font-bold text-sm cursor-pointer shadow-sm transition-colors"
                >
                    Next Step
                </button>
            </div>
        </div>
    </div>
  )
}

export default CreateOfferPage