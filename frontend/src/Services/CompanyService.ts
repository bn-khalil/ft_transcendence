import * as companyApi from "../network/lib/company";

export async function getAllCompanies({page, size}: any) {
    try {
        const response = await companyApi.getAllCompanies({ page, size });
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
}

export const getCompanyById = async (companyId: string) => {
    try {
        const response = await companyApi.getCompanyById(companyId);
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
};

export const getCurrentCompany = async () => {
    try {
        const response = await companyApi.getCompanyProfile();
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error";
    }
};
