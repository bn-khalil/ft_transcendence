import { axiosClient } from "../apiClient";

const url = "/users"

export async function getUserProfile() {
    return await axiosClient.get(`${url}/profile`);
}

export async function getUserProfileWithID(data: any) {
    return await axiosClient.get(`${url}/getUser/${data.id}`);
}

export async function uploadUserPhoto(data: any) {
    return await axiosClient.post(`${url}/upload`, data);
}

export async function updateUser(data: any) {
    return await axiosClient.patch(`${url}`, data);
}