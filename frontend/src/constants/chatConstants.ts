export const ENDPOINTS = {
    websocket: `https://localhost:5174/ws`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId: any) => `/topic/messages.${userId}`,
};
