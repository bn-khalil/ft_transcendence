import { axiosClient } from "../apiClient";

const url = "/company"

export async function getCompanyProfile() {
	return await axiosClient.get(`${url}/profile`);
}
