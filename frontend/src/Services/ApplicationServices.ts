import { apiClient } from "./api";
import type { Application } from "./Types";

export const createApplication = async (application: Application, resumeFile: File) => {

    const formData = new FormData();

    const test = {
        offerId: "c3f296c1-ff03-42b9-bb55-2238113eca23",
    userId: "7f4e9184-2e6c-48c8-b572-c5df0cb32115",
    reviewProcess: "IN_REVIEW",
    applicationEmail: "developer.candidate@gmail.com",
    applicationPhone: "+212612345678",
    applicationUrls: [
        "https://github.com/candidate-profile",
        "https://linkedin.com/in/candidate-profile"
    ],            isHired: false,
            isInReview: false,
            isInShortList: false,
            isInInterview: false,
            isRejected: false
    }

    const jsonBlob = new Blob([JSON.stringify(test)], {
        type: 'application/json',
    });
    try {
        formData.append('applicationData', jsonBlob, 'applicationData.json');
        formData.append('resume', resumeFile);
        const response = await apiClient.post("/offers/applications", formData);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}