import React from 'react'
import type { UserObject } from '../../Services/Types'

interface ApplicationInfoSectionProps {
    user: UserObject
}

function ApplicationInfoSection({user}: ApplicationInfoSectionProps) {
  return (
    <div className="px-6 md:px-8 mt-4">

        <div>
            <h2 className="text-base font-bold text-gray-700 tracking-wider  mb-5">Personal Info</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 text-xs">
                <div>
                <p className="text-gray-400">Full Name</p>
                <p className="text-gray-700 tracking-wider font-medium text-xs mt-2">Jerome Bell</p>
                </div>
                <div>
                <p className="text-gray-400">Gender</p>
                <p className="text-gray-700 tracking-wider font-medium mt-2">Male</p>
                </div>
                <div>
                <p className="text-gray-400">Date of Birth</p>
                <p className="text-gray-700 tracking-wider font-medium text-xs mt-2">
                    March 23, 1995 <span className="text-gray-400">(26 y.o)</span>
                </p>
                </div>
                <div>
                <p className="text-gray-400">Language</p>
                <p className="text-gray-700 tracking-wider text-xs mt-2">English, French, Bahasa</p>
                </div>
                <div className="sm:col-span-2">
                <p className="text-gray-400">Address</p>
                <p className="text-gray-700 tracking-wider font-medium text-xs mt-2">
                    4517 Washington Ave.
                </p>
                <p className="text-gray-700 tracking-wider font-medium text-xs">
                    Manchester, Kentucky 39495
                </p>
                </div>
            </div>
        </div>

        <hr className="text-gray-200 my-4" />
            <h2 className="text-base font-bold text-gray-700 tracking-wider  mb-5">Professional Info</h2>

        <div className="tracking-wider">
                <p className="text-ms  text-gray-400 font-medium mb-2">About Me</p>
                <div className="text-xs md:text-sm text-slate-700 leading-relaxed space-y-4 font-normal">
                    <p>
                    I'm a product designer + filmmaker currently working remotely at Twitter from
                    beautiful Manchester, United Kingdom. I'm passionate about designing digital
                    products that have a positive impact on the world.
                    </p>
                    <p>
                    For 10 years, I've specialised in interface, experience & interaction design as well as
                    working in user research and product strategy for product agencies, big tech
                    companies & start-ups.
                    </p>
                </div>
        </div>
    </div>
  )
}

export default ApplicationInfoSection