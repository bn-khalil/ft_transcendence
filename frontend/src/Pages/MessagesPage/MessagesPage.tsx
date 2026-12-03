// @ts-nocheck
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useEffect, useRef, useState } from "react";
import { getUserProfileWithID } from "../../network/lib/user.ts";
import { ENDPOINTS, STOMP_DESTINATIONS } from "../../constants/chatConstants.ts";
import { formatConversationTime, normalizeMessage, resolveImageUrl, getMessagePreview } from "../../utils/chatUtils.ts";
import ConversationSidebar from "./ConversationSidebar.tsx";
import ChatPanel from "./ChatPanel.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import { axiosClient } from "../../network/apiClient.ts";
import useUserStore from "../AuthPages/userStore.ts";
import { useChat } from "../../context/ChatProvider.tsx";
import z from "zod";
import { HttpStatusCode } from "axios";

const messageShema = z.string().max(4000, "Message cannot exceed 4000 characters");
export default function MessagesPage() {
    const avatar = "/profile.jpeg";
    const profileId = useUserStore((state) => state.user.id);
    const {client, socketConnected, unreadState, setUnredState} = useChat();
    const activeConversationRef = useRef(null);
    const messagesRequestRef = useRef(0);
    const messagesContainerRef = useRef(null);
    const fileInputRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [uploadProgress, setUploadProgress] = useState<number>();
    const [isUploading, setIsUploading] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingConnections, setLoadingConnections] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const deliveredIds = useRef(new Set());
    const location = useLocation();
    const targetUserId = location.state?.targetUserId;
    const profiles = useRef(new Map());
    const [hasMore, setHasMore] = useState(false);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const skipScroll = useRef(false);
    const PAGE_SIZE = 50;

    async function loadConnections() {
        if (!profileId){
            setLoadingConnections(false);
            return;
        }
        setLoadingConnections(true);
        setError("");

        try {
            const connectionIds = (await axiosClient.get("chat/conversations")).data;

            const connectionPromises = connectionIds.map(async ({userId, online}) => {
                const targetId = String(userId);
                const conversation = {
                    userId: targetId,
                    online,
                    name: `Deleted User`,
                    avatar: avatar,
                    title: "",
                    time: "",
                    preview: "No messages yet",
                    unread: false,
                    timestamp: 0,
                };

                try {
                    const [profileRes, msgRes] = await Promise.all([
                        getUserProfileWithID({ id: targetId }),
                        axiosClient.get(`/chat/messages/${targetId}?limit=1`)
                    ]);
                    const profile = profileRes?.data;
                    const fName = profile?.firstname || "Deleted";
                    const lName = profile?.lastname || "User";
                    const fullName = `${fName} ${lName}`.trim();

                    conversation.name = fullName || conversation.name;
                    conversation.avatar = resolveImageUrl(profile?.image) || avatar;
                    conversation.title = profile?.headline;
                   
                    const latest = msgRes.data[0];
                    if (latest){
                        conversation.timestamp = new Date(latest.createdAt).getTime();
                        conversation.time = formatConversationTime(latest.createdAt);
                        conversation.preview = getMessagePreview(latest)
                    }
                    
                } catch (err) {
                }

                return conversation;
            });

            const formattedConnections = await Promise.all(connectionPromises);
            formattedConnections.sort((a, b) => b.timestamp - a.timestamp);
            setConversations((prev)=>{
                const activeId = activeConversationRef.current?.userId;
                const temp = prev.find((conv) => 
                                        conv.userId === activeId &&
                                        !formattedConnections.some((saved) => saved.userId === conv.userId)
                            );
                return temp ? [temp, ...formattedConnections]
                            : formattedConnections;
            });
        } catch (err) {
            setError(err.message || "Unable to load conversations.");
        } finally {
            setLoadingConnections(false);
        }
    }

    function normalizeWithDelivery(raw){
        const message = normalizeMessage(raw);
        message.delivered = message.delivered || deliveredIds.current.has(message.id);
        return message;
    }
    function acknowledge(message){
        if (client?.connected && message.reciverId === String(profileId) && !message.delivered){
            client.publish(
                {
                destination: "/app/chat.delivered",
                body: JSON.stringify(
                    {
                        messageId: message.id
                    })
                });
        }
    }
    async function loadOlderMessages(){
        const receiverId = activeConversationRef.current?.userId;
        if(!receiverId || loadingMessages || loadingOlder || !hasMore || !messages.length)
            return ;
        const oldest = messages[0];
        const requestId = messagesRequestRef.current;
        setLoadingOlder(true);
        try{
            const data = (await axiosClient.get(`/chat/messages/${receiverId}`,
                {
                    params: {
                        limit: PAGE_SIZE,
                        beforeCreatedAt: oldest.createdAt,
                        beforeId: oldest.id
                    }
                }
            )).data;
            if (requestId !== messagesRequestRef.current)
                return ;
            const older = data.map(normalizeWithDelivery);
            setHasMore(data.length === PAGE_SIZE);
            skipScroll.current = true;
            setMessages(current => {
                if (requestId !== messagesRequestRef.current)
                    return current;
                const merged = new Map(
                    [...older, ...current].map(message => [message.id, message])
                );
                return [...merged.values()];
            });
            older.forEach(acknowledge);
        }catch{
            if (requestId === messagesRequestRef.current)
                setError("Could not load older meassages. Try again!");
        }finally{
            if (requestId === messagesRequestRef.current)
                setLoadingOlder(false);
        }
    }
    async function loadMessages(receiverId) {
        if (!profileId || !receiverId) return;

        const requestId = ++messagesRequestRef.current;
        setHasMore(false);
        setLoadingOlder(false);
        skipScroll.current = false;
        setLoadingMessages(true);
        setMessages([]);
        try {
            const data = (await axiosClient.get(`/chat/messages/${receiverId}`,{params: {limit: PAGE_SIZE}})).data;
            const normalized = data.map(normalizeWithDelivery);
            if (requestId !== messagesRequestRef.current) return;
            setHasMore(data.length === PAGE_SIZE);
            setMessages(current => {
                if(requestId !== messagesRequestRef.current || activeConversationRef.current?.userId !== receiverId)
                    return current;
                const merged = new Map();
                for (const message of [...normalized, ...current]){
                    merged.set(message.id,
                        {
                            ...message,
                            delivered: Boolean(message.delivered
                                || merged.get(message.id)?.delivered
                                || deliveredIds.current.has(message.id))
                        })
                }
                return [...merged.values()].sort((a, b)=> new Date(a.createdAt) - new Date(b.createdAt));
            })
            normalized.forEach(acknowledge);

            if (normalized.length > 0) {
                const latest = normalized[normalized.length - 1];
                const displayContent = getMessagePreview(latest);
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

    useEffect(() => {
        if (profileId)
            loadConnections();
    }, [profileId]);


    useEffect(() => {
        if (loadingConnections || !targetUserId) return;

        const userId = String(targetUserId);
        const existing = conversations.find((conv) => conv.userId === userId);
        if (existing) {
            handleSelectConversation(existing);
            navigate(location.pathname, {
                replace: true,
                state: null,
            });
            return;
        }
        Promise.all([
            getUserProfileWithID({ id: userId }),
            axiosClient.get(`/chat/presence/${userId}`)
        ]).then(([res, presenceRes]) => {
                const conversation = {
                    userId,
                    online: presenceRes.data,
                    name: `${res.data?.firstname || ""} ${res.data?.lastname || ""}`.trim()
                        || `Deleted User`,
                    avatar: resolveImageUrl(res.data?.image) || avatar,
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
                handleSelectConversation(conversation);
                navigate(location.pathname, {
                    replace: true,
                    state: null,
                });
            })
            .catch((err) => setError("Unable to open this conversation."));
    }, [loadingConnections, targetUserId]);

    useEffect(() => {
        if (!client || !socketConnected || !profileId)
            return;
        const subscription = client.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId),
            (frame) => {
                try {
                    const event = JSON.parse(frame.body);
                    if (event.type === "ERROR")
                    {
                        setError(event.message);
                        return ;
                    }
                    if (event.type === "DELETED") {
                        deliveredIds.current.delete(event.id);
                        setMessages(current => current.filter(msg => msg.id !== event.id));
                        return;
                    }
                    if (event.type === "DELIVERED"){
                        deliveredIds.current.add(event.id);
                        setMessages(prev => prev.map((message) => 
                            message.id === event.id
                            ? {...message, delivered: true}
                            : message));
                        return;
                    }
                    const incoming = normalizeWithDelivery(event);
                    const conversationUserId = incoming.senderId === String(profileId)
                        ? incoming.reciverId
                        : incoming.senderId;
                    const displayContent = getMessagePreview(incoming);
                    const id = conversationUserId;
                    if (!profiles.current.has(id))
                        profiles.current.set(id, getUserProfileWithID({id}));
                    Promise.all([
                        profiles.current.get(id),
                        axiosClient.get(`/chat/presence/${encodeURIComponent(id)}`),
                    ])
                        .then(([profileRes, presenceRes]) => {
                            const data = profileRes.data;

                            setConversations(previous => {
                                const timestamp = new Date(incoming.createdAt).getTime();
                                const existing = previous.find(c => c.userId === id);

                                if (existing?.timestamp > timestamp) return previous;

                                const conversation = {
                                    ...existing,
                                    userId: id,
                                    online: presenceRes.data,
                                    name: `${data.firstname || "Deleted"} ${data.lastname || "User"}`.trim(),
                                    avatar: resolveImageUrl(data.image) || avatar,
                                    title: data.headline,
                                    preview: displayContent,
                                    time: formatConversationTime(incoming.createdAt),
                                    timestamp,
                                    unread: activeConversationRef.current?.userId !== id,
                                };

                                return [
                                    conversation,
                                    ...previous.filter(c => c.userId !== id),
                                ].sort((a, b) => b.timestamp - a.timestamp);
                            });
                        }).catch(()=> {
                            profiles.current.delete(id);
                            setError("Unable to load profile");
                    });
                    if (activeConversationRef.current?.userId === conversationUserId) {
                        setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
                    }
                } catch (err) {
                }
            }
        );
        const active = activeConversationRef.current;
        if(active?.userId)
            loadMessages(active.userId);
        return ()=>{
            if (client.connected)
                subscription.unsubscribe();
        }
    }, [client, socketConnected, profileId]);

    useEffect(() => {
        if (!filePreview)
            return ;
        return () => URL.revokeObjectURL(filePreview);
    }, [filePreview]);

    useEffect(() => {
        if (skipScroll.current){
            skipScroll.current = false;
            return ;
        }
        const container = messagesContainerRef.current;
        if (container   ) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages]);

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
    async function handledDleteMessage(messageId){
        try{
            (await axiosClient.delete(`/chat/messages`, {data: {messageId}})).status === HttpStatusCode.Ok ?
            setMessages(curent => curent.filter(msg => msg.id !== messageId))
            : null;
        }
        catch(e){
            setError(e?.response?.data?.message);
        }
    }
    async function handleSend() {
        const content = inputValue.trim();
        if ((!content && !selectedFile) || !profileId || !activeConversation?.userId) return;
        
        if (!client || !client.connected) {
            setError("Chat service is currently disconnected.");
            return;
            
        }
        
        const result = messageShema.safeParse(content);
        if(!result.success){
            setError(result.error.issues[0].message);
            return;
        }
        let uploadedFileUrl = null;
        let uploadedFileType = null;
        const receiverId = activeConversation.userId;

        if (selectedFile) {
            setUploadProgress(undefined);
            setIsUploading(true);
            const formData = new FormData();
            formData.append("file", selectedFile);

            try {
                const upload = (await axiosClient.post(`chat/upload/${receiverId}`, formData, {
                    onUploadProgress: ({ progress }) => setUploadProgress(progress),
                })).data;
                if (!upload.fileUrl)
                    throw new Error("Upload response did not include a file URL");
                uploadedFileUrl = upload.fileUrl;
                uploadedFileType = selectedFile.type.startsWith("image/") ? "IMAGE" : "DOCUMENT";
                await showUploadComplete(setUploadProgress);
            } catch (err) {
                const status = err?.response?.status;
                const message = err?.response?.data?.message;
                setError(
                    status === 403
                        ? "Messaging is unavailable for this recipient."
                        : typeof message === "string"
                            ? message
                            : "Failed to upload file. Please try again."
                );
                setIsUploading(false);
                return;
            }
            setIsUploading(false);
        }
        
        const payload = {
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
            setError("Unable to send message.");
        }
    }

    function handleSelectConversation(conv) {
        if (activeConversationRef.current?.userId === conv.userId)
            return;
        setUnredState(prev => ({
            ...prev,
            activeUserId: conv.userId,
            users: {
                ...prev.users,
                [conv.userId]: false
            }
        }))
        activeConversationRef.current = conv;
        setActiveConversation(conv);
        setInputValue("");
        handleCancelFile();
        setConversations((prev) => prev.map((c) =>
            (c.userId === conv.userId
                ? { ...c, unread: false }
                : c)
        )
        );
        loadMessages(conv.userId);
    }
    useEffect(()=>{
        return () =>{
            setUnredState(prev => ({
                ...prev,
                activeUserId: null,
            }));
        }
    }, [setUnredState]);

    const query = searchQuery.trim().toLowerCase();
    const filteredConversations = query
        ? conversations.filter((c) => c.name.toLowerCase().includes(query))
        : conversations;

    return (
        <div className="flex h-full w-full flex-col bg-white font-sans">
            {error && (
                <div className="shrink-0 border-b border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 sm:px-6">
                    {error}
                </div>
            )}

            <div className="flex min-h-0 w-full flex-1">
                <ConversationSidebar
                    conversations={filteredConversations.map(conv => ({...conv, unread: Boolean(unreadState.users[conv.userId])}))}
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
                        uploadProgress={uploadProgress}
                        inputValue={inputValue}
                        setInputValue={setInputValue}
                        onFileSelect={handleFileSelect}
                        onCancelFile={handleCancelFile}
                        onSend={handleSend}
                        socketConnected={socketConnected}
                        hasMore={hasMore}
                        loadingOlder={loadingOlder}
                        onLoadOlder={loadOlderMessages}
                        onDeleteMessage={handledDleteMessage}
                    />
                </div>
            </div>
        </div>
    );
}
