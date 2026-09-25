// @ts-nocheck
import { axiosClient } from "../apiClient";

const url = "/users"

export async function getUserProfile() {
    return await axiosClient.get(`${url}/profile`);
}

export async function getUserProfileWithID(data) {
    return await axiosClient.get(`${url}/getUser/${data.id}`);
}

export async function uploadUserPhoto(data) {
    return await axiosClient.post(`${url}/upload`, data);
}

export async function updateUser(data) {
    return await axiosClient.patch(`${url}`, data);
}

export function updateAbout(data) {
    return axiosClient.post(`${url}/updateAbout`, data);
}

export const createExperience = (data) => axiosClient.post("/experiences", data);
export const getExperiences = () => axiosClient.get("/experiences");
export const updateExperience = (id, data) => axiosClient.patch(`/experiences/${id}`, data);
export const removeExperience = (id) => axiosClient.delete(`/experiences/${id}`);

export const createEducation = (data) => axiosClient.post("/educations", data);
export const getEducations = () => axiosClient.get("/educations");
export const updateEducation = (id, data) => axiosClient.patch(`/educations/${id}`, data);
export const removeEducation = (id) => axiosClient.delete(`/educations/${id}`);

export const createSkill = (data) => axiosClient.post("/skills", data);
export const getSkills = () => axiosClient.get("/skills");
export const updateSkill = (id, data) => axiosClient.patch(`/skills/${id}`, data);
export const removeSkill = (id) => axiosClient.delete(`/skills/${id}`);
