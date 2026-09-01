import { ArrowLeft, Backpack, Briefcase, ChevronDown, ChevronLeft, FileText, Gift } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import CreateOfferStepSection from '../../Sections/OfferSections/CreateOfferStepSection';
import PersonalInfo from '../../Sections/OfferSections/PersonalInfo';
import ProfessionalINfo from '../../Sections/OfferSections/ProfessionalINfo';
import Backdrop from '@mui/material/Backdrop';

function CreateOfferPage() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [jobtypes, setJobTypes] = useState<String[]>([]);

    const handleBack = () => {
        if (currentStep > 1)
            setCurrentStep((prev) => prev - 1);
    };


	const handleJobTypesChange = (jobType: string) => {
		setJobTypes((prev)=> {
			let updated = jobtypes;
			if (prev.includes(jobType))
				updated = prev.filter((item) => item !== jobType);
			else
				updated = [...prev, jobType];
			return updated;
		})
    }
  return (
    <div className='p-8 h-screen flex flex-col overflow-hidden'>
        <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex text-slate-900 items-center gap-4">
                <ArrowLeft onClick={() => navigate(-1)} className="cursor-pointer" />
                <h1 className="text-lg font-bold tracking-wider">Post a Job</h1>
            </div>
        </div>

        <div className="flex flex-col h-[93%] justify-between">
                <CreateOfferStepSection currentStep={currentStep}/>

                {
                    currentStep == 1 ?
                        <PersonalInfo handleJobTypesChange={handleJobTypesChange}/>
                    : 
                        <ProfessionalINfo/>
                }


            <div className="flex justify-end pt-4 border-t border-gray-200">
                <div className="space-x-6 flex">
                    <button className={`${currentStep == 1 ?"hidden":""}   text-global font-bold text-sm cursor-pointer transition-colors flex items-center gap-1`} onClick={()=>handleBack()}> <ChevronLeft/>  Back</button>
                    <button
                        onClick={()=>setCurrentStep(currentStep + 1)}
                        type="button"
                        className="px-6 py-2.5 bg-global hover:bg-[#ea6a0f] text-white font-bold text-sm cursor-pointer shadow-sm transition-colors"
                    >
                        Next Step
                    </button>

                </div>
            </div>
        </div>

    </div>
  )
}

export default CreateOfferPage