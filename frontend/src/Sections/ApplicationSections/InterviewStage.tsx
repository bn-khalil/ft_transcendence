import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";
import { DatePicker } from "../../Components/Common/DatePicker";
import Button from "../../Components/Common/Button";
import type {InterviewStageProps } from "../../Services/Types";
import { formatLabel } from "../../Pages/ApplicationPages/CompanyApplicationPage";

export function InterviewStage({setIntervivewDate, setLocation, location, interviewDate, note, setNote, onClick, interview, errors}: InterviewStageProps) {

  const handleDayChange = (day?: Date) => {
    if (!day) {
      setIntervivewDate(undefined);
      return;
    }
    const newDate = new Date(day);
    newDate.setHours(
      interviewDate ? interviewDate.getHours() : 9,
      interviewDate ? interviewDate.getMinutes() : 0
    );
    setIntervivewDate(newDate);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!interviewDate || !e.target.value)
      return;

    const [hours, minutes] = e.target.value.split(":");
    const newDate = new Date(interviewDate);
    newDate.setHours(Number(hours), Number(minutes));
    setIntervivewDate(newDate);
  };

  return (
    <div className="space-y-6">

      <div className="p-3.5 bg-global/5 border border-global/20 rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-global shrink-0" />
          <p className="text-xs text-global font-medium">
            Candidate profile is awaiting your manual evaluation and screening.
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-global/10 text-global rounded-xs w-fit">
          Stage 3 / 4
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs text-gray-400">Interview Date</p>
          <div className="flex items-center gap-2 mt-1">
            <CalendarIcon className="w-4 h-4 text-global shrink-0" />
            <p className="text-sm font-semibold text-gray-700">
              {interviewDate ? format(interviewDate, "dd MMM, yyyy, HH:mm") : "Not scheduled yet"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400">Interview Status</p>
          <span className={`inline-block mt-1 px-3 py-1.5 rounded-full text-xs font-semibold ${
            interview?.status === "COMPLETED"
              ? "bg-emerald-50 text-emerald-600"
              : interview?.status === "CANCELLED"
              ? "bg-rose-50 text-rose-600"
              : "bg-amber-50 text-amber-600"
          }`}>
            {interview?.status
              ? formatLabel(interview.status)
              : interviewDate
              ? "Draft (Not Booked)"
              : "Pending Schedule"}
          </span>
        </div>

        <div className="col-span-full">
          <p className="text-xs text-gray-400">Interview Location</p>
          <div className="flex items-start gap-2 mt-1">
            <MapPin className="w-4 h-4 text-global shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-gray-700 truncate">
              {location?.trim() ? location : "Location not specified yet"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t flex flex-col md:flex-row w-full justify-between gap-6 border-gray-100 pt-5">
        <div className="w-full md:flex-1">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
            Enter Interview Location / Meeting Link *
          </label>
          <input
            type="text"
            placeholder="e.g. Enter address for interview location"
            value={location ?? ""}
            onChange={(e) => {
              setLocation(e.target.value);
            }}
            className={`w-full px-3.5 py-2.5 border rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none ${
              errors.location ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-global"
            }`}
          />
          {errors.location && <p className="text-xs text-red-400 mt-1 truncate">{errors.location}</p>}

          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2 mt-7">
            ADD NOTES TO CANDIDATE
          </label>
          <input
            type="text"
            placeholder="Add notes if needed"
            value={note ?? ""}
            onChange={(e) => {
              setNote(e.target.value);
            }}
            className={`w-full px-3.5 py-2.5 border rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none ${
              errors.note ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-global"
            }`}
          />
          {errors.note && <p className="text-xs text-red-400 mt-1">{errors.note}</p>}
        </div>

        <div className="w-full md:w-auto">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-3">
            Select Interview Date *
          </label>
          <div className="overflow-x-auto">
            <DatePicker selectedDay={interviewDate} setSelectedDay={handleDayChange} error={errors.interviewDate} />
          </div>

          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2 mt-5">
            Select Interview Time *
          </label>
          <input
            type="time"
            disabled={!interviewDate}
            value={interviewDate ? format(interviewDate, "HH:mm") : ""}
            onChange={handleTimeChange}
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xs text-sm text-gray-700 focus:outline-none focus:border-global disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
          {!interviewDate && (
            <p className="text-xs text-gray-400 mt-1">Please pick a date first.</p>
          )}
        </div>
      </div>

          {
            <Button value={!interview?.id ? `Book Interview` : `Edit Interview`} className="mt-5" onClick={onClick} />
          }
    </div>
  );
}