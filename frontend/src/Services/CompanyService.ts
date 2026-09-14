import { apiClient } from "./api";


export const getCompanyById = async (companyId: string) => {
    try {
        const response = await apiClient.get(`/companies/${companyId}`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
};

export const getCurrentCompany = async () => {
    try {
        const response = await apiClient.get(`/companies/current`);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
};
