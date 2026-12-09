import { serviceFailure } from "../utils/serviceFailure";
import { apiClient } from "./api";
import type { InterviewDto } from "./Types";

 

export const createInterView = async(interview: InterviewDto) => {
    try {
        const response = await apiClient.post<InterviewDto>(`/interview/create`, interview);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const EditInterview = async(interviewId: string, interview: InterviewDto) => {
    try {
        const response = await apiClient.patch<InterviewDto>(`/interview/${interviewId}/edit`, interview);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const getInterviewWithApplicationId = async(applicationId: string) => {
    try {
        const response = await apiClient.get<InterviewDto>(`/interview/${applicationId}`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}

export const deleteInterview = async(interviewId: string) => {
    try {
        const response = await apiClient.delete(`/interview/${interviewId}`);
        return response;
    } catch (error) {
        throw serviceFailure(error)
    }
}
