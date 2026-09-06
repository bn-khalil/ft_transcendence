import axios from "axios";


const BASE_URL = "http://localhost:9000/api/v1/";

console.log(BASE_URL)

export const apiClient = axios.create({
    baseURL: BASE_URL,
})