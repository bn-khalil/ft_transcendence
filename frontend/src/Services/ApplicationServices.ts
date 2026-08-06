import { apiClient } from "./api";
import type { Application } from "./Types";

export const createApplication = async (application: Application) => {
    try {
        const response = await apiClient.post(`/offers/applications`, application)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}