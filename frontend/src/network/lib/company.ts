import { axiosClient } from "../apiClient";
import { apiClient } from "../../Services/api";

const url = "/company"

export async function getCompanyProfile() {
	return await axiosClient.get(`${url}/profile`);
}

export const updateCompanyProfile = (company) => apiClient.put(`/companies/${company.id}`, company);

export async function uploadCompanyImage(companyId, file) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await apiClient.post(`/companies/${companyId}/upload-image`, form);
	return data.url;
}
