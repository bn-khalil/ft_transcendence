import { axiosClient } from "../apiClient";

const url = "/auth"

export async function getAuthProfile() {
    return await axiosClient.get(`${url}/profile`);
}

export async function getAuthProfileWithID(data: any) {
    return await axiosClient.get(`${url}/getUser/${data.id}`);
}

export async function deleteUser() {
    return await axiosClient.delete(`${url}/delete`);
}

export async function updateUserRole(data: any) {
    return await axiosClient.post(`${url}/updaterole`, data);
}

export async function updateUserName(data: any) {
    return await axiosClient.post(`${url}/updateUserName`, data);
}

export async function updateUserEmail(data: any) {
    return await axiosClient.post(`${url}/updateEmail`, data);
}

export async function updateUserPassword(data: any) {
    return await axiosClient.post(`${url}/updatePassword`, data);
}

export async function signin(data: any) {
    return await axiosClient.post(`${url}/signin`, data);
}

export async function signup(data: any) {
    return await axiosClient.post(`${url}/signup`, data);
}
