import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from "react";
import { getUserProfileWithID } from "../../network/lib/user.ts";
import { STOMP_DESTINATIONS } from "../../constants/chatConstants.ts";
import { formatConversationTime, normalizeMessage, resolveImageUrl, getMessagePreview, type Conversation, type ChatEvent, type ChatMessage, type ChatMessageResponse } from "../../utils/chatUtils.ts";
import ConversationSidebar from "./ConversationSidebar.tsx";
import ChatPanel from "./ChatPanel.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import { axiosClient } from "../../network/apiClient.ts";
import useUserStore from "../AuthPages/userStore.ts";
import { useChat } from "../../context/useChat";
import z from "zod";
import { HttpStatusCode, isAxiosError } from "axios";

const PAGE_SIZE = 50;
const avatar = "/profile.jpeg";

const messageSchema = z.string().max(4000, "Message cannot exceed 4000 characters");
export default function MessagesPage() {
    const profileId = useUserStore((state) => state.user.id);
    const {client, socketConnected, unreadState, setUnredState} = useChat();
    const activeConversationRef = useRef<Conversation | null>(null);
    const messagesRequestRef = useRef(0);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const conversationListHeadingRef = useRef<HTMLHeadingElement>(null);
    const conversationTrigger = useRef<HTMLButtonElement | null>(null);
    const threadHeadingRef = useRef<HTMLHeadingElement>(null);
    const mobileFocus = useRef<"thread" | "list" | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number>();
    const [isUploading, setIsUploading] = useState(false);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingConnections, setLoadingConnections] = useState(true);
    const [connectionsFailed, setConnectionsFailed] = useState(false);
    const [connectionsAttempt, setConnectionsAttempt] = useState(0);
    const [threadLoadFailed, setThreadLoadFailed] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const deliveredIds = useRef(new Set<string>());
    const location = useLocation();
    const targetUserId: string | undefined = location.state?.targetUserId;
    const profiles = useRef(new Map<string, ReturnType<typeof getUserProfileWithID>>());
    const [hasMore, setHasMore] = useState(false);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const [readingHistory, setReadingHistory] = useState(false);
    const followLatest = useRef(true);
    const historyAnchor = useRef<{ element: HTMLElement; top: number } | null>(null);
    useEffect(() => {
        if (!profileId) return;
        let active = true;

        async function loadConnections() {
          try {
            const { data: connectionIds } = await axiosClient.get<{ userId: string; online: boolean }[]>("chat/conversations");

            const connectionPromises = connectionIds.map(async ({userId, online}) => {
                const targetId = String(userId);
                const conversation: Conversation = {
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
                        axiosClient.get<ChatMessageResponse[]>(`/chat/messages/${targetId}?limit=1`)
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
                        conversation.timestamp = Date.parse(latest.createdAt ?? "") || 0;
                        conversation.time = formatConversationTime(latest.createdAt);
                        conversation.preview = getMessagePreview(latest)
                    }
                    
                } catch {
                    return conversation;
                }

                return conversation;
            });

            const formattedConnections = await Promise.all(connectionPromises);
            if (!active) return;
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
          } catch {
            if (active) setConnectionsFailed(true);
          } finally {
            if (active) setLoadingConnections(false);
          }
        }

        void loadConnections();
        return () => { active = false; };
    }, [profileId, connectionsAttempt]);

    const normalizeWithDelivery = useCallback((raw: ChatMessageResponse) => {
        const message = normalizeMessage(raw);
        message.delivered = message.delivered || deliveredIds.current.has(message.id);
        return message;
    }, []);

    const acknowledge = useCallback((message: ChatMessage) => {
        if (client?.connected && message.reciverId === String(profileId) && !message.delivered) {
            client.publish({
                destination: "/app/chat.delivered",
                body: JSON.stringify({ messageId: message.id }),
            });
        }
    }, [client, profileId]);

    async function loadOlderMessages(){
        const receiverId = activeConversationRef.current?.userId;
        if(!receiverId || loadingMessages || loadingOlder || !hasMore || !messages.length)
            return ;
        const oldest = messages[0];
        const requestId = messagesRequestRef.current;
        setLoadingOlder(true);
        try{
            const data = (await axiosClient.get<ChatMessageResponse[]>(`/chat/messages/${receiverId}`,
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
            const thread = messagesContainerRef.current;
            if (thread && older.length > 0) {
                const visibleTop = thread.getBoundingClientRect().top;
                const element = Array.from(thread.querySelectorAll<HTMLElement>("[data-chat-entry]"))
                    .find((entry) => entry.getBoundingClientRect().bottom > visibleTop);
                historyAnchor.current = element ? { element, top: element.getBoundingClientRect().top } : null;
            }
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
                setError("Could not load older messages. Try again.");
        }finally{
            if (requestId === messagesRequestRef.current)
                setLoadingOlder(false);
        }
    }
    const loadMessages = useCallback(async (receiverId: string) => {
        if (!profileId || !receiverId) return;

        const requestId = ++messagesRequestRef.current;
        setHasMore(false);
        setLoadingOlder(false);
        historyAnchor.current = null;
        followLatest.current = true;
        setReadingHistory(false);
        setLoadingMessages(true);
        setThreadLoadFailed(false);
        setMessages([]);
        try {
            const data = (await axiosClient.get<ChatMessageResponse[]>(`/chat/messages/${receiverId}`,{params: {limit: PAGE_SIZE}})).data;
            const normalized = data.map(normalizeWithDelivery);
            if (requestId !== messagesRequestRef.current) return;
            setHasMore(data.length === PAGE_SIZE);
            setMessages(current => {
                if(requestId !== messagesRequestRef.current || activeConversationRef.current?.userId !== receiverId)
                    return current;
                const merged = new Map<string, ChatMessage>();
                for (const message of [...normalized, ...current]){
                    merged.set(message.id,
                        {
                            ...message,
                            delivered: Boolean(message.delivered
                                || merged.get(message.id)?.delivered
                                || deliveredIds.current.has(message.id))
                        })
                }
                return [...merged.values()].sort((a, b)=> (Date.parse(a.createdAt ?? "") || 0) - (Date.parse(b.createdAt ?? "") || 0));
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
        } catch {
            if (requestId === messagesRequestRef.current) {
                setThreadLoadFailed(true);
            }
        } finally {
            if (requestId === messagesRequestRef.current) setLoadingMessages(false);
        }
    }, [acknowledge, normalizeWithDelivery, profileId]);

    const handleCancelFile = useCallback(() => {
        setSelectedFile(null);
        setFilePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, []);

    const handleSelectConversation = useCallback((conv: Conversation, trigger?: HTMLButtonElement) => {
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
        conversationTrigger.current = trigger ?? null;
        mobileFocus.current = "thread";
        setActiveConversation(conv);
        setInputValue("");
        handleCancelFile();
        setConversations((prev) => prev.map((c) =>
            (c.userId === conv.userId
                ? { ...c, unread: false }
                : c)
        )
        );
        void loadMessages(conv.userId);
    }, [handleCancelFile, loadMessages, setUnredState]);

    useEffect(() => {
        if (loadingConnections || !targetUserId) return;
        let active = true;
        const userId = String(targetUserId);

        async function openConversation() {
            const existing = conversations.find((conversation) => conversation.userId === userId);
            const conversation: Conversation = existing ?? (await Promise.all([
                getUserProfileWithID({ id: userId }),
                axiosClient.get<boolean>(`/chat/presence/${userId}`),
            ]).then(([{ data }, { data: online }]): Conversation => ({
                userId,
                online,
                name: `${data?.firstname || ""} ${data?.lastname || ""}`.trim() || "Deleted User",
                avatar: resolveImageUrl(data?.image) || avatar,
                title: data?.headline,
                time: "",
                preview: "No messages yet",
                unread: false,
                timestamp: 0,
            })));

            if (!active) return;
            if (!existing) setConversations((previous) => [conversation, ...previous]);
            handleSelectConversation(conversation);
            navigate(location.pathname, { replace: true, state: null });
        }

        // Defer route-driven updates until the current render has committed.
        void Promise.resolve().then(() => {
            if (active) return openConversation();
        }).catch(() => {
            if (active) setError("Unable to open this conversation.");
        });
        return () => { active = false; };
    }, [conversations, handleSelectConversation, loadingConnections, location.pathname, navigate, targetUserId]);

    useEffect(() => {
        if (!client || !socketConnected || !profileId)
            return;
        const subscription = client.subscribe(STOMP_DESTINATIONS.receiveMessages(profileId),
            (frame) => {
                try {
                    const event: ChatEvent = JSON.parse(frame.body);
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
                    if (event.type) return;
                    const incoming = normalizeWithDelivery(event);
                    const conversationUserId = incoming.senderId === String(profileId)
                        ? incoming.reciverId
                        : incoming.senderId;
                    const displayContent = getMessagePreview(incoming);
                    const id = conversationUserId;
                    const profileRequest = profiles.current.get(id) ?? getUserProfileWithID({ id });
                    profiles.current.set(id, profileRequest);
                    Promise.all([
                        profileRequest,
                        axiosClient.get<boolean>(`/chat/presence/${encodeURIComponent(id)}`),
                    ])
                        .then(([profileRes, presenceRes]) => {
                            const data = profileRes.data;

                            setConversations(previous => {
                                const timestamp = Date.parse(incoming.createdAt ?? "") || 0;
                                const existing = previous.find(c => c.userId === id);

                                if (existing && existing.timestamp > timestamp) return previous;

                                const conversation: Conversation = {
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
                } catch {
                    // Ignore malformed socket frames.
                }
            }
        );
        const active = activeConversationRef.current;
        if (active?.userId) void loadMessages(active.userId);
        return ()=>{
            if (client.connected)
                subscription.unsubscribe();
        }
    }, [client, loadMessages, normalizeWithDelivery, socketConnected, profileId]);

    useEffect(() => {
        if (!filePreview)
            return ;
        return () => URL.revokeObjectURL(filePreview);
    }, [filePreview]);

    useLayoutEffect(() => {
        const destination = mobileFocus.current;
        mobileFocus.current = null;
        if (!destination || !window.matchMedia("(width < 48rem)").matches) return;
        const lastTrigger = conversationTrigger.current;
        const target = destination === "thread"
            ? threadHeadingRef.current
            : lastTrigger?.isConnected ? lastTrigger : conversationListHeadingRef.current;
        target?.focus({ preventScroll: true });
    }, [activeConversation]);

    useLayoutEffect(() => {
        const thread = messagesContainerRef.current;
        if (!thread) return;
        const anchor = historyAnchor.current;
        historyAnchor.current = null;
        if (anchor?.element.isConnected) {
            thread.scrollTop += anchor.element.getBoundingClientRect().top - anchor.top;
        } else if (followLatest.current) {
            thread.scrollTop = thread.scrollHeight;
        }
    }, [messages, loadingMessages]);

    function handleThreadScroll() {
        const thread = messagesContainerRef.current;
        if (!thread) return;
        const isNearLatest = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 72;
        followLatest.current = isNearLatest;
        setReadingHistory(!isNearLatest);
    }

    function scrollToLatest() {
        const thread = messagesContainerRef.current;
        followLatest.current = true;
        if (thread) thread.scrollTop = thread.scrollHeight;
        setReadingHistory(false);
    }

    function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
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

    async function handleDeleteMessage(messageId: string) {
        try {
            const response = await axiosClient.delete("/chat/messages", { data: { messageId } });
            if (response.status === HttpStatusCode.Ok) {
                setMessages((current) => current.filter((message) => message.id !== messageId));
            }
        } catch (error) {
            const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
            setError(message || "Unable to delete message.");
        }
    }
    async function handleSend() {
        const content = inputValue.trim();
        if (isUploading || (!content && !selectedFile) || !profileId || !activeConversation?.userId) return;
        
        if (!client || !client.connected) {
            setError("Chat service is currently disconnected.");
            return;
            
        }
        
        const result = messageSchema.safeParse(content);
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
                const upload = (await axiosClient.post<{ fileUrl?: string }>(`chat/upload/${receiverId}`, formData, {
                    onUploadProgress: ({ progress }) => setUploadProgress(progress),
                })).data;
                if (!upload.fileUrl)
                    throw new Error("Upload response did not include a file URL");
                uploadedFileUrl = upload.fileUrl;
                uploadedFileType = selectedFile.type.startsWith("image/") ? "IMAGE" : "DOCUMENT";
                await showUploadComplete(setUploadProgress);
            } catch (err) {
                const response = isAxiosError<{ message?: string }>(err) ? err.response : undefined;
                const status = response?.status;
                const message = response?.data?.message;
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

            if (activeConversationRef.current?.userId === receiverId) {
                scrollToLatest();
                setInputValue("");
                handleCancelFile();
                setError("");
            }
        } catch {
            setError("Unable to send message.");
        }
    }

    useEffect(()=>{
        return () =>{
            setUnredState(prev => ({
                ...prev,
                activeUserId: null,
            }));
        }
    }, [setUnredState]);

    function showConversations() {
        activeConversationRef.current = null;
        messagesRequestRef.current += 1;
        mobileFocus.current = "list";
        setActiveConversation(null);
        setUnredState((previous) => ({ ...previous, activeUserId: null }));
    }

    const query = searchQuery.trim().toLowerCase();
    const filteredConversations = query
        ? conversations.filter((c) => c.name.toLowerCase().includes(query))
        : conversations;

    return (
        <section aria-label="Messages" className="flex h-full w-full flex-col bg-white">
            {error && (
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800 sm:px-6">
                    <p role="alert">{error}</p>
                    <button className="hp-secondary min-h-8! text-xs" onClick={() => setError("")} type="button">Dismiss</button>
                </div>
            )}

            <div className="flex min-h-0 w-full flex-1">
                <div className={`w-full shrink-0 border-[var(--hp-line)] md:w-fit md:border-r ${activeConversation ? 'hidden md:block' : ''}`}>
                    <ConversationSidebar
                        conversations={filteredConversations.map(conv => ({...conv, unread: Boolean(unreadState.users[conv.userId])}))}
                        activeConversation={activeConversation}
                        onSelectConversation={handleSelectConversation}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        loading={loadingConnections}
                        failed={connectionsFailed}
                        retry={() => {
                            setConnectionsFailed(false);
                            setLoadingConnections(true);
                            setConnectionsAttempt((previous) => previous + 1);
                        }}
                        headingRef={conversationListHeadingRef}
                    />
                </div>

                <div className={`h-full min-w-0 flex-1 flex-col bg-[var(--hp-canvas)] ${activeConversation ? 'flex' : 'hidden md:flex'}`}>
                    <ChatPanel
                        key={activeConversation?.userId ?? "empty"}
                        activeConversation={activeConversation}
                        messages={messages}
                        loadingMessages={loadingMessages}
                        loadFailed={threadLoadFailed}
                        onRetry={() => { if (activeConversation) void loadMessages(activeConversation.userId); }}
                        currentUserId={profileId}
                        onBack={showConversations}
                        messagesContainerRef={messagesContainerRef}
                        headingRef={threadHeadingRef}
                        onThreadScroll={handleThreadScroll}
                        readingHistory={readingHistory}
                        onJumpToLatest={scrollToLatest}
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
                        onDeleteMessage={handleDeleteMessage}
                    />
                </div>
            </div>
        </section>
    );
}
