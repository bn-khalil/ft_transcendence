import axios from "axios";
import { BACK_URL } from "../Pages/AuthPages/global";

export const apiClient = axios.create({
    baseURL: BACK_URL,
    paramsSerializer: { indexes: null },
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    let userId = "";
    try {
        const dataStorage = localStorage.getItem("data-storage");
        if (dataStorage) {
            userId = JSON.parse(dataStorage)?.state?.id || "";
        }
    } catch {
        userId = "";
    }

    if (!userId && token) {
        try {
            const base64Url = token.split('.')[1];
            if (base64Url) {
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                    atob(base64)
                        .split('')
                        .map(function(c) {
                            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                        })
                        .join('')
                );
                const parsed = JSON.parse(jsonPayload);
                userId = parsed?.id || "";
            }
        } catch {
            userId = "";
        }
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (userId) {
        config.headers["X-User-Id"] = userId;
    }
    return config;
});
