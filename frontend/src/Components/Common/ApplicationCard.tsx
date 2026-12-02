import type {ApplicationsCompany } from '../../Services/Types'
import { formatLabel } from '../../Sections/OfferSections/ListOffersSection'
import { getStatusStyle } from '../../Pages/ApplicationPages/CompanyApplicationPage'
import { Link } from 'react-router'
import { format } from 'date-fns'

function ApplicationCard({applications}:{applications: ApplicationsCompany[]}) {
  return (
    <div className="flex flex-col gap-3">
        {
        applications && applications.map((applicant, idx) => {
            const displayName = applicant.username || applicant.fullName || 'Applicant';
            return (
            <div
            key={idx}
            className="flex flex-wrap md:flex-nowrap w-full items-center justify-between gap-3 md:gap-4 p-4 border border-slate-200 bg-white rounded-md hover:bg-global/4 hover:shadow transition-color transition-all"
            >
            <div className="flex items-center gap-3 w-full md:w-auto md:min-w-50">
                <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-global/30 bg-global/10 text-global text-xs font-bold">
                {applicant.userPhoto ? (
                    <img
                    src={applicant.userPhoto}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    />
                ) : (
                    <span>
                    {displayName
                        .split(' ')
                        .filter(Boolean)
                        .map((n: string) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase() || 'U'}
                    </span>
                )}
                </div>

                <div>
                <h2 className="text-sm font-semibold text-slate-900">{displayName}</h2>
                <p className="text-xs text-slate-500">{formatLabel(applicant.offerTitle)}</p>
                </div>
            </div>

            <div className="text-slate-500">
                <span className="block text-[11px] text-gray-400">Applied Date</span>
                <span className="font-medium text-slate-700">
                {applicant.appliedDate ? format(applicant.appliedDate, 'MMMM d, yyyy') : 'N/A'}
                </span>
            </div>
            <span
                className={`px-4 py-2 rounded-full text-xs font-bold opacity-80 whitespace-nowrap ${getStatusStyle(
                applicant.status
                )}`}
            >
                {formatLabel(applicant.status)}
            </span>
            <Link
                to={`/company/application/${applicant.applicationId}/details`}
                className="px-4 py-2 rounded-md text-global bg-global/10 font-semibold whitespace-nowrap max-sm:w-full max-sm:text-center"
            >
                See Application
            </Link>
            </div>
            );
        })
        }
    </div>
  )
}

export default ApplicationCard