import React, { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useDataStore from "../AuthPages/store.ts"; // adjust path/name to match your actual store file
import { getUserProfileWithID } from "../../network/lib/user.ts";

import { ENDPOINTS, STOMP_DESTINATIONS, DEFAULT_AVATAR } from "../../constants/chatConstants.ts";
import { formatConversationTime, normalizeMessage, resolveImageUrl } from "../../utils/chatUtils.ts";
import ConversationSidebar from "./ConversationSidebar.tsx";
import ChatPanel from "./ChatPanel.tsx";

export default function Messages() {
    const currentUserId = useDataStore((state) => state.id); // adjust field name if your store uses something else (e.g. state.user.id)

    const stompClientRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const fileInputRef = useRef(null);

    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const [loadingConnections, setLoadingConnections] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState("");
    const [socketConnected, setSocketConnected] = useState(false);

    // ---- Load the connection list, with a name/avatar/last-message preview for each ----
    async function loadConnections() {
        if (!currentUserId) return;

        setLoadingConnections(true);
        setError("");

        try {
            const response = await fetch(ENDPOINTS.connections(currentUserId));
            if (!response.ok) throw new Error(`Failed to load connections (${response.status})`);
            const connectionIds = await response.json();

            const formattedConnections = [];

            for (const id of connectionIds) {
                const targetId = String(id);
                let conversation = {
                    id: targetId,
                    userId: targetId,
                    name: `User ${targetId}`,
                    avatar: DEFAULT_AVATAR,
                    title: "Connection",
                    time: "",
                    preview: "No messages yet",
                    unread: false,
                    timestamp: 0,
                };

                try {
                    const profileRes = await getUserProfileWithID({ id: targetId });
                    const profile = profileRes?.data || {};

                    const fName = profile.firstname || profile.firstName || profile.first_name || "";
                    const lName = profile.lastname || profile.lastName || profile.last_name || "";
                    const fullName = `${fName} ${lName}`.trim();

                    conversation = {
                        ...conversation,
                        name: fullName || profile.username || `User ${targetId}`,
                        avatar: resolveImageUrl(profile.image) || DEFAULT_AVATAR,
                        title: profile.role || profile.title || "Connection",
                    };

                    const msgRes = await fetch(ENDPOINTS.messages(currentUserId, targetId));
                    if (msgRes.ok) {
                        const msgs = await msgRes.json();
                        if (msgs && msgs.length > 0) {
                            msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                            const latest = msgs[msgs.length - 1];

                            conversation.timestamp = new Date(latest.createdAt).getTime();
                            conversation.time = formatConversationTime(latest.createdAt);

                            if (latest.content) {
                                conversation.preview = latest.content;
                            } else if (latest.fileUrl) {
                                conversation.preview = latest.fileType === "IMAGE" ? "📷 Image" : "📄 Document";
                            }
                        }
                    }
                } catch (err) {
                    console.warn(`Failed to load details for user ${targetId}`, err);
                }

                formattedConnections.push(conversation);
            }

            // Most recent conversation first
            formattedConnections.sort((a, b) => b.timestamp - a.timestamp);
            setConversations(formattedConnections);
        } catch (err) {
            console.error("Error loading connections:", err);
            setError(err.message || "Unable to load connections.");
        } finally {
            setLoadingConnections(false);
        }
    }

    // ---- Load the message history for whichever conversation is open ----
    async function loadMessages(receiverId) {
        if (!currentUserId || !receiverId) return;

        setLoadingMessages(true);
        try {
            const response = await fetch(ENDPOINTS.messages(currentUserId, receiverId));
            if (!response.ok) throw new Error(`Failed to load messages (${response.status})`);

            const data = await response.json();
            const normalized = data.map(normalizeMessage).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            setMessages(normalized);

            if (normalized.length > 0) {
                const latest = normalized[normalized.length - 1];
                let displayContent = latest.content;
                if (!displayContent && latest.fileUrl) {
                    displayContent = latest.fileType === "IMAGE" ? "📷 Image" : "📄 Document";
                }
                setConversations((prev) =>
                    prev.map((conv) =>
                        conv.userId === receiverId
                            ? { ...conv, preview: displayContent, time: formatConversationTime(latest.createdAt) }
                            : conv
                    )
                );
            }
        } catch (err) {
            setMessages([]);
        } finally {
            setLoadingMessages(false);
        }
    }

    // Load the connection list once we know who's logged in
    useEffect(() => {
        if (currentUserId) loadConnections();
    }, [currentUserId]);

    // Load messages whenever a different conversation is opened
    useEffect(() => {
        if (activeConversation?.userId) {
            loadMessages(activeConversation.userId);
        } else {
            setMessages([]);
        }
    }, [activeConversation?.userId]);

    // ---- WebSocket: connect once and listen for incoming messages ----
    useEffect(() => {
        if (!currentUserId) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(ENDPOINTS.websocket),
            reconnectDelay: 5000,
            debug: () => {},
            onConnect: () => {
                setSocketConnected(true);
                client.subscribe(STOMP_DESTINATIONS.receiveMessages(currentUserId), (frame) => {
                    try {
                        const incoming = normalizeMessage(JSON.parse(frame.body));
                        if (incoming.senderId === String(currentUserId)) return;

                        setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));

                        let displayContent = incoming.content;
                        if (!displayContent && incoming.fileUrl) {
                            displayContent = incoming.fileType === "IMAGE" ? "📷 Image" : "📄 Document";
                        }

                        setConversations((prev) =>
                            prev.map((conv) => {
                                if (conv.userId !== incoming.senderId) return conv;
                                const isCurrent = activeConversation?.userId === incoming.senderId;
                                return { ...conv, preview: displayContent, time: formatConversationTime(incoming.createdAt), unread: !isCurrent };
                            })
                        );
                    } catch (err) {}
                });
            },
            onDisconnect: () => setSocketConnected(false),
            onStompError: () => setSocketConnected(false),
        });

        stompClientRef.current = client;
        client.activate();

        return () => {
            setSocketConnected(false);
            if (stompClientRef.current) stompClientRef.current.deactivate();
        };
    }, [currentUserId, activeConversation?.userId]);

    // ---- Auto-scroll to the newest message ----
    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [messages]);

    // ---- File attach handlers ----
    function handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        setSelectedFile(file);
        setFilePreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    }

    function handleCancelFile() {
        setSelectedFile(null);
        setFilePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    // ---- Send a message (text and/or a file) ----
    async function handleSend() {
        const content = inputValue.trim();
        if ((!content && !selectedFile) || !currentUserId || !activeConversation?.userId) return;

        const client = stompClientRef.current;
        if (!client || !client.connected) {
            setError("Chat service is currently disconnected.");
            return;
        }

        let uploadedFileUrl = null;
        let uploadedFileType = null;
        const receiverId = activeConversation.userId;

        if (selectedFile) {
            setIsUploading(true);
            const formData = new FormData();
            formData.append("file", selectedFile);

            try {
                const response = await fetch(ENDPOINTS.upload, { method: "POST", body: formData });
                if (!response.ok) throw new Error("Upload failed");

                uploadedFileUrl = (await response.text()).replace(/(^"|"$)/g, "");
                uploadedFileType = selectedFile.type.startsWith("image/") ? "IMAGE" : "DOCUMENT";
            } catch (err) {
                console.error("Upload error:", err);
                setError("Failed to upload file.");
                setIsUploading(false);
                return;
            }
            setIsUploading(false);
        }

        const payload = {
            senderId: String(currentUserId),
            reciverId: String(receiverId),
            content,
            fileUrl: uploadedFileUrl,
            fileType: uploadedFileType,
        };

        try {
            client.publish({ destination: STOMP_DESTINATIONS.sendMessage, body: JSON.stringify(payload) });

            const localMessage = normalizeMessage({ ...payload, id: `local-${Date.now()}`, createdAt: new Date().toISOString() });
            setMessages((prev) => [...prev, localMessage]);

            let previewText = content;
            if (!previewText && uploadedFileType) {
                previewText = uploadedFileType === "IMAGE" ? "📷 Image" : "📄 Document";
            }

            setConversations((prev) =>
                prev.map((conv) =>
                    conv.userId === receiverId
                        ? { ...conv, preview: previewText, time: formatConversationTime(localMessage.createdAt) }
                        : conv
                )
            );

            setInputValue("");
            handleCancelFile();
            setError("");
        } catch (err) {
            console.error("Send message error:", err);
            setError("Unable to send message.");
        }
    }

    function handleSelectConversation(conv) {
        setActiveConversation(conv);
        setConversations((prev) => prev.map((c) => (c.userId === conv.userId ? { ...c, unread: false } : c)));
    }

    // Simple search filter — plain calculation on every render, no memo needed
    const query = searchQuery.trim().toLowerCase();
    const filteredConversations = query
        ? conversations.filter((c) => c.name.toLowerCase().includes(query))
        : conversations;

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 100px)", width: "100%", backgroundColor: "#fff", fontFamily: "system-ui, sans-serif" }}>
            <div style={{ flexShrink: 0, height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", borderBottom: "1px solid #E5E7EB" }}>
                <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#1F2937" }}>Messages</h1>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
                    <span style={{ height: "8px", width: "8px", borderRadius: "50%", backgroundColor: socketConnected ? "#10B981" : "#EF4444" }} />
                    <span style={{ color: socketConnected ? "#059669" : "#DC2626" }}>{socketConnected ? "Connected" : "Disconnected"}</span>
                </div>
            </div>

            {error && (
                <div style={{ flexShrink: 0, padding: "8px 24px", backgroundColor: "#FEF2F2", color: "#B91C1C", fontSize: "13px", borderBottom: "1px solid #FECACA" }}>
                    {error}
                </div>
            )}

            <div style={{ flex: 1, minHeight: 0, display: "flex", width: "100%" }}>
                <ConversationSidebar
                    conversations={filteredConversations}
                    activeConversation={activeConversation}
                    onSelectConversation={handleSelectConversation}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    loading={loadingConnections}
                />

                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%", backgroundColor: "#F9FAFB" }}>
                    <ChatPanel
                        activeConversation={activeConversation}
                        messages={messages}
                        loadingMessages={loadingMessages}
                        currentUserId={currentUserId}
                        messagesContainerRef={messagesContainerRef}
                        fileInputRef={fileInputRef}
                        selectedFile={selectedFile}
                        filePreview={filePreview}
                        isUploading={isUploading}
                        inputValue={inputValue}
                        setInputValue={setInputValue}
                        onFileSelect={handleFileSelect}
                        onCancelFile={handleCancelFile}
                        onSend={handleSend}
                        socketConnected={socketConnected}
                    />
                </div>
            </div>
        </div>
    );
}