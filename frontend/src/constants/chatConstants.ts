export const API_BASE_URL = "http://localhost:8080";

export const ENDPOINTS = {
    conversations: (userId) => `${API_BASE_URL}/conversations/${userId}`,
    messages: (senderId, receiverId) => `${API_BASE_URL}/messages/${senderId}/${receiverId}`,
    websocket: `https://127.0.0.1:443/ws`,
    upload: `${API_BASE_URL}/api/messages/upload`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId) => `/topic/messages.${userId}`,
};
