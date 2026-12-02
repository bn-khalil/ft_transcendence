import { useEffect, useState } from 'react';
import { ShortlistedStage } from './ShortlistedStage';
import { InterviewStage } from './InterviewStage';
import { HiredStage } from './HiredStage';
import { InReviewStage } from './InReviewStage';
import type { Application, InterviewDto } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import { editApplicationStatus } from '../../Services/ApplicationServices';
import { statues } from '../../constants/Filters';
import { useMessage } from '../../context/MessageContext';
import { createInterView, EditInterview } from '../../Services/InterviewService';
import { format } from 'date-fns';
import { interviewSchema } from '../../Services/Schemas';

const STAGES = [
  { label: 'In-Review' },
  { label: 'Shortlisted' },
  { label: 'Interview' },
  { label: 'Hired / Rejected' },
];

export interface ApplicationProcessProps {
  application?: Application,
  setApplication?: any,
  currentStageIndex: number,
  setCurrentStageIndex: any,
  interview?: InterviewDto, 
  setInterview: any;
}

function ApplicationProcess({application, setApplication, currentStageIndex, setCurrentStageIndex, interview, setInterview}:ApplicationProcessProps) {

  const [interviewDate, setIntervivewDate] = useState<Date>()
  const [location, setLocation] = useState('')
  const {showMessage} = useMessage();
  const [note, setNote] = useState(interview?.notes);
  const [errors, setErrors] = useState<{ interviewDate?: string; location?: string; note?: string }>({});
  
  if (!application)
      return;

  const handlEditStatus = async(stage: number) => {
    try {
        if (!application.id)
            return;
        const res = await editApplicationStatus(application.id, {reviewProcess: statues[stage]});
        if (res && res.status == HttpStatusCode.Ok){
            if (setApplication) {
              setApplication((prev: Application | undefined) => prev ? { ...prev, ...res.data } : prev);
            }
            showMessage(
              "success",
              `Candidate moved to ${statues[stage].replace(/_/g, " ").toLowerCase()} stage.`,
              "Status Updated"
            );
        }
    } catch (error: any) {
        const backendMessage =
              typeof error === "string"
                ? error
                : error?.message ||
                  "Could not update the application stage. Please try again.";

            showMessage("error", backendMessage, "Update Failed");
    }
  }

  const handleEditInterview = async (status: "CANCELLED"| "COMPLETED" | "SCHEDULED") => {
      try {
          if (interview && interview.id) {
          const updateData: InterviewDto = {
            ...interview,
            location: location?.trim() ? location : interview.location,
            interviewDate: interviewDate ? format(interviewDate, "yyyy-MM-dd HH:mm:ss") : interview.interviewDate,
            status: status,
            applicationId: application.id,
            notes: note !== undefined ? note : interview.notes
          };

          const response = await EditInterview(interview.id, updateData);

          if (response && response.status === HttpStatusCode.Ok){
            setInterview(response.data);
            if (setApplication) {
              setApplication((prev: Application | undefined) => prev ? { ...prev, interviewDto: response.data } : prev);
            }
            showMessage(
              "success",
              "Interview has been successfully Edited.",
              "Interview Edit"
            );
          }
        }
      } catch (error: any) {
            const backendMessage =
              typeof error === "string"
                ? error
                : error?.message ||
                  "Could not update the interview. Please try again.";

            showMessage("error", backendMessage, "Update Failed");
      }
  }

  const handleInterview = async (): Promise<boolean> => {
    try {
          const interviewData : InterviewDto = {
            location: location,
            interviewDate: interviewDate && format(interviewDate, "yyyy-MM-dd HH:mm:ss"),
            applicationId: application.id,
            status: "SCHEDULED",
            notes: note
          }
          const response =  await createInterView(interviewData);
          if (response && response.status === HttpStatusCode.Created){
              setInterview(response.data);
              if (setApplication) {
                setApplication((prev: Application | undefined) => prev ? { ...prev, interviewDto: response.data } : prev);
              }
              if (!application.id)
                  return false;
              const res = await editApplicationStatus(application.id, {reviewProcess: "INTERVIEW"});
              if (res && res.status == HttpStatusCode.Ok){
                if (setApplication) {
                  setApplication((prev: Application | undefined) => prev ? { ...prev, ...res.data } : prev);
                }
                showMessage(
                  "success",
                  "Interview has been successfully scheduled.",
                  "Interview Scheduled"
                );
              }
              return true;
          }
          return false;
      } catch (error: any) {
          const backendMessage =
            typeof error === "string"
              ? error
              : error?.message || `Try again there was problem to select an interview`;
          showMessage("error", backendMessage, "Failed Book Interview");
          return false;
      }
  }

  
  const validateInterview = (): boolean => {
    const result = interviewSchema.safeParse({
      interviewDate,
      location,
      note: note ?? "",
    });

    if (result.success) {
      setErrors({});
      return true;
    }

    const fieldErrors = result.error.flatten().fieldErrors;
    setErrors({
      interviewDate: fieldErrors.interviewDate?.[0],
      location: fieldErrors.location?.[0],
      note: fieldErrors.note?.[0],
    });
    return false;
  };

  const handleNextStep = async () => {
    if (currentStageIndex < STAGES.length - 1) {
      if (currentStageIndex + 1 < 2) 
        handlEditStatus(currentStageIndex + 1);
      setCurrentStageIndex(currentStageIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentStageIndex > 0) {
      if (currentStageIndex - 1 < 2) 
        handlEditStatus(currentStageIndex - 1);
      setCurrentStageIndex(currentStageIndex - 1);
    }
  }

  useEffect(() => {
    if (interview) {
      if (interview.interviewDate) {
        const parsed = new Date(String(interview.interviewDate).replace(" ", "T"));
        if (!Number.isNaN(parsed.getTime())) {
          setIntervivewDate(parsed);
        }
      }
      if (interview.location) {
        setLocation(interview.location);
      }
      setNote(interview.notes || "");
    }
  }, [interview]);

  const interviewSwetcher = () => {
    if (!validateInterview())
        return;
    if (!interview?.id)
        handleInterview();
    else
        handleEditInterview("SCHEDULED");
  };

  return (
    <div className="px-6 md:px-8 mt-4 h-full">
      <h2 className="text-base font-bold  text-gray-700 tracking-wider mb-5">Current Stage</h2>

      <div className="w-full grid grid-cols-4 gap-2 text-center">
        {STAGES.map((stage, index) => {
          const isPassedOrActive = index <= currentStageIndex;

          return (
            <button
              key={stage.label}
              type="button"
              className={`transition-colors py-2 flex justify-center items-center font-bold tracking-wider text-md ${
                isPassedOrActive
                  ? 'bg-global text-white'
                  : 'bg-global/5 text-global'
              }`}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

      <div className=" h-full w-full   mt-7">
        <h1 className="text-base font-bold text-gray-700 tracking-wider mb-5 text-md">Stage Info</h1>

        {currentStageIndex === 0 && <InReviewStage  />}
        {currentStageIndex === 1 && <ShortlistedStage  />}
        {currentStageIndex === 2 && <InterviewStage errors={errors} onClick={interviewSwetcher} interview={interview} note={note} setNote={setNote} interviewDate={interviewDate} location={location} setIntervivewDate={setIntervivewDate} setLocation={setLocation} />}
        {(currentStageIndex === 3 || currentStageIndex === 4) && <HiredStage handlEditStatus={handlEditStatus} handleEditInterview={handleEditInterview} application={application}/>}

        <div className="pt-2  flex justify-between items-center mt-5">
          {
            currentStageIndex > 0 &&
                        <button
            type="button"
            onClick={()=>handleBack()}
            className="px-5 py-2.5 border border-global text-global font-bold text-xs  transition-colors cursor-pointer"
            >
            Back
          </button>
          }
            {
              currentStageIndex < 3 && 
              <button
                type="button"
                onClick={handleNextStep}
                className="px-5 py-2.5 bg-global/10 text-global font-bold text-xs hover:bg-global hover:text-white transition-colors cursor-pointer"
              >
                Move To Next Step
              </button>
            }
        </div>
      </div>
    </div>
  );
}

export default ApplicationProcess;