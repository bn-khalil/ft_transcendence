import { ArrowLeft, ChevronLeft, OctagonX, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { HttpStatusCode } from 'axios';
import CreateOfferStepSection from '../../Sections/OfferSections/CreateOfferStepSection';
import BasicInfo from '../../Sections/OfferSections/BasicInfo';
import OfferDetailInfo from '../../Sections/OfferSections/OfferDetailInfo';
import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import { closeOffer, deleteOffer, editOffer, getOffer } from '../../Services/OfferServices';
import { basicInfoSchema, offerDetailSchema } from '../../Services/Schemas';
import { useMessage } from '../../context/MessageContext';
import useCompanyStore from '../AuthPages/Companystore';
import type { BasicInfoErrors, CreateOffer, Offer, OfferDtailErrors } from '../../Services/Types';

function CompanyOfferDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offerDetails, setOfferDetails] = useState<Offer>();
  const [isEditing, setIsEditing] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [offer, setOffer] = useState<CreateOffer>();
  const [errors, setErrors] = useState<BasicInfoErrors>({});
  const [errorsDetails, setErrorsDetails] = useState<OfferDtailErrors>({});
  const [lon, setLon] = useState<number>(0);
  const [lat, setLat] = useState<number>(0);
  const { showMessage } = useMessage();
  const company = useCompanyStore((state) => state.company);

  const fetchOfferData = async () => {
    try {
      if (!id) {
        navigate('/company/offers');
        return;
      }
      const response = await getOffer(id);
      if (response && response.status == HttpStatusCode.Ok) {
        setOfferDetails(response.data);
        setOffer(response.data);
        setLat(response.data.latitude ?? 0);
        setLon(response.data.longitude ?? 0);
      }
    } catch (error: any) {
      const errorMsg: string = error?.message || 'Failed to load offer. Please try again.';
      showMessage('error', errorMsg, 'Loading Failed');
      navigate('/company/offers');
    }
  };

  useEffect(() => {
    fetchOfferData();
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    try {
      const response = await deleteOffer(id);
      if (response.status === HttpStatusCode.NoContent || response.status === HttpStatusCode.Ok) {
        showMessage('success', 'Offer deleted successfully', 'Delete Offer');
        navigate('/company/offers');
      }
    } catch (error: any) {
      const errorMsg: string = error?.message || 'Failed to Delete offer. Please try again.';
      showMessage('error', errorMsg, 'Delete Failed');
    }
  };

  const handleCloseOffer = async () => {
    if (!id) return;
    try {
      const response = await closeOffer(id);
      if (response && response.status === HttpStatusCode.Ok) {
        setOfferDetails(response.data);
        setOffer(response.data);
        showMessage('success', 'Offer closed successfully', 'Close Offer');
      }
    } catch (error: any) {
      const errorMsg: string = error?.message || 'Failed to close offer. Please try again.';
      showMessage('error', errorMsg, 'Close Failed');
    }
  };

  const isClosed = !!offerDetails?.offerEndsAt
    && new Date(String(offerDetails.offerEndsAt).replace(' ', 'T')) < new Date();

  const validateBasicInfo = (): boolean => {
    const result = basicInfoSchema.safeParse({
      offerTitle: offer?.offerTitle ?? '',
      offerCityName: offer?.offerCityName ?? '',
      offerEndsAt: offer?.offerEndsAt ?? '',
      jobType: offer?.jobType ?? '',
      offerCategories: offer?.offerCategories ?? [],
    });

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      setErrors({
        offerTitle: formatted.offerTitle?.[0],
        offerCityName: formatted.offerCityName?.[0],
        offerEndsAt: formatted.offerEndsAt?.[0],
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
      offerAdditions: offer?.offerAdditions ?? [],
      offerBio: offer?.offerBio ?? '',
      offerResponsibilities: offer?.offerResponsibilities ?? [],
      offerRequirements: offer?.offerRequirements ?? [],
    });

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      setErrorsDetails({
        offerBio: formatted.offerBio?.[0],
        offerAdditions: formatted.offerAdditions?.[0],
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
        `https://nominatim.openstreetmap.org/search?format=json&city=${encodeURIComponent(cityName)}`,
      );
      const results = await res.json();

      if (!results || results.length === 0) {
        setErrors((prev) => ({ ...prev, offerCityName: 'The city name does not exist' }));
        return false;
      }

      setLat(parseFloat(results[0].lat));
      setLon(parseFloat(results[0].lon));
      return true;
    } catch (error) {
      setErrors((prev) => ({ ...prev, offerCityName: 'Could not verify city location' }));
      return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      const isFormValid = validateBasicInfo();
      if (!isFormValid)
        return;

      const isCityValid = await checkLocation(offer?.offerCityName || '');
      if (isCityValid == true)
        setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep > 1)
      setCurrentStep((prev) => prev - 1);
  };

  const handleEditOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (offer == null || !id)
      return;
    try {
      const data: CreateOffer = {
        offerTitle: offer?.offerTitle ?? '',
        offerBio: offer?.offerBio ?? '',
        jobType: offer?.jobType ?? '',
        offerCityName: offer?.offerCityName ?? '',
        offerEndsAt: offer?.offerEndsAt,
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
      const response = await editOffer(id, data);
      if (response && response.status == HttpStatusCode.Ok) {
        setOfferDetails(response.data);
        setOffer(response.data);
        setIsEditing(false);
        setCurrentStep(1);
        showMessage('success', 'Offer updated successfully', 'Edit Offer');
      }
    } catch (error: any) {
      const errorMsg: string = error?.message || 'Failed to edit offer. Please try again.';
      showMessage('error', errorMsg, 'Failed Edit Process');
    }
  };

  if (!isEditing) {
    return (
      <div className="flex flex-col h-full max-h-[calc(100vh-4.5rem)] bg-white overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 py-5 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-4">
            <ArrowLeft onClick={() => navigate('/company/offers')} className="cursor-pointer text-slate-900 w-5 h-5" />
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {offerDetails?.offerTitle || 'Offer Details'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {!isClosed && (
              <button
                type="button"
                onClick={handleCloseOffer}
                className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 font-bold text-xs cursor-pointer transition-colors rounded-xs"
              >
                <OctagonX className="w-4 h-4" />
                Close
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOffer(offerDetails);
                setCurrentStep(1);
                setErrors({});
                setErrorsDetails({});
                setIsEditing(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-global/10 text-global hover:bg-global hover:text-white font-bold text-xs cursor-pointer transition-colors rounded-xs"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 hover:border-rose-300 font-bold text-xs cursor-pointer transition-colors rounded-xs"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          <DetailsOfferSection offer={offerDetails} className="w-full px-4 sm:px-6 md:px-8 py-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-4.5rem)] px-4 sm:px-6 md:px-8 py-5 overflow-hidden">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <ArrowLeft onClick={() => setIsEditing(false)} className="cursor-pointer text-slate-900 w-5 h-5" />
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Edit Job</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 pr-2 pb-6 w-full">
        <div className="space-y-6 w-full">
          <CreateOfferStepSection currentStep={currentStep} />

          {currentStep === 1 ? (
            <BasicInfo offer={offer} setOffer={setOffer} errors={errors} />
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
                onClick={(e) => handleEditOffer(e)}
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
  );
}

export default CompanyOfferDetailsPage;
