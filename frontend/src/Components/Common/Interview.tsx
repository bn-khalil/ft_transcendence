import { Calendar, MapPin } from 'lucide-react'
import type { InterviewDto } from '../../Services/Types'

function Interview({interview}:{interview: InterviewDto}) {
  return (
    <div className="bg-white border border-slate-200/80 p-4 sm:p-5 2xl:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800">
            Interview
            </h2>
            <span className="px-3 py-1 rounded-full text-global bg-global/5 text-xs 2xl:text-sm font-medium">
            {interview.status}
            </span>
        </div>

        <div className="flex flex-col gap-3 text-xs 2xl:text-sm text-slate-600">
            <span className="inline-flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{interview.interviewDate}</span>
            </span>
            <span className="inline-flex items-start gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span className="break-all min-w-0">{interview.location}</span>
            </span>
            {interview.notes && (
            <p className="text-slate-500 border-t border-slate-100 pt-3 break-words">{interview.notes}</p>
            )}
        </div>
    </div>
  )
}

export default Interview