// @ts-nocheck
import type { AxiosRequestConfig } from "axios";
import type { SendNotification } from "../../Services/Types";
import { axiosClient } from "../apiClient";

const url = "/users"

export async function getUserProfile() {
    return await axiosClient.get(`${url}/profile`);
}

export async function getUserProfileWithID(data) {
    return await axiosClient.get(`${url}/getUser/${data.id}`);
}

export async function getUserByAuthId(authId: string) {
    return await axiosClient.get(`${url}/byAuth/${authId}`);
}

export async function uploadUserPhoto(data: FormData, onUploadProgress?: AxiosRequestConfig["onUploadProgress"]) {
    return await axiosClient.post(`${url}/upload`, data, { onUploadProgress });
}

export async function updateUser(data) {
    return await axiosClient.patch(`${url}`, data);
}

export function updateAbout(data) {
    return axiosClient.post(`${url}/updateAbout`, data);
}

export function searchUsers(data) {
    return axiosClient.post(`${url}/searchUsers`, data);
}

export function createExperience(data) {
    return axiosClient.post("/experiences", data);
}

export function getExperiences(data)
{
    return axiosClient.get(`/experiences/findByUserId/${data.id}`);
}
export function getExperiencesByUser() {
    return axiosClient.get("/experiences/findByUser");
}
export function updateExperience(data){
    return axiosClient.patch(`/experiences`, data);
}
export function removeExperience(id){
    return axiosClient.delete(`/experiences`, {data: {id}});
}

export function createEducation(data){
    return axiosClient.post("/educations", data);
}
export function getEducations(data){
    return axiosClient.get(`/educations/findByUserId/${data.id}`);
}
export function getEducationsByUser(){
    return axiosClient.get("/educations/findByUser");
}
export function updateEducation(data){
    return axiosClient.patch(`/educations`, data);
}
export function removeEducation(id){
    return axiosClient.delete(`/educations`, {data: {id}});
}

export function createSkill(data){
    return axiosClient.post("/skills", data);
}
export function getSkills(data){
    return axiosClient.get(`/skills/findByUserId/${data.id}`);
}
export function getSkillsByUser(){
    return axiosClient.get("/skills/findByUser");
}
export function updateSkill(data){
    return axiosClient.patch(`/skills`, data);
}
export function removeSkill(id)
{
    return axiosClient.delete(`/skills`, {data: {id}});
}
export function getFriendShip(targetId)
{
    return axiosClient.get(`/friends/friendship`, {params: {targetId}});
}
export function getFollowers(){
    return axiosClient.get(`/friends/followers`);
}
export function sendReq(targetId)
{
    return axiosClient.post(`/friends/request`, {targetId});
}
export function accept(targetId)
{
    return axiosClient.put(`/friends/accept`, {targetId});
}
export function unfollow(targetId)
{
    return axiosClient.delete(`/friends/unfollow`, {data: {targetId}});
}
export function block(targetId)
{
    return axiosClient.post(`/friends/block`, {targetId});
}
export function unblock(targetId)
{
    return axiosClient.put(`/friends/unblock`, {targetId});
}
export function sendNotification(notification: SendNotification)
{
    return axiosClient.post(`/notifications`, notification);
}
