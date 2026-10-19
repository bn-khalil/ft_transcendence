export const ENDPOINTS = {
    websocket: `https://127.0.0.1:443/ws`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId) => `/topic/messages.${userId}`,
};
