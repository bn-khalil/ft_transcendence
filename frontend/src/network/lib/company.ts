import type { AxiosRequestConfig } from "axios";
import { axiosClient } from "../apiClient";

const url = "/company";

export function getCompanyProfile() {
	return axiosClient.get(`${url}/profile`);
}

export function getAllCompanies(query = {}) {
	return axiosClient.get(url, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}

export function getCompanyById(companyId: string) {
	return axiosClient.get(`${url}/${companyId}`);
}

export function updateCompanyProfile(company: { id: string; [field: string]: unknown }) {
	return axiosClient.put(`${url}/${company.id}`, company);
}

export function deleteCompany(companyId: string) {
	return axiosClient.delete(`${url}/${companyId}`);
}

export async function getCompanyByOwnerAuthId(authId: string) {
	return await axiosClient.get(`${url}/byOwner/${authId}`);
}

export async function uploadCompanyImage(companyId: string, file: File, onUploadProgress?: AxiosRequestConfig["onUploadProgress"]) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await axiosClient.post(`${url}/${companyId}/upload-image`, form, { onUploadProgress });
	const filename = data.url.split("/").pop();
	return `${axiosClient.defaults.baseURL}${url}/${companyId}/upload-image/${filename}`;
}

export function deleteCompanyImage(companyId: string, filename: string) {
	return axiosClient.delete(`${url}/${encodeURIComponent(companyId)}/upload-image/${encodeURIComponent(filename)}`);
}

export function getCompanyOffers(companyId: string, query = {}) {
	return axiosClient.get(`${url}/${companyId}/offers`, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}

export function getCompanyApplications(companyId: string, query = {}) {
	return axiosClient.get(`${url}/${companyId}/applications`, {
		params: query,
		paramsSerializer: { indexes: null },
	});
}

export function getCompanyFollowStatus(companyId: string) {
    return axiosClient.get<string>("/friends/friendship", {
        params: { targetId: companyId, targetType: "COMPANY" },
    });
}

export function followCompany(companyId: string) {
    return axiosClient.post("/friends/followCompany", { targetId: companyId });
}

export function unfollowCompany(companyId: string) {
    return axiosClient.delete("/friends/unfollowCompany", {
        data: { targetId: companyId },
    });
}
