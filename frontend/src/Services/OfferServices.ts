import { serviceFailure } from "../utils/serviceFailure";
import { apiClient } from "./api";
import type { CreateOffer, Offer, OfferDto, OfferList, Page, searchQueries } from "./Types";

export async function offersList(searchObject: searchQueries) {
  try {
    return await apiClient.get<Page & { content: OfferDto[] }>("/offers", {
      params: {
        page: searchObject.page,
        size: searchObject.size || 7,
        search: searchObject.searchKey || undefined,
        categories: searchObject.categories,
        jobtypes: searchObject.jobTypes,
        userLon: searchObject.userLon || 0,
        userLat: searchObject.userLat || 0,
      },
    });
  } catch (error) {
    throw serviceFailure(error);
  }
}

export async function getOffer(id: string) {
  try {
    return await apiClient.get<Offer>(`/offers/${id}`);
  } catch (error) {
    throw serviceFailure(error);
  }
}

export async function getOffersByCompany(companyId: string, params: { page: number; size: number }) {
  try {
    return await apiClient.get<Page & { content: OfferList[] }>(`/company/${companyId}/offers`, { params });
  } catch (error) {
    throw serviceFailure(error);
  }
}

export async function createOffer(offer: CreateOffer) {
  try {
    return await apiClient.post<Offer>("/offers", offer);
  } catch (error) {
    throw serviceFailure(error);
  }
}

export async function editOffer(offerId: string, offer: CreateOffer) {
  try {
    return await apiClient.patch<Offer>(`/offers/${offerId}`, offer);
  } catch (error) {
    throw serviceFailure(error);
  }
}

export async function deleteOffer(offerId: string) {
  try {
    return await apiClient.delete(`/offers/${offerId}`);
  } catch (error) {
    throw serviceFailure(error);
  }
}
