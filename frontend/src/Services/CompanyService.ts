import { apiClient } from "./api";


export const getCompanyById = async(companyId: string) => {
    try {
        const response = await apiClient.get(`/company/${companyId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}
