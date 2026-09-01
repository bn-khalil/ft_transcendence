
import { ChevronDown } from 'lucide-react'
import React from 'react'
import Checkbox from '../../Components/Common/Checkbox'

function PersonalInfo({handleJobTypesChange}:{handleJobTypesChange:any}) {
  return (
    <>
                <div className='border-b pb-5 border-gray-200 mt-6 mb-7'>
                    <h2 className=" font-bold text-gray-700 tracking-wider">Basic Information</h2>
                    <p className="text-xs text-gray-400 mt-1">This information will be displayed publicly</p>
                </div>

                <div className=" w-full h-full mt-6 space-y-15">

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
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-10 border-gray-200">
                        <div className=''>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Categories</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                You can select multiple job categories
                            </p>
                        </div>
                        <div className="space-y-2">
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
                        </div>
                    </div>

                    
                </div>


    </>
  )
}

export default PersonalInfo