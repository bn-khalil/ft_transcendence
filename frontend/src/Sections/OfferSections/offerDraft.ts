import type { CreateOffer } from "../../Services/Types";

export function makeOfferDraft(): CreateOffer {
  return {
    offerTitle: "",
    offerBio: "",
    jobType: "",
    offerCityName: "",
    offerEndsAt: "",
    offerCategories: [],
    offerAdditions: [],
    latitude: 0,
    longitude: 0,
    offerResponsibilities: [],
    offerRequirements: [],
    companyId: "",
  };
}
