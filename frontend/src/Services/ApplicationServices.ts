import type { AxiosRequestConfig } from "axios";
import { apiClient } from "./api";
import type { Application } from "./Types";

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
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const getApplicationsByUser = async(userId: string, {page, size}:any, category?: string) => {
    try {
        const response = await apiClient.get(`/user/${userId}/applications`, {params:{
            page: page,
            size: size,
            category: category
        }})
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const getApplicationsByCompany = async(companyId: string, {page, size, search}:any, category?: string) => {
    try {
        const response = await apiClient.get(`/company/${companyId}/applications`, {params:{
            page: page,
            size: size,
            category: category || undefined,
            search: search || undefined
        }})
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


export const getApplication = async(applicationId: string) => {
    try {
        const response = await apiClient.get(`/application/${applicationId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


export const editApplicationStatus = async(applicationId: string, object: any) => {
    try {
        const response = await apiClient.patch(`/application/${applicationId}`, object);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


export const getApply = async(offerId: string, userId: string) => {
    try {
        const response = await apiClient.get(`/offer/${offerId}/user/${userId}/application`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


export const getResume = async(applicationId: string) => {
    try {
        const response = await apiClient.get(`/applications/${applicationId}/resume`, {
            responseType: "blob",
        });
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const getFullApplicationDetails = async(applicationId: string) => {
    try {
        const response = await apiClient.get(`/application/${applicationId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


export const deleteApplication = async(applicationId: string) => {
    try {
        const response = await apiClient.delete(`/application/${applicationId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}


