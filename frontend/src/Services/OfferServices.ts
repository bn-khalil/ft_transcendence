import { apiClient } from "./api"


export const offersList = async () => {
    try {
        const response = await apiClient.get("/offers");
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}