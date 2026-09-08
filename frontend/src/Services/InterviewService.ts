import { apiClient } from "./api";
import type { InterviewDto } from "./Types";


export const createOrEditInterview = async(applicationId: string, interview: InterviewDto) => {
    try {
        const response = await apiClient.patch(`/interview/${applicationId}/edit`, interview);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const getInterviewWithApplicationId = async(applicationId: string) => {
    try {
        const response = await apiClient.get(`/interview/${applicationId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}