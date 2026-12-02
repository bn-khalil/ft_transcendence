import {Briefcase, Calendar, LinkIcon, Mail, Phone } from "lucide-react";
import type { Application } from '../../Services/Types';
import { getStatusStyle } from "../../Pages/ApplicationPages/CompanyApplicationPage";
import { formatLabel } from "../../Sections/OfferSections/ListOffersSection";
import { format } from "date-fns";


export function Applicant({application}:{application: Application}) {
  return (
        <div className="bg-white border border-slate-200/80 p-4 sm:p-5 2xl:p-6 flex flex-col gap-6">

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 2xl:w-12 2xl:h-12 rounded-lg bg-orange-50 flex items-center justify-center text-global">
                {
                  application.CompanyPhoto? <img src={application.CompanyPhoto} className="w-full h-full object-cover rounded-lg"/>:
                  <Briefcase className='text-global'/>
                }
              </div>
              <div>
                <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800 capitalize">
                  {application.fullName} 
                </h2>
                <p className="text-xs 2xl:text-sm text-slate-500">{application.CompanyName}</p>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-global bg-global/5 text-xs 2xl:text-sm font-medium ${getStatusStyle(application.reviewProcess)}`}>
              {application.reviewProcess && formatLabel(application.reviewProcess)}
            </span>
          </div>

          <div className="border-t border-slate-100 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs 2xl:text-sm text-gray-500 font-bold tracking-wider">
            <span className="inline-flex items-center gap-4 min-w-0">
              <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
              <span>Applied: {application.createdAt ? format(new Date(application.createdAt), "dd MMM yyyy") : "N/A"}</span>
            </span>
            <span className="inline-flex items-center gap-4 min-w-0">
              <Mail className="w-5 h-5 text-slate-400 shrink-0" />
              <span className="break-all min-w-0">{application.applicationEmail}</span>
            </span>
            <span className="inline-flex items-center gap-4 min-w-0">
              <Phone className="w-5 h-5 text-slate-400 shrink-0" />
              <span className="break-all min-w-0">{application.applicationPhone}</span>
            </span>
            {application.applicationUrls?.map((url, idx) => (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                key={idx}
                className="inline-flex items-start gap-4 min-w-0 hover:underline hover:text-global/50 transition-all"
              >
                <LinkIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="break-all min-w-0">{url}</span>
              </a>
            ))}
          </div>

          {
            application.description?
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-md 2xl:text-md font-bold text-slate-800 mb-2">Your message</h3>
              <p className="text-xs 2xl:text-sm text-gray-500">{application.description}</p>
            </div>:<></>
          }
        </div>
  )
}

export default Applicant