import { useEffect, useState } from 'react';
import { ShortlistedStage } from './ShortlistedStage';
import { InterviewStage } from './InterviewStage';
import { HiredStage } from './HiredStage';
import { InReviewStage } from './InReviewStage';
import type { Application } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import { editApplicationStatus } from '../../Services/ApplicationServices';
import { statues } from '../../constants/Filters';

const STAGES = [
  { label: 'In-Review' },
  { label: 'Shortlisted' },
  { label: 'Interview' },
  { label: 'Hired / Rejected' },
];

export interface ApplicationProcessProps {
  setStage: any,
  application?: Application,
  currentStageIndex: number,
  setCurrentStageIndex: any
}

function ApplicationProcess({setStage, application, currentStageIndex, setCurrentStageIndex}:ApplicationProcessProps) {

  if (!application)
      return;
  const handlEditStatus = async(stage: number) => {
    try {
        const response = await editApplicationStatus(application.id, {reviewProcess: statues[stage]});
        if (response && response.status == HttpStatusCode.Ok){
            console.log(response)
        }
    } catch (error: any) {
      console.log(error)
    }
  }


  const handleNextStep = () => {
    if (currentStageIndex < STAGES.length - 1) {
      setCurrentStageIndex(currentStageIndex + 1);
      if (currentStageIndex + 1 != 3)
        handlEditStatus(currentStageIndex + 1);
    }
    setStage(currentStageIndex);
  };

  const handleBack = () => {
    if (currentStageIndex > 0) {
      setCurrentStageIndex(currentStageIndex - 1);
      handlEditStatus(currentStageIndex - 1);
    }
  }
  console.log(currentStageIndex)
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
              // onClick={() =>( setCurrentStageIndex(index), setStage(index))}
              className={`cursor-pointer transition-colors py-2 flex justify-center items-center font-bold tracking-wider text-md ${
                isPassedOrActive
                  ? 'bg-global text-white'
                  : 'bg-global/5 text-global hover:bg-global/10'
              }`}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

      <div className=" h-full w-full  mt-7">
        <h1 className="text-base font-bold text-gray-700 tracking-wider mb-5 text-md">Stage Info</h1>

        {currentStageIndex === 0 && <InReviewStage  />}
        {currentStageIndex === 1 && <ShortlistedStage  />}
        {currentStageIndex === 2 && <InterviewStage  />}
        {(currentStageIndex === 3 || currentStageIndex === 4) && <HiredStage handlEditStatus={handlEditStatus}/>}

        <div className="pt-2 flex justify-between items-center mt-5">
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