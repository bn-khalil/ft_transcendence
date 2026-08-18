import { axiosClient } from "../apiClient";

const url = "/users"

export function getUserProfile() {
    return axiosClient.get(`${url}/profile`);
}

export function uploadUserPhoto(data: any) {
    return axiosClient.post(`${url}/upload`, data);
}

export function updateUser(data: any) {
    return axiosClient.patch(`${url}`, data);
}