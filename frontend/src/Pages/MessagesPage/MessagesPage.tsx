// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useDataStore from "../AuthPages/store.ts";
import { getUserProfileWithID } from "../../network/lib/user.ts";
import { ENDPOINTS, STOMP_DESTINATIONS } from "../../constants/chatConstants.ts";
import { formatConversationTime, normalizeMessage, resolveImageUrl } from "../../utils/chatUtils.ts";
import ConversationSidebar from "./ConversationSidebar.tsx";
import ChatPanel from "./ChatPanel.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import { axiosClient } from "../../network/apiClient.ts";
import { getAuthProfile } from "../../network/lib/auth.ts";

export default function MessagesPage() {
    const [profileId, setProfileId] = useState(null);

    
    const stompClientRef = useRef(null);
    const activeConversationRef = useRef(null);
    const messagesRequestRef = useRef(0);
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
    const navigate = useNavigate();

    const location = useLocation();
    const targetUserId = location.state?.targetUserId;

    
    // ---- Load the connection list ----
    async function loadConnections() {
        if (!profileId){
            setLoadingConnections(false);
            return;
        }

        setLoadingConnections(true);
        setError("");

        try {
            // const response = await fetch(ENDPOINTS.conversations(profileId));
            // if (!response.ok) throw new Error(`Failed to load conversations (${response.status})`);
            const connectionIds = (await axiosClient.get("chat/conversations")).data;

            // 1. Map over the IDs to create concurrent tasks
            const connectionPromises = connectionIds.map(async (id) => {
                const targetId = String(id);
                const conversation = {
                    id: targetId,
                    userId: targetId,
                    name: `User ${targetId}`,
                    avatar: "",
                    title: "headline",
                    time: "",
                    preview: "No messages yet",
                    unread: false,
                    timestamp: 0,
                };

                try {
                    // Fetch profile and messages simultaneously for maximum speed
                    const [profileRes, msgRes] = await Promise.all([
                        getUserProfileWithID({ id: targetId }),
                        axiosClient.get(`/chat/messages/${targetId}?limit=1`)
                    ]);
                    const profile = profileRes?.data;
                    const fName = profile?.firstname || "";
                    const lName = profile?.lastname || "";
                    const fullName = `${fName} ${lName}`.trim();

                    conversation.name = fullName || conversation.name;
                    conversation.avatar = resolveImageUrl(profile?.image);
                    conversation.title = profile?.headline;
                   
                    const msgs = msgRes.data;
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
                    
                } catch (err) {
                    console.warn(`Failed to load details for user ${targetId}`, err);
                }

                return conversation;
            });

            // Wait for all users to finish loading at once
            const formattedConnections = await Promise.all(connectionPromises);

            formattedConnections.sort((a, b) => b.timestamp - a.timestamp);
            setConversations(formattedConnections);
        } catch (err) {
            console.error("Error loading conversations:", err);
            setError(err.message || "Unable to load conversations.");
        } finally {
            setLoadingConnections(false);
        }
    }

    // Load the message history for whichever conversation is open
    async function loadMessages(receiverId) {
        if (!profileId || !receiverId) return;

        const requestId = ++messagesRequestRef.current;
        setLoadingMessages(true);
        setMessages([]);
        try {
            // const response = await fetch(ENDPOINTS.messages(profileId, receiverId));
            // if (!response.ok) throw new Error(`Failed to load messages (${response.status})`);

            const data = (await axiosClient.get(`/chat/messages/${receiverId}`)).data;
            const normalized = data.map(normalizeMessage).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            if (requestId !== messagesRequestRef.current) return;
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
            if (requestId === messagesRequestRef.current) setMessages([]);
        } finally {
            if (requestId === messagesRequestRef.current) setLoadingMessages(false);
        }
    }


    // Load the connection list once i know who's logged in
    useEffect(() => {
        getAuthProfile().then((res)=> setProfileId(res.data.id)).catch(setError("Profile issue"));
        console.log(profileId);
        if (profileId)
            loadConnections();
    }, [profileId]);


    useEffect(() => {
        if (loadingConnections || !targetUserId) return;

        const userId = String(targetUserId);
        const existing = conversations.find((conv) => conv.userId === userId);
        if (existing) {
            setActiveConversation(existing);
            navigate(location.pathname, {
                replace: true,
                state: null,
            });
            return;
        }
        // If the target user isn't in the list, create a temporary conversation
        console.log("Loading profile for target user:", userId);
        getUserProfileWithID({ id: userId })
            .then((res) => {
                console.log(res);
                const conversation = {
                    userId,
                    name: `${res.data?.firstname || ""} ${res.data?.lastname || ""}`.trim()
                        || `User ${userId}`,
                    avatar: resolveImageUrl(res.data?.image),
                    title: res.data?.headline,
                    time: "",
                    preview: "No messages yet",
                    unread: false,
                    timestamp: 0,
                };
                setConversations((prev) => 
                    prev.some((item) => item.userId === userId)
                        ? prev
                        :[conversation, ...prev]
                    );
                setActiveConversation(conversation);
                navigate(location.pathname, {
                    replace: true,
                    state: null,
                });
            })
            .catch((err) => setError("Unable to open this conversation."));
    }, [loadingConnections, targetUserId]);

    // Load messages whenever a different conversation is opened
    useEffect(() => {
        activeConversationRef.current = activeConversation;
        if (activeConversation?.userId) {
            loadMessages(activeConversation.userId);
        } else {
            ++messagesRequestRef.current;
            setMessages([]);
        }
        setInputValue("");
        handleCancelFile();
    }, [activeConversation?.userId]);

    // WebSocket: connect once and listen for incoming messages
    useEffect(() => {
        if (!profileId) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(ENDPOINTS.websocket),
            beforeConnect: () => {
                const token = localStorage.getItem("token");
                client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
            },
            reconnectDelay: 5000,
            debug: () => {},
            onConnect: () => {
                setSocketConnected(true);
                client.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId), (frame) => {
                    try {
                        const incoming = normalizeMessage(JSON.parse(frame.body));
                        const conversationUserId = incoming.senderId === String(profileId)
                            ? incoming.reciverId
                            : incoming.senderId;
                        let displayContent = incoming.content;
                        if (!displayContent && incoming.fileUrl) {
                            displayContent = incoming.fileType === "IMAGE" ? "📷 Image" : "📄 Document";
                        }

                        // Update the conversations list with the new message
                        setConversations((prev) =>{
                            const existing = prev.find(
                                (conv) => conv.userId === conversationUserId
                            );
                            if(!existing){
                                loadConnections();
                                return prev;
                            }
                            return prev.map((conv) =>
                                conv.userId === conversationUserId
                                    ? {
                                        ...conv,
                                        preview: displayContent,
                                        time: formatConversationTime(incoming.createdAt),
                                        unread: activeConversationRef.current?.userId !== conversationUserId
                                    }
                                    : conv
                                );
                            }
                        );
                        if (activeConversationRef.current?.userId === conversationUserId) {
                            setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
                        }
                    } catch (err) {
                        console.error("WebSocket message error:", err);
                    }
                });
            },
            onDisconnect: () => setSocketConnected(false),
            onStompError: () => setSocketConnected(false),
            onWebSocketError: () => setSocketConnected(false),
        });

        stompClientRef.current = client;
        client.activate();

        return () => {
            setSocketConnected(false);
            if (stompClientRef.current) stompClientRef.current.deactivate();
        };
    }, [profileId]);

    useEffect(() => () => {
        if (filePreview) URL.revokeObjectURL(filePreview);
    }, [filePreview]);

    // Auto-scroll to the newest message
    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [messages]);

    // File attach handlers
    function handleFileSelect(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024)
        {
            setError("File size exceeds 5MB limit.");
            return;
        }
        if (!file.type.startsWith("image/") && !["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
            setError("Only images, PDF, DOC, and DOCX files are supported.");
            return;
        }
        setSelectedFile(file);
        setFilePreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    }

    function handleCancelFile() {
        setSelectedFile(null);
        setFilePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    // Send a message (text and/or a file)
    async function handleSend() {
        const content = inputValue.trim();
        if ((!content && !selectedFile) || !profileId || !activeConversation?.userId) return;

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
                // const response = await fetch(ENDPOINTS.upload, { method: "POST", body: formData });
                // if (!response.ok) throw new Error("Upload failed");

                const upload = (await axiosClient.post("chat/upload", formData)).data;
                console.log(formData)
                if (!upload.fileUrl)
                    throw new Error("Upload response did not include a file URL");
                uploadedFileUrl = upload.fileUrl;
                console.log(upload.fileUrl)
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
            senderId: String(profileId),
            reciverId: String(receiverId),
            content,
            fileUrl: uploadedFileUrl,
            fileType: uploadedFileType,
        };

        try {
            client.publish({ destination: STOMP_DESTINATIONS.sendMessage, body: JSON.stringify(payload) });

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

    // Simple search filter
    const query = searchQuery.trim().toLowerCase();
    const filteredConversations = query
        ? conversations.filter((c) => c.name.toLowerCase().includes(query))
        : conversations;

    return (
        <div className="flex h-[calc(100vh-100px)] w-full flex-col bg-white font-sans">
            {error && (
                <div className="shrink-0 border-b border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 sm:px-6">
                    {error}
                </div>
            )}

            <div className="flex min-h-0 w-full flex-1">
                <ConversationSidebar
                    conversations={filteredConversations}
                    activeConversation={activeConversation}
                    onSelectConversation={handleSelectConversation}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    loading={loadingConnections}
                />

                <div className="flex h-full min-w-0 flex-1 flex-col bg-gray-50">
                    <ChatPanel
                        activeConversation={activeConversation}
                        messages={messages}
                        loadingMessages={loadingMessages}
                        currentUserId={profileId}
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
