import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";
import { DatePicker } from "../../Components/Common/DatePicker";

export interface InterviewStageProps{
  setIntervivewDate: any, 
  setLocation:any,
  location?: string,
  interviewDate?: Date,
  note?: string,
  setNote?: any,
}

export function InterviewStage({setIntervivewDate, setLocation,location, interviewDate, note, setNote}: InterviewStageProps) {

  return (
    <div className="space-y-6">

      <div className="p-3.5 bg-global/5 border border-global/20 rounded-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-global shrink-0" />
          <p className="text-xs text-global font-medium">
            Candidate profile is awaiting your manual evaluation and screening.
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-global/10 text-global rounded-xs">
          Stage 3 / 4
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-gray-400">Interview Date</p>
          <div className="flex items-center gap-2 mt-1">
            <CalendarIcon className="w-4 h-4 text-global shrink-0" />
            <p className="text-sm font-semibold text-gray-700">
              {interviewDate ? format(interviewDate, "dd MMM, yyyy") : "Not scheduled yet"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400">Interview Status</p>
          <span className="inline-block mt-1 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full text-xs font-semibold">
            {interviewDate ? "Scheduled" : "Pending Schedule"}
          </span>
        </div>

        <div className="col-span-full">
          <p className="text-xs text-gray-400">Interview Location</p>
          <div className="flex items-start gap-2 mt-1">
            <MapPin className="w-4 h-4 text-global shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-gray-700">
              {location?.trim() ? location : "Location not specified yet"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t flex w-full justify-between  border-gray-100 pt-5 space-y-4">
        <div>
          
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
            Enter Interview Location / Meeting Link *
          </label>
          <input
            type="text"
            placeholder="e.g. Enter address for interview location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full  px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-global"
          />

          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2 mt-7">
            ADD NOTES TO CANDIDATE
          </label>
          <input
            type="text"
            placeholder="Add notes if needed"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full  px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-global"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-3">
            Select Interview Date *
          </label>
          <DatePicker selectedDay={interviewDate} setSelectedDay={setIntervivewDate} />
        </div>
      </div>

    </div>
  );
}