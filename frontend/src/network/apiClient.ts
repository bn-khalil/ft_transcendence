import axios from "axios";

export const axiosClient = axios.create({
  baseURL: `https://127.0.0.1:443`,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});