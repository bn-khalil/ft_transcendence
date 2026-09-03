import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export function InReviewStage({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-6 max-w-2xl h-full overflow-y-scroll">
      {/* Notice Banner */}
      <div className="p-3.5 bg-global/5 border border-global/20 rounded-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-global shrink-0" />
          <p className="text-xs text-global font-medium">
            Candidate profile is awaiting your manual evaluation and screening.
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-global/10 text-global rounded-xs">
          Stage 1 / 4
        </span>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-gray-400">Review Date</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">12 Aug, 2026</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Review Status</p>
          <span className="inline-block mt-2 px-3 py-2 bg-amber-50 text-amber-600 rounded-full text-xs font-semibold">
            Under Screening
          </span>
        </div>
        <div>
          <p className="text-xs text-gray-400">Assigned Recruiter</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">Maria Kelly</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Match Score</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">85% Match</p>
        </div>
      </div>

      {/* Generic Recruiter Screening Checklist */}
      <div className="border-t border-gray-100 pt-5 space-y-4">
        <div>
          <h4 className="text-xs font-bold text-gray-700 tracking-wider uppercase mb-2.5">
            Screening Checklist
          </h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Review attached resume, CV, and professional certificates</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Verify contact information, location, and portfolio links</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Compare candidate profile against core job criteria</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Confirm profile completeness before advancing to shortlist</span>
            </div>
          </div>
        </div>

        {/* Recruiter Guidance */}
        <div>
          <h4 className="text-xs font-bold text-gray-700 tracking-wider uppercase mb-1">
            Recruiter Guidance
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-xs border border-gray-100">
            Carefully review the candidate's personal details and submitted documents across the tabs above. If qualifications meet the criteria, advance the application to the shortlisted stage to prepare for interviews.
          </p>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2 border-t border-gray-100">
        <button
          type="button"
          onClick={onNext}
          className="px-5 py-2.5 bg-global/10 text-global font-bold text-xs hover:bg-global hover:text-white transition-colors cursor-pointer"
        >
          Move To Next Step
        </button>
      </div>
    </div>
  );
}