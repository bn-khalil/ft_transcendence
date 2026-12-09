import { serviceFailure } from "../utils/serviceFailure";
import * as companyApi from "../network/lib/company";

export async function getAllCompanies({ page, size, name = "" }: { page: number; size: number; name?: string }) {
    try {
        const response = await companyApi.getAllCompanies({ page, size, name });
        return response;
    } catch (error) {
        throw serviceFailure(error);
    }
}

export const getCompanyById = async (companyId: string) => {
    try {
        const response = await companyApi.getCompanyById(companyId);
        return response;
    } catch (error) {
        throw serviceFailure(error);
    }
};

export const getCurrentCompany = async () => {
    try {
        const response = await companyApi.getCompanyProfile();
        return response;
    } catch (error) {
        throw serviceFailure(error);
    }
};
