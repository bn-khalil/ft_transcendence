import { apiClient } from "./api";

export async function getAllCompanies({page, size}: any) {
    try {
        const response = await apiClient.get('/companies', {
            params: {
                page: page,
                size: size
            }
        });
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
}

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
