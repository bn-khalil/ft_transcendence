import { BACK_URL } from "../Pages/AuthPages/global";

export const ENDPOINTS = {
    websocket: `${BACK_URL.replace(/^http/i, "ws")}/ws/websocket`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId: string) => `/topic/messages.${userId}`,
};
