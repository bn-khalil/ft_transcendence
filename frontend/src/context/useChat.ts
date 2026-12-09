import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { Client } from "@stomp/stompjs";

export interface UnreadState {
    activeUserId: string | null;
    users: Record<string, boolean>;
}

interface ChatSession {
    client: Client | null;
    socketConnected: boolean;
    unreadState: UnreadState;
    setUnredState: Dispatch<SetStateAction<UnreadState>>;
    hasUnreadMessages: boolean;
}

export const ChatContext = createContext<ChatSession | null>(null);

export function useChat() {
    const session = useContext(ChatContext);
    if (!session) throw new Error("Chat requires an active workspace");
    return session;
}
