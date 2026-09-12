import axios from "axios";


const BASE_URL = "http://127.0.0.1:9001/api/v1/";

console.log(BASE_URL)

export const apiClient = axios.create({
    baseURL: BASE_URL,
})