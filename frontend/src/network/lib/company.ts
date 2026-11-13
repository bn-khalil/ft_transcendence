import { axiosClient } from "../apiClient";

const url = "/company";

export async function getCompanyProfile() {
	return await axiosClient.get(`${url}/profile`);
}

export async function initializeCompanyProfile() {
	return await axiosClient.post(`${url}/init`);
}

export async function getAllCompanies(query = {}) {
	return await axiosClient.get(url, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}

export async function getCompanyById(companyId: string) {
	return await axiosClient.get(`${url}/${companyId}`);
}

export async function getCompanyByOwnerAuthId(authId: string) {
	return await axiosClient.get(`${url}/byOwner/${authId}`);
}

export async function updateCompanyProfile(company: { id: string; [field: string]: unknown }) {
	return await axiosClient.put(`${url}/${company.id}`, company);
}

export async function uploadCompanyImage(companyId: string, file: File) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await axiosClient.post(`${url}/${companyId}/upload-image`, form);
	const filename = data.url.split("/").pop();
	return `${axiosClient.defaults.baseURL}${url}/${companyId}/upload-image/${filename}`;
}

export async function getCompanyOffers(companyId: string, query = {}) {
	return await axiosClient.get(`${url}/${companyId}/offers`, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}

export async function getCompanyApplications(companyId: string, query = {}) {
	return await axiosClient.get(`${url}/${companyId}/applications`, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}
