
import { apiClient } from "./api"
import type { CreateOffer, searchQueries } from "./Types";

export const offersList = async (searchObject: searchQueries ) => {
    try {
        const response = await apiClient.get("/offers",{
            params:{
                page: searchObject?.page,
                size: searchObject?.size || 7,
                search: searchObject?.searchKey || undefined,
                categories: searchObject?.categories,
                jobtypes: searchObject?.jobTypes,
                userLon: searchObject?.userLon || 0.0,
                userLat: searchObject?.userLat || 0.0
            }
        });
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const getOffer = async (id: string) => {
    try {
        const response = await apiClient.get(`/offers/${id}`)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}



export const getOffersByCompany = async(companyId: string, {page, size}:any) => {
    try {
        const response = await apiClient.get(`/company/${companyId}/offers`, {params:{
            page: page,
            size: size
        }})
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const createOffer = async(offer: CreateOffer) => {
    try {
        const response = await apiClient.post(`/offers`, offer)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const editOffer = async(offerId: string, offer: CreateOffer) => {
    try {
        const response = await apiClient.patch(`/offers/${offerId}`, offer)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const closeOffer = async(offerId: string) => {
    try {
        const response = await apiClient.patch(`/offers/${offerId}/close`)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const deleteOffer = async(offerId: string) => {
    try {
        const response = await apiClient.delete(`/offers/${offerId}`, )
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}




