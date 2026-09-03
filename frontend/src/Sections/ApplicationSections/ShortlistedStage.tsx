import { Clock } from "lucide-react";

// ShortlistedStage.tsx
export function ShortlistedStage({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-6 max-w-2xl">
      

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


      <div className="p-3.5 bg-global/5 border border-global/20 rounded-xs">
        <p className="text-xs text-global font-medium leading-relaxed">
          The candidate has been shortlisted. Click <span className="font-bold">Move To Next Step</span> below to proceed with the interview setup and update the hiring pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-gray-400">Shortlisted Date</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">14 Aug, 2026</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Status</p>
          <span className="inline-block mt-2 px-3 py-2 bg-blue-50 text-blue-400 rounded-full text-xs font-semibold">
            Ready to Schedule
          </span>
        </div>
        <div>
          <p className="text-xs text-gray-400">Department</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">Engineering Team</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Assigned To</p>
          <p className="text-sm font-semibold text-gray-700 mt-1">Technical Lead</p>
        </div>
        <div className="col-span-full pt-2">
          <button
            type="button"
            onClick={onNext}
            className="px-5 py-2.5 bg-global/10 text-global font-bold text-xs hover:bg-global hover:text-white transition-colors cursor-pointer"
          >
            Move To Next Step
          </button>
        </div>
      </div>
    </div>
  );
}