import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, MapPin } from "lucide-react";
import { DatePicker } from "../../Components/Common/DatePicker";

export function InterviewStage({ onNext }: { onNext: () => void }) {
  const [selectedDay, setSelectedDay] = useState<Date | undefined>();
  const [location, setLocation] = useState<string>("");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-gray-400">Interview Date</p>
          <div className="flex items-center gap-2 mt-1">
            <CalendarIcon className="w-4 h-4 text-global shrink-0" />
            <p className="text-sm font-semibold text-gray-700">
              {selectedDay ? format(selectedDay, "dd MMM, yyyy") : "Not scheduled yet"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400">Interview Status</p>
          <span className="inline-block mt-1 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full text-xs font-semibold">
            {selectedDay ? "Scheduled" : "Pending Schedule"}
          </span>
        </div>

        <div className="col-span-full">
          <p className="text-xs text-gray-400">Interview Location</p>
          <div className="flex items-start gap-2 mt-1">
            <MapPin className="w-4 h-4 text-global shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-gray-700">
              {location.trim() ? location : "Location not specified yet"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t flex w-full justify-between  border-gray-100 pt-5 space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
            Enter Interview Location / Meeting Link
          </label>
          <input
            type="text"
            placeholder="e.g. Office Room 302, Casablanca or Google Meet URL"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full md:w-[75%] px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-global"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-3">
            Select Interview Date
          </label>
          <DatePicker selectedDay={selectedDay} setSelectedDay={setSelectedDay} />
        </div>
      </div>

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