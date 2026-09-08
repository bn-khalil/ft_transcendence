export const API_BASE_URL = "http://localhost:8080";

export const ENDPOINTS = {
    connections: (userId) => `${API_BASE_URL}/api/friends/${userId}/users`,
    messages: (senderId, receiverId) => `${API_BASE_URL}/messages/${senderId}/${receiverId}`,
    websocket: `${API_BASE_URL}/ws`,
    upload: `${API_BASE_URL}/api/messages/upload`,
};

export const STOMP_DESTINATIONS = {
    sendMessage: "/app/chat",
    receiveMessages: (userId) => `/topic/messages.${userId}`,
};

export const DEFAULT_AVATAR = "https://i.pravatar.cc/150?img=60";