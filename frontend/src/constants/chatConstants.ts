import { axiosClient } from "../network/apiClient";

export const ENDPOINTS = {
    websocket: `${axiosClient.defaults.baseURL}/ws`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId: any) => `/topic/messages.${userId}`,
};
