import { axiosClient } from "../apiClient";

const url = "/auth"

export function getAuthProfile() {
    return axiosClient.get(`${url}/profile`);
}

export function updateUserRole(data: any) {
    return axiosClient.post(`${url}/updaterole`, data);
}

export function updateUserEmail(data: any) {
    return axiosClient.post(`${url}/updateEmail`, data);
}

export function updateUserPassword(data: any) {
    return axiosClient.post(`${url}/updatePassword`, data);
}

export function signin(data: any) {
    return axiosClient.post(`${url}/signin`, data);
}

export function signup(data: any) {
    return axiosClient.post(`${url}/signup`, data);
}
