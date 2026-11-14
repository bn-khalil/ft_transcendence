import { format } from 'date-fns';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Application } from '../../Services/Types';

export function HiredStage({handlEditStatus, application, handleEditInterview}: {handlEditStatus: any, application:Application, handleEditInterview:any}) {
  const [decision, setDecision] = useState<'hired' | 'rejected' | undefined>(undefined);
  useEffect(()=>{
    if (application.isHired)
      setDecision('hired');
    else if(application.isRejected)
      setDecision('rejected');
  }, [application])

  return (
    <div className="space-y-6 ">
    <div className="p-3.5 bg-global/5 border border-global/20 rounded-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-global shrink-0" />
          <p className="text-xs text-global font-medium">
            Candidate profile is awaiting your manual evaluation and screening.
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-global/10 text-global rounded-xs">
          Stage 4 / 4
        </span>
      </div>
      <div className="flex items-center gap-3">
        <button 
          type="button"
          onClick={() => (setDecision('hired'), handleEditInterview("COMPLETED"), handlEditStatus(3))}
          className={`px-4 py-2 text-xs font-bold transition-colors cursor-pointer  ${
            decision === 'hired'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
          }`}
        >
          Mark as Hired
        </button>
        <button
          type="button"
          onClick={() => (setDecision('rejected'), handleEditInterview("CANCELLED"), handlEditStatus(4))}
          className={`px-4 py-2 text-xs font-bold transition-colors cursor-pointer rounded-xs ${
            decision === 'rejected'
              ? 'bg-rose-500 text-white shadow-xs'
              : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
          }`}
        >
          Mark as Rejected
        </button>
      </div>

      {decision === 'hired' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border border-emerald-100 bg-emerald-50/30 rounded-xs">
          <div>
            <p className="text-xs text-gray-400">Decision Date</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">{format(new Date(), "dd MMM, yyyy")}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Final Outcome</p>
            <span className="inline-block mt-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-semibold">
              Offer Accepted
            </span>
          </div>
        </div>
      ) : decision === 'rejected' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border border-rose-100 bg-rose-50/30 rounded-xs">
          <div>
            <p className="text-xs text-gray-400">Decision Date</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">{format(new Date(), "dd MMM, yyyy")}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Final Outcome</p>
            <span className="inline-block mt-1 px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-semibold">
              Application Declined
            </span>
          </div>
          <div className="col-span-full">
            <p className="text-xs text-gray-400">Reason for Rejection</p>
            <p className="text-sm font-medium text-gray-700 mt-1">
              Skills did not fully match the requirements for this specific position.
            </p>
          </div>
        </div>
      ):(<></>)}
    </div>
  );
}