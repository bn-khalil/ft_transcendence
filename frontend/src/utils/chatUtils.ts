export function formatTime(dateValue) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatConversationTime(dateValue) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    return date.toDateString() === now.toDateString()
        ? formatTime(dateValue)
        : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function normalizeMessage(message) {
    return {
        id: message.id || `${message.senderId}-${message.createdAt}-${Math.random()}`,
        senderId: String(message.senderId),
        reciverId: String(message.reciverId),
        chatId: message.chatId || null,
        content: message.content || "",
        fileUrl: message.fileUrl || null,
        fileType: message.fileType || null,
        createdAt: message.createdAt || new Date().toISOString(),
    };
}

export function resolveImageUrl(imagePath) {
    if (!imagePath) return null;
    if (imagePath.includes("http")) return imagePath;
    return `http://127.0.0.1:3000/public/${imagePath}`;
}