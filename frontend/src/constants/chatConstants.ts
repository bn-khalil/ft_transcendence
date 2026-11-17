import { BACK_URL } from "../Pages/AuthPages/global";

export const ENDPOINTS = {
    websocket: `${BACK_URL}/ws`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId: any) => `/topic/messages.${userId}`,
};
