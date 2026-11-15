import { ArrowLeft, ChevronLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import CreateOfferStepSection from '../../Sections/OfferSections/CreateOfferStepSection';
import type { BasicInfoErrors, CreateOffer, OfferDtailErrors } from '../../Services/Types';
import BasicInfo from '../../Sections/OfferSections/BasicInfo';
import OfferDetailInfo from '../../Sections/OfferSections/OfferDetailInfo';
import { HttpStatusCode } from 'axios';
import { createOffer } from '../../Services/OfferServices';
import { useMessage } from '../../context/MessageContext';
import { basicInfoSchema, offerDetailSchema } from '../../Services/Schemas';
import useCompanyStore from '../AuthPages/Companystore';
import { getFollowers, sendNotification } from '../../network/lib/user';

function CreateOfferPage() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [offer, setOffer] = useState<CreateOffer>();
    const [errors, setErrors] = useState<BasicInfoErrors>({});
    const [errorsDetails, setErrorsDetails] = useState<OfferDtailErrors>({});
    const [lon, setLon] = useState<number>(0);
    const [lat, setLat] = useState<number>(0);
    const {showMessage} = useMessage();
    const company = useCompanyStore((state) => state.company)

    const me = async () => {
              const res = await getFollowers();
        console.log(res)
        if (res && res.status === HttpStatusCode.Ok){
          console.log(res.data)

        }
    }
    useEffect(()=>{
      me();
    },[]);

    const validateBasicInfo = (): boolean => {
          const result = basicInfoSchema.safeParse({
            offerTitle: offer?.offerTitle ?? "",
            offerCityName: offer?.offerCityName ?? "",
            jobType: offer?.jobType ?? "",
            offerCategories: offer?.offerCategories ?? [],
          });

        if (!result.success) {
            const formatted = result.error.flatten().fieldErrors;
            setErrors({
                offerTitle: formatted.offerTitle?.[0],
                offerCityName: formatted.offerCityName?.[0],
                jobType: formatted.jobType?.[0],
                offerCategories: formatted.offerCategories?.[0],
            });
            return false;
        }

        setErrors({});
        if (offer?.offerCityName) {
            checkLocation(offer.offerCityName);
        }
        return true;
    };

    const validateOfferDetails = (): boolean => {
        const result = offerDetailSchema.safeParse({
            offerBio: offer?.offerBio ?? "",
            offerResponsibilities: offer?.offerResponsibilities ?? [],
            offerRequirements: offer?.offerRequirements ?? [],
        });

        if (!result.success) {
            const formatted = result.error.flatten().fieldErrors;
            setErrorsDetails({
                offerBio: formatted.offerBio?.[0],
                offerResponsibilities: formatted.offerResponsibilities?.[0],
                offerRequirements: formatted.offerRequirements?.[0],
            });
            return false;
        }

        setErrorsDetails({});
        return true;
    };

    const checkLocation = async (cityName: string): Promise<boolean> => {
      try {
          const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&city=${encodeURIComponent(cityName)}`
          );
          const results = await res.json();

          if (!results || results.length === 0) {
              setErrors((prev) => ({ ...prev, offerCityName: "The city name does not exist" }));
              return false;
          }

          setLat(parseFloat(results[0].lat));
          setLon(parseFloat(results[0].lon));
          return true;
      } catch (error) {
          setErrors((prev) => ({ ...prev, offerCityName: "Could not verify city location" }));
          return false;
      }
    };

    const handleNext = async () => {
        if (currentStep === 1) {
            const isFormValid = validateBasicInfo();
            if (!isFormValid) 
                return;

            const isCityValid = await checkLocation(offer?.offerCityName || "");
            if (isCityValid == true)
                setCurrentStep(2);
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
                companyId: company.id,
            };
            if (!validateOfferDetails())
              return;
            data.latitude = lat;
            data.longitude = lon;
            const response = await createOffer(data);
            if (response && response.status == HttpStatusCode.Created){
              navigate("/company/offers");
            	showMessage('success', "New offer created seccussful", "Create Offer");
              const res = await getFollowers();
              if (res && res.status === HttpStatusCode.Ok){
                res?.data?.map( async (followerId: string)=> await sendNotification({
                  recipientId: followerId,
                  type: "CREATE_OFFER",
                  message: `${company.name} has a new offer`,
                  link: `/job/${response?.data?.id}`
              }))
              }
              // const res = await sendNotification({
              //     recipientId: companyId,
              //     type: "FOLLOW",
              //     message: "Followed you",
              //     link: `/users/${user.id}`
              // });
            }
        } catch (error: any) {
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