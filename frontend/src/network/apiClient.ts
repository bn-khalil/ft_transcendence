import axios from "axios";
import { BACK_URL } from "../Pages/AuthPages/global";

export const axiosClient = axios.create({
  baseURL: `${BACK_URL}`,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});