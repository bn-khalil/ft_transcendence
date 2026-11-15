export const ENDPOINTS = {
    websocket: `https://localhost:443/ws`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId: any) => `/topic/messages.${userId}`,
};
