import { serviceFailure } from "../utils/serviceFailure";
import type { AxiosRequestConfig } from "axios";
import { apiClient } from "./api";
import type { Application, ApplicationsCompany, ApplicationsList, Page } from "./Types";

type PageQuery = { page: number; size: number };
type ApplicationPage<T> = Page & { content: T[] };

export const createApplication = async (application: Application, resumeFile: File, onUploadProgress?: AxiosRequestConfig["onUploadProgress"]) => {

    const formData = new FormData();

    const jsonBlob = new Blob([JSON.stringify(application)], {
        type: 'application/json',
    });
    try {
        formData.append('applicationData', jsonBlob);
        formData.append('resume', resumeFile);
        const response = await apiClient.post("/offers/applications", formData, { onUploadProgress });
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const getApplicationsByUser = async(userId: string, { page, size }: PageQuery, category?: string) => {
    try {
        const response = await apiClient.get<ApplicationPage<ApplicationsList>>(`/user/${userId}/applications`, {params:{
            page: page,
            size: size,
            category: category
        }})
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const getApplicationsByCompany = async(companyId: string, { page, size, search }: PageQuery & { search?: string }, category?: string) => {
    try {
        const response = await apiClient.get<ApplicationPage<ApplicationsCompany>>(`/company/${companyId}/applications`, {params:{
            page: page,
            size: size,
            category: category || undefined,
            search: search || undefined
        }})
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


export const getApplication = async(applicationId: string) => {
    try {
        const response = await apiClient.get<Application>(`/application/${applicationId}`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


export const editApplicationStatus = async(applicationId: string, object: { reviewProcess: NonNullable<Application["reviewProcess"]> }) => {
    try {
        const response = await apiClient.patch<Application>(`/application/${applicationId}`, object);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


export const getApply = async(offerId: string, userId: string) => {
    try {
        const response = await apiClient.get(`/offer/${offerId}/user/${userId}/application`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


export const getResume = async(applicationId: string) => {
    try {
        const response = await apiClient.get<Blob>(`/applications/${applicationId}/resume`, {
            responseType: "blob",
        });
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const getFullApplicationDetails = async(applicationId: string) => {
    try {
        const response = await apiClient.get<Application>(`/application/${applicationId}`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


export const deleteApplication = async(applicationId: string) => {
    try {
        const response = await apiClient.delete(`/application/${applicationId}`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}


