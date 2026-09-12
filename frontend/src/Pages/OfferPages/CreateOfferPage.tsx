import { ArrowLeft, ChevronLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom';
import CreateOfferStepSection from '../../Sections/OfferSections/CreateOfferStepSection';
import Backdrop from '@mui/material/Backdrop';
import type { BasicInfoErrors, CreateOffer, MessageProps, Offer, OfferDtailErrors } from '../../Services/Types';
import BasicInfo from '../../Sections/OfferSections/BasicInfo';
import OfferDetailInfo from '../../Sections/OfferSections/OfferDetailInfo';
import {
  fromAddress,
  setKey
} from "react-geocode";
import { HttpStatusCode } from 'axios';
import { createOffer } from '../../Services/OfferServices';
import Message from '../../Components/Common/Message';
import { useMessage } from '../../context/MessageContext';
import useDataStore from '../AuthPages/store';



function CreateOfferPage() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [offer, setOffer] = useState<CreateOffer>();
    const [errors, setErrors] = useState<BasicInfoErrors>({});
    const [errorsDetails, setErrorsDetails] = useState<OfferDtailErrors>({});
	const [lon, setLon] = useState<number>(0);
	const [lat, setLat] = useState<number>(0);
	const {showMessage} = useMessage();
    const company = useDataStore(state=>state)


    const validateBasicInfo = (): boolean => {
        const errs: BasicInfoErrors = {};

        if (!offer?.offerTitle?.trim()) {
            errs.offerTitle = 'Job title is required';
        }
        if (!offer?.offerCityName?.trim()) {
            errs.offerCityName = 'Job city is required';
        } else {
			checkLocation(offer.offerCityName)
		}
        if (!offer?.jobType) {
            errs.jobType = 'Please select a job type';
        }
        if (!offer?.offerCategories || offer.offerCategories.length === 0) {
            errs.offerCategories = 'Please select at least one category';
        }
		


        setErrors(errs);
        return !errs.offerTitle && !errs.offerCityName && !errs.jobType && !errs.offerCategories;
    };

    const validateOfferDetails = (): boolean => {
      const errs: OfferDtailErrors = {};

      if (!offer?.offerBio?.trim()) {
          errs.offerBio = 'Job description is required';
      }
      if (!offer?.offerRequirements || offer.offerRequirements.length === 0 || !offer.offerRequirements[0]?.trim()) {
          errs.offerRequirements = 'Please provide at least one requirement';
      }
      if (!offer?.offerResponsibilities?.trim()) {
          errs.offerResponsibilities = 'Job responsibility is required';
      }

      setErrorsDetails(errs);
      return !errs.offerBio && !errs.offerRequirements && !errs.offerResponsibilities;
    };

	const checkLocation = async(offerCityName: string) => {
		    const res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&city=${encodeURIComponent(
                  offerCityName
              )}`
            );
            const results = await res.json();

            if (!results || results.length === 0) {
                setErrors((prev)=> ({...prev, offerCityName: "The city name is not exists"}))
                return;
            }
			setLat(parseFloat(results[0].lat));
			setLon(parseFloat(results[0].lon))
	}

    const handleNext = () => {
        if (currentStep === 1) {
            if (validateBasicInfo()) {
                setCurrentStep((prev) => prev + 1);
            }
        } else {
            setCurrentStep((prev) => prev + 1);
        }
    };


    const handleBack = () => {
        if (currentStep > 1)
            setCurrentStep((prev) => prev - 1);
    };

    const handleCrateNewOffer = async(e: React.FormEvent) =>{
        e.preventDefault();
        if (offer == null)
            return;
        try {
            const data: CreateOffer = {
                offerTitle: offer?.offerTitle ?? '',
                offerBio: offer?.offerBio ?? '',
                jobType: offer?.jobType ?? '',
                offerCityName: offer?.offerCityName ?? '',
                offerEndsAt: offer?.offerEndsAt ?? new Date(),
                offerCategories: offer?.offerCategories ?? [],
                offerAdditions: offer?.offerAdditions ?? [],
                latitude: 0,
                longitude: 0,
                offerResponsibilities: offer?.offerResponsibilities ?? [],
                offerRequirements: offer?.offerRequirements ?? [],
                companyId: company.id, // you should change in backend the from id == uuid
            };
            if (!validateOfferDetails())
              return;
			data.latitude = lat;
			data.longitude = lon;
            console.log(data);
            const response = await createOffer(data);
            console.log(response);
            if (response && response.status == HttpStatusCode.Created){
              navigate("/company/offers");
            	showMessage('success', "New offer created seccussful", "Create Offer")
            }
        } catch (error: any) {
			console.log(error)
			const errorMsg: string = error?.message || 'Failed to create offer. Please try again.'
            showMessage('error', errorMsg, "Failed Create Process")
        }
    }
  return (
<div className="flex flex-col h-full max-h-[calc(100vh-4.5rem)] px-8 py-5 bg-white overflow-hidden">
  
  <div className="flex items-center gap-4 mb-4">
    <ArrowLeft onClick={() => navigate(-1)} className="cursor-pointer text-slate-900 w-5 h-5" />
    <h1 className="text-xl font-bold tracking-tight text-slate-900">Post a Job</h1>
  </div>

  <div className="flex-1 overflow-y-auto min-h-0 pr-2 pb-6 w-full">
    <div className="space-y-6 w-full">
      <CreateOfferStepSection currentStep={currentStep} />

      {currentStep === 1 ? (
        <BasicInfo offer={offer} setOffer={setOffer} errors={errors}/>
      ) : (
        <OfferDetailInfo offer={offer} setOffer={setOffer} errors={errorsDetails} />
      )}
    </div>
  </div>

  <div className="border-t border-gray-200 pt-3 pb-1 shrink-0 bg-white w-full">
    <div className="flex justify-between items-center w-full">
      {currentStep > 1 ? (
        <>
            <button
            type="button"
            onClick={() => handleBack()}
            className="text-global font-bold text-sm cursor-pointer transition-colors flex items-center gap-1"
            >
            <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
                onClick={(e) => handleCrateNewOffer(e)}
                type="submit"
                className="px-6 py-2.5 bg-global hover:bg-[#ea6a0f] text-white font-bold text-sm cursor-pointer shadow-sm transition-colors rounded-xs ml-auto"
            >
            Submit
        </button>
        </>
      ) : (
        <button
                onClick={() => handleNext()}
                type="button"
                className="px-6 py-2.5 bg-global hover:bg-[#ea6a0f] text-white font-bold text-sm cursor-pointer shadow-sm transition-colors rounded-xs ml-auto"
            >
            Next Step
        </button>
      )}
    </div>
  </div>
	

</div>
  )
}

export default CreateOfferPage