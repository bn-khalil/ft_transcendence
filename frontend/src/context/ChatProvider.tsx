import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { Client } from "@stomp/stompjs";
import useUserStore from "../Pages/AuthPages/userStore";
import { ENDPOINTS, STOMP_DESTINATIONS } from "../constants/chatConstants";
import { axiosClient } from "../network/apiClient";
import useCompanyStore from "../Pages/AuthPages/Companystore";
import { ChatContext, type UnreadState } from "./useChat";
import type { ChatEvent, ChatMessageResponse } from "../utils/chatUtils";

export default function ChatProvider() {
    const { id, role } = useUserStore((state) => state.user);
    const companyId = useCompanyStore((state) => state.company?.id);
    const profileId = role === "COMPANY" ? companyId : id;
    return <ChatSession key={`${role}:${profileId ?? ""}`} profileId={profileId} isCompany={role === "COMPANY"} />;
}

function ChatSession({ profileId, isCompany }: { profileId?: string; isCompany: boolean }) {
    const [unreadState, setUnredState] = useState<UnreadState>({ activeUserId: null, users: {} });
    const [connection, setConnection] = useState<{ client: Client | null; socketConnected: boolean }>({
        client: null,
        socketConnected: false,
    });

    useEffect(() => {
        if (!profileId || !localStorage.getItem("token")) return;

        let active = true;

        function markUnread(message: ChatMessageResponse) {
            if (!message.id || !message.senderId || String(message.reciverId) !== profileId) return;
            const senderId = String(message.senderId);
            setUnredState((previous) => previous.activeUserId === senderId ? previous : {
                ...previous,
                users: { ...previous.users, [senderId]: true },
            });
        }

        function acknowledge(messageId: string) {
            socket.publish({ destination: "/app/chat.delivered", body: JSON.stringify({ messageId }) });
        }

        function update(socketConnected: boolean) {
            if (active) setConnection({ client: socket, socketConnected });
        }

        const socket = new Client({
            brokerURL: ENDPOINTS.websocket,
            reconnectDelay: 5000,
            beforeConnect: async () => {
                const token = localStorage.getItem("token");
                if (!token) {
                    await socket.deactivate();
                    return;
                }
                socket.connectHeaders = { Authorization: `Bearer ${token}` };
            },
            onConnect: () => {
                if (!active) return;
                if (!isCompany) {
                    socket.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId), (frame) => {
                        try {
                            const event: ChatEvent = JSON.parse(frame.body);
                            if (event.type) return;
                            markUnread(event);
                            if (event.id && String(event.reciverId) === profileId && !event.delivered) acknowledge(event.id);
                        } catch {
                            // The next valid frame can still be processed.
                        }
                    });
                    void axiosClient.get<ChatMessageResponse[]>("chat/pending").then(({ data }) => {
                        if (!active || !socket.connected) return;
                        data.forEach((message) => {
                            markUnread(message);
                            acknowledge(message.id);
                        });
                    }).catch(() => {});
                }
                update(true);
            },
            onWebSocketClose: () => update(false),
            onStompError: () => update(false),
        });

        socket.activate();
        return () => {
            active = false;
            void socket.deactivate();
        };
    }, [profileId, isCompany]);

    return (
        <ChatContext.Provider value={{
            ...connection,
            unreadState,
            setUnredState,
            hasUnreadMessages: Object.values(unreadState.users).some(Boolean),
        }}>
            <Outlet />
        </ChatContext.Provider>
    );
}
