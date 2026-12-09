import type { AxiosRequestConfig } from "axios";
import type { SendNotification, UserObject } from "../../Services/Types";
import { axiosClient } from "../apiClient";

const url = "/users";

type ProfileResponse = UserObject & { username?: string };
type ProfileId = { id: string };
type ProfileFieldUpdate = Partial<{
    firstname: string;
    lastname: string;
    number: string;
    gender: string;
    date: Date | string;
    headline: string;
    location: string;
}>;

export async function getUserProfile() {
    return await axiosClient.get<ProfileResponse>(`${url}/profile`);
}

export async function getUserProfileWithID(data: ProfileId) {
    return await axiosClient.get<ProfileResponse>(`${url}/getUser/${data.id}`);
}

export async function getUserByAuthId(authId: string) {
    return await axiosClient.get<ProfileResponse>(`${url}/byAuth/${authId}`);
}

export async function uploadUserPhoto(data: FormData, onUploadProgress?: AxiosRequestConfig["onUploadProgress"]) {
    return await axiosClient.post(`${url}/upload`, data, { onUploadProgress });
}

export async function updateUser(data: ProfileFieldUpdate) {
    return await axiosClient.patch(`${url}`, data);
}

export function updateAbout(data: { about: string }) {
    return axiosClient.post(`${url}/updateAbout`, data);
}

export function searchUsers(data: object) {
    return axiosClient.post(`${url}/searchUsers`, data);
}

export function createExperience(data: object) {
    return axiosClient.post("/experiences", data);
}

export function getExperiences(data: ProfileId)
{
    return axiosClient.get(`/experiences/findByUserId/${data.id}`);
}
export function getExperiencesByUser() {
    return axiosClient.get("/experiences/findByUser");
}
export function updateExperience(data: object){
    return axiosClient.patch(`/experiences`, data);
}
export function removeExperience(id: string){
    return axiosClient.delete(`/experiences`, {data: {id}});
}

export function createEducation(data: object){
    return axiosClient.post("/educations", data);
}
export function getEducations(data: ProfileId){
    return axiosClient.get(`/educations/findByUserId/${data.id}`);
}
export function getEducationsByUser(){
    return axiosClient.get("/educations/findByUser");
}
export function updateEducation(data: object){
    return axiosClient.patch(`/educations`, data);
}
export function removeEducation(id: string){
    return axiosClient.delete(`/educations`, {data: {id}});
}

export function createSkill(data: object){
    return axiosClient.post("/skills", data);
}
export function getSkills(data: ProfileId){
    return axiosClient.get(`/skills/findByUserId/${data.id}`);
}
export function getSkillsByUser(){
    return axiosClient.get("/skills/findByUser");
}
export function updateSkill(data: object){
    return axiosClient.patch(`/skills`, data);
}
export function removeSkill(id: string)
{
    return axiosClient.delete(`/skills`, {data: {id}});
}
export function getFriendShip(targetId: string)
{
    return axiosClient.get(`/friends/friendship`, {params: {targetId}});
}
export function getFollowers(){
    return axiosClient.get(`/friends/followers`);
}
export function sendReq(targetId: string)
{
    return axiosClient.post(`/friends/request`, {targetId});
}
export function accept(targetId: string)
{
    return axiosClient.put(`/friends/accept`, {targetId});
}
export function unfollow(targetId: string)
{
    return axiosClient.delete(`/friends/unfollow`, {data: {targetId}});
}
export function block(targetId: string)
{
    return axiosClient.post(`/friends/block`, {targetId});
}
export function unblock(targetId: string)
{
    return axiosClient.put(`/friends/unblock`, {targetId});
}
export function sendNotification(notification: SendNotification)
{
    return axiosClient.post(`/notifications`, notification);
}
