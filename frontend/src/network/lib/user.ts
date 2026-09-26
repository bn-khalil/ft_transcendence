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

export async function updateAbout(data) {
    return await axiosClient.post(`${url}/updateAbout`, data);
}

export async function createExperience(data) {
    return await axiosClient.post("/experiences", data);
}

export async function getExperiences()
{
    return await axiosClient.get("/experiences");
}
export async function updateExperience(id, data){
    return await axiosClient.patch(`/experiences/${id}`, data);
}
export async function removeExperience(id){
    return await axiosClient.delete(`/experiences/${id}`);
}

export async function createEducation(data){
    return await axiosClient.post("/educations", data);
}
export async function getEducations(){
    return await axiosClient.get("/educations");
}
export async function updateEducation(id, data){
    return await axiosClient.patch(`/educations/${id}`, data);
}
export async function removeEducation(id){
    return await axiosClient.delete(`/educations/${id}`);
}

export async function createSkill(data){
    return await axiosClient.post("/skills", data);
}
export async function getSkills(){
    return await axiosClient.get("/skills");
}
export async function updateSkill(id, data){
    return await axiosClient.patch(`/skills/${id}`, data);
}
export async function removeSkill(id)
{
    return await axiosClient.delete(`/skills/${id}`)
}
