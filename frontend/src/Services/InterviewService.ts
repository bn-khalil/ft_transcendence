import { apiClient } from "./api";
import type { InterviewDto } from "./Types";

 

export const createInterView = async(interview: InterviewDto) => {
    try {
        const response = await apiClient.post(`/interview/create`, interview);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}

export const EditInterview = async(interviewId: string, interview: InterviewDto) => {
    try {
        const response = await apiClient.patch(`/interview/${interviewId}/edit`, interview);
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

export const deleteInterview = async(interviewId: string) => {
    try {
        const response = await apiClient.delete(`/interview/${interviewId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}
