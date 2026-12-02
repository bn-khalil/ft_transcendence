import { LinkIcon } from 'lucide-react';
import type { Application, UserObject } from '../../Services/Types'
import { format, differenceInYears } from 'date-fns';

interface ApplicationInfoSectionProps {
    user: UserObject,
    application: Application
}

function ApplicationInfoSection({user, application}: ApplicationInfoSectionProps) {
  return (
    <div className="px-6 md:px-8 mt-4">
        <div>
            <h2 className="text-base font-bold text-gray-700 tracking-wider  mb-5">Personal Info</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 text-xs">
                <div>
                    <p className="text-gray-400">Full Name</p>
                    <p className="text-gray-700 tracking-wider font-medium text-xs mt-2 capitalize">{application.fullName || `${user.firstname} ${user.lastname}`}</p>
                </div>
                <div>
                    <p className="text-gray-400">Gender</p>
                    <p className="text-gray-700 tracking-wider font-medium mt-2 capitalize">{user.gender}</p>
                </div>
                <div>
                    <p className="text-gray-400">Date of Birth</p>
                        <p className="text-gray-700 tracking-wider font-medium text-xs mt-2">
                        {user?.date ? (
                            <>
                            {format(new Date(user.date), 'MMMM d, yyyy')}{' '}
                            <span className="text-gray-400">
                                ({differenceInYears(new Date(), new Date(user.date))} y.o)
                            </span>
                            </>
                        ) : (
                            'N/A'
                        )}
                        </p>
                </div>
                <div>
                    <p className="text-gray-400">Email</p>
                    <p className="text-gray-700 tracking-wider text-xs mt-2">{application.applicationEmail}</p>
                </div>
                <div>
                    <p className="text-gray-400">Phone</p>
                    <p className="text-gray-700 tracking-wider text-xs mt-2">{application.applicationPhone}</p>
                </div>
                <div className="sm:col-span-2">
                    <p className="text-gray-400">Address</p>
                    <p className="text-gray-700 tracking-wider font-medium text-xs mt-2">
                        {user.location}
                    </p>
                </div>
            </div>
            {application.applicationUrls?.map((url, idx) => (
              <a href={url} target="_blank" rel="noopener noreferrer" key={idx} className="inline-flex items-start mt-5 mr-4 gap-2 max-w-full min-w-0 hover:underline hover:text-global/50 transition-all">
                <LinkIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="break-all min-w-0">{url}</span>
              </a>
            ))}
        </div>

        <hr className="text-gray-200 my-4" />
            <h2 className="text-base font-bold text-gray-700 tracking-wider  mb-5">Professional Info</h2>

        <div className="tracking-wider">
            <p className="text-ms  text-gray-400 font-medium mb-2">About Me</p>
            <div className="text-xs md:text-sm text-slate-700 leading-relaxed space-y-4 font-normal">
                {application.description}
            </div>
        </div>
    </div>
  )
}

export default ApplicationInfoSection