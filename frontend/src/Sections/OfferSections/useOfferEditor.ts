import { useState } from 'react';
import { CITIES } from '../../constants/cities';
import { basicInfoSchema, offerDetailSchema } from '../../Services/Schemas';
import type { BasicInfoErrors, CreateOffer, OfferDtailErrors } from '../../Services/Types';
import { makeOfferDraft } from './offerDraft';

export function useOfferEditor() {
  const [offer, setOffer] = useState<CreateOffer>(makeOfferDraft);
  const [original, setOriginal] = useState<CreateOffer>();
  const [currentStep, setCurrentStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<BasicInfoErrors>({});
  const [errorsDetails, setErrorsDetails] = useState<OfferDtailErrors>({});

  function begin(draft: CreateOffer) {
    setOriginal(draft);
    setOffer(draft);
    setCurrentStep(1);
    setErrors({});
    setErrorsDetails({});
  }

  async function next() {
    if (currentStep !== 1 || busy) return;
    const result = basicInfoSchema.safeParse(offer);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      setErrors({
        offerTitle: fields.offerTitle?.[0],
        offerCityName: fields.offerCityName?.[0],
        offerEndsAt: fields.offerEndsAt?.[0],
        jobType: fields.jobType?.[0],
        offerCategories: fields.offerCategories?.[0],
      });
      return;
    }

    setErrors({});
    const name = offer.offerCityName.trim();
    const savedCity = original?.offerCityName.toLowerCase() === name.toLowerCase() ? original : undefined;
    const knownCity = CITIES.find((city) => city.name !== 'Anywhere' && city.name.toLowerCase() === name.toLowerCase());
    if (savedCity || knownCity) {
      setOffer((previous) => ({
        ...previous, offerCityName: name,
        latitude: savedCity?.latitude ?? knownCity?.lat ?? 0,
        longitude: savedCity?.longitude ?? knownCity?.lon ?? 0,
      }));
      setCurrentStep(2);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&city=${encodeURIComponent(name)}`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (!response.ok) throw new Error('City lookup failed');
      const [location] = await response.json() as { lat: string; lon: string }[];
      if (!location || !Number.isFinite(Number(location.lat)) || !Number.isFinite(Number(location.lon))) {
        setErrors({ offerCityName: 'We couldn’t find that city. Check the spelling and try again.' });
        return;
      }
      setOffer((previous) => ({ ...previous, offerCityName: name, latitude: Number(location.lat), longitude: Number(location.lon) }));
      setCurrentStep(2);
    } catch {
      setErrors({ offerCityName: 'City lookup is unavailable. Try again in a moment.' });
    } finally {
      setBusy(false);
    }
  }

  function validateDetails() {
    const result = offerDetailSchema.safeParse(offer);
    if (result.success) {
      setErrorsDetails({});
      return true;
    }
    const fields = result.error.flatten().fieldErrors;
    setErrorsDetails({
      offerBio: fields.offerBio?.[0],
      offerAdditions: fields.offerAdditions?.[0],
      offerResponsibilities: fields.offerResponsibilities?.[0],
      offerRequirements: fields.offerRequirements?.[0],
    });
    return false;
  }

  return { offer, setOffer, currentStep, busy, setBusy, errors, errorsDetails, begin, next,
    back: () => setCurrentStep(1), validateDetails };
}
