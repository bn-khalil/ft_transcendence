import { axiosClient } from "../apiClient";

import { getAuthProfile } from "./auth";

const url = "/company";

export async function getCompanyProfile(ownerId?: string) {
	if (!ownerId) ownerId = (await getAuthProfile()).data.id;
	return await axiosClient.get(`${url}/profile`, { params: { ownerId } });
}

export async function initializeCompanyProfile(authId: string) {
	return await axiosClient.post(`${url}/init`, { authId });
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

export async function updateCompanyProfile(company: { id: string; [field: string]: unknown }) {
	return await axiosClient.put(`${url}/${company.id}`, company);
}

export async function deleteCompany(companyId: string) {
	return await axiosClient.delete(`${url}/${companyId}`);
}

export async function uploadCompanyImage(companyId: string, file: File) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await axiosClient.post(`${url}/${companyId}/upload-image`, form);
	const filename = data.url.split("/").pop();
	return `${axiosClient.defaults.baseURL}${url}/${companyId}/upload-image/${filename}`;
}

export async function deleteCompanyImage(companyId: string, filename: string) {
	return await axiosClient.delete(`${url}/${companyId}/upload-image/${filename}`);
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

export function getCompanyFollowStatus(companyId: string) {
    return axiosClient.get<boolean>("/friends/follow_company", {
        params: { targetId: companyId },
    });
}

export function followCompany(companyId: string) {
    return axiosClient.post("/friends/follow_company", { targetId: companyId });
}

export function unfollowCompany(companyId: string) {
    return axiosClient.delete("/friends/follow_company", {
        data: { targetId: companyId },
    });
}
