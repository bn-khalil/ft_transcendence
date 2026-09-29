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
export async function getExperiencesByUser() {
    return await axiosClient.get("/experiences/findByUser");
}
export async function updateExperience(data){
    return await axiosClient.patch(`/experiences`, data);
}
export async function removeExperience(id){
    return await axiosClient.delete(`/experiences`, {data: {id}});
}

export async function createEducation(data){
    return await axiosClient.post("/educations", data);
}
export async function getEducations(){
    return await axiosClient.get("/educations");
}
export async function getEducationsByUser(){
    return await axiosClient.get("/educations/findByUser");
}
export async function updateEducation(data){
    return await axiosClient.patch(`/educations`, data);
}
export async function removeEducation(id){
    return await axiosClient.delete(`/educations`, {data: {id}});
}

export async function createSkill(data){
    return await axiosClient.post("/skills", data);
}
export async function getSkills(){
    return await axiosClient.get("/skills");
}
export async function getSkillsByUser(){
    return await axiosClient.get("/skills/findByUser");
}
export async function updateSkill(data){
    return await axiosClient.patch(`/skills`, data);
}
export async function removeSkill(id)
{
    return await axiosClient.delete(`/skills`, {data: {id}})
}
