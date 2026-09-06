import axios from "axios";

export const axiosClient = axios.create({
  baseURL: `http://127.0.0.1:3000`,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});