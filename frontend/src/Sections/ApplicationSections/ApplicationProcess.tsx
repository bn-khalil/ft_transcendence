import { useState } from 'react';
import { ShortlistedStage } from './ShortlistedStage';
import { InterviewStage } from './InterviewStage';
import { HiredStage } from './HiredStage';
import { InReviewStage } from './InReviewStage';

const STAGES = [
  { label: 'In-Review' },
  { label: 'Shortlisted' },
  { label: 'Interview' },
  { label: 'Hired / Rejected' },
];

function ApplicationProcess({setStage}:{setStage: any}) {
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);

  const handleNextStep = () => {
    if (currentStageIndex < STAGES.length - 1) {
      setCurrentStageIndex((prev) => prev + 1);
    }
    setStage(currentStageIndex)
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
              onClick={() =>( setCurrentStageIndex(index), setStage(index))}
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

        {currentStageIndex === 0 && <InReviewStage onNext={handleNextStep} />}
        {currentStageIndex === 1 && <ShortlistedStage onNext={handleNextStep} />}
        {currentStageIndex === 2 && <InterviewStage onNext={handleNextStep} />}
        {currentStageIndex === 3 && <HiredStage />}
      </div>
    </div>
  );
}

export default ApplicationProcess;