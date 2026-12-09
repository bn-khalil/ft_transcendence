import { BACK_URL } from "../Pages/AuthPages/global";

export interface ChatMessageResponse {
    type?: undefined;
    id: string;
    senderId: string;
    reciverId: string;
    chatId?: string | null;
    content?: string | null;
    fileUrl?: string | null;
    fileType?: string | null;
    createdAt?: string | null;
    delivered?: boolean;
}

export type ChatEvent = ChatMessageResponse
    | { type: "DELETED" | "DELIVERED"; id: string }
    | { type: "ERROR"; message: string };

export interface Conversation {
    userId: string;
    online: boolean;
    name: string;
    avatar: string;
    title?: string | null;
    time: string;
    preview: string;
    unread: boolean;
    timestamp: number;
}

export type ChatMessage = ReturnType<typeof normalizeMessage>;

export function formatTime(dateValue: string | null | undefined) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatConversationTime(dateValue: string | null | undefined) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    return date.toDateString() === now.toDateString()
        ? formatTime(dateValue)
        : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function normalizeMessage(message: ChatMessageResponse) {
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

export function resolveImageUrl(imagePath?: string | null) {
    if (!imagePath) return null;
    if (/^https?:\/\//i.test(imagePath) || (imagePath.startsWith("/") && !imagePath.startsWith("//"))) return imagePath;
    return `${BACK_URL}/public/${imagePath}`;
}

export function getMessagePreview(message: Pick<ChatMessageResponse, "content" | "fileUrl" | "fileType">){
    if(message.content)
        return message.content;
    if (!message.fileUrl)
        return "No message yet";
    return message.fileType === "IMAGE" ? "Image attachment" : "Document attachment";
}
