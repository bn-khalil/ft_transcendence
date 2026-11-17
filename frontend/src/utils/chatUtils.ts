//@ts-nocheck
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
        id: message.id,
        senderId: String(message.senderId),
        reciverId: String(message.reciverId),
        chatId: message.chatId || null,
        content: message.content || "",
        fileUrl: message.fileUrl || null,
        fileType: message.fileType || null,
        createdAt: message.createdAt || null,
        delivered: Boolean(message.delivered)
    };
}

export function resolveImageUrl(imagePath) {
    if (!imagePath) return null;
    if (imagePath.includes("http")) return imagePath;
    return `https://localhost:5174/public/${imagePath}`;
}

export function getMessagePreview(message){
    if(message.content)
        return message.content;
    if (!message.fileUrl)
        return "No message yet";
    return message.fileType === "IMAGE" ? "📷 Image" : "📄 Document";
}