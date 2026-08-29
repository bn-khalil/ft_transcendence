import axios from "axios";

// const token = localStorage.getItem('token');

// console.log(token)

export const axiosClient = axios.create({
  baseURL: `http://127.0.0.1:3000`,
  // headers: {
  //   Authorization: `Bearer ${token}`
  // }
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});