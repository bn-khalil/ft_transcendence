import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { Fragment, useEffect, useState, type ChangeEvent, type RefObject } from "react";
import {
    ArrowLeft,
    ArrowDown,
    MessageSquare,
    Check,
    CheckCheck,
    FileText,
    MoreVertical,
    Paperclip,
    Send,
    UserRound,
} from "lucide-react";
import Modal from "@mui/material/Modal";
import { formatTime, type ChatMessage, type Conversation } from "../../utils/chatUtils.ts";
import {Link} from "react-router-dom";
import { axiosClient } from "../../network/apiClient.ts";

function ChatAttachment({ fileUrl, fileType }: { fileUrl: string; fileType: string | null }) {
    const [url, setUrl] = useState("");
    const [zoom, setZoom] = useState(1);
    const [open, setOpen] = useState(false);
    const name = fileUrl.split("/").pop() ?? "";
    const displayName = name.replace(/^[0-9a-f-]{36}_/i, "");

    useEffect(() => {
        let cancelled = false;
        let objectUrl = "";

        axiosClient.get(`/chat/files/${encodeURIComponent(name)}`, {
            responseType: "blob",
        }).then(({ data }) => {
            objectUrl = URL.createObjectURL(data);
            if (cancelled) URL.revokeObjectURL(objectUrl);
            else setUrl(objectUrl);
        }).catch(() => {});

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [name]);

    function openViewer() {
        setZoom(1);
        setOpen(true);
    }

    function closeViewer() {
        setOpen(false);
        setZoom(1);
    }
    if (!url) return null;

    return fileType === "IMAGE" ? (
        <>
            <button type="button" onClick={openViewer} aria-label="Expand image">
                <img src={url} alt="attachment"
                    className="max-h-64 max-w-full rounded-lg object-contain" />
            </button>
            <Modal open={open} onClose={closeViewer}>
                <div className="fixed inset-0 flex flex-col bg-[#0b141a] text-white outline-none">
                    <div className="flex h-14 shrink-0 items-center justify-between bg-[#202c33] px-5">
                        <button type="button" onClick={closeViewer}
                                aria-label="Close viewer" className="text-2xl hover:text-gray-300">
                            ×
                        </button>
                        <span className="max-w-[50vw] truncate text-sm">{displayName}</span>
                        <div className="flex gap-5 text-xl">
                            <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, z - 0.25))}>−</button>
                            <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>+</button>
                        </div>
                    </div>

                    <div className="min-h-0 min-w-0 flex-1 overflow-auto">
                        <div
                            className="p-6"
                            style={{
                                width: `${zoom * 100}%`,
                                height: `${zoom * 100}%`,
                            }}
                        >
                            <img
                                src={url}
                                alt={displayName}
                                draggable={false}
                                className="block h-full w-full object-contain"
                            />
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    ) : (
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold underline underline-offset-2">
            <FileText size={16} className="shrink-0" aria-hidden="true" /> {displayName}
        </a>
    );
}
interface ChatPanelProps {
    activeConversation: Conversation | null;
    messages: ChatMessage[];
    loadingMessages: boolean;
    loadFailed: boolean;
    onRetry: () => void;
    currentUserId: string;
    messagesContainerRef: RefObject<HTMLDivElement | null>;
    headingRef: RefObject<HTMLHeadingElement | null>;
    onThreadScroll: () => void;
    readingHistory: boolean;
    onJumpToLatest: () => void;
    fileInputRef: RefObject<HTMLInputElement | null>;
    selectedFile: File | null;
    filePreview: string | null;
    isUploading: boolean;
    uploadProgress?: number;
    inputValue: string;
    setInputValue: (value: string) => void;
    onFileSelect: (event: ChangeEvent<HTMLInputElement>) => void;
    onCancelFile: () => void;
    onSend: () => Promise<void>;
    socketConnected: boolean;
    onBack: () => void;
    hasMore: boolean;
    loadingOlder: boolean;
    onLoadOlder: () => Promise<void>;
    onDeleteMessage: (id: string) => Promise<void>;
}

const dayFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function messageDay(date: string | null) {
    const timestamp = date ? Date.parse(date) : NaN;
    return Number.isFinite(timestamp)
        ? dayFormatter.format(timestamp)
        : "";
}

export default function ChatPanel({
    activeConversation,
    messages,
    loadingMessages,
    loadFailed,
    onRetry,
    currentUserId,
    messagesContainerRef,
    headingRef,
    onThreadScroll,
    readingHistory,
    onJumpToLatest,
    fileInputRef,
    selectedFile,
    filePreview,
    isUploading,
    uploadProgress,
    inputValue,
    setInputValue,
    onFileSelect,
    onCancelFile,
    onSend,
    socketConnected,
    onBack,
    hasMore,
    loadingOlder,
    onLoadOlder,
    onDeleteMessage
 }: ChatPanelProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [openMessageMenuId, setOpenMessageMenuId] = useState<string | null>(null);
    
    if (!activeConversation) {
        return (
            <div className="grid min-w-0 flex-1 place-items-center px-4 py-6 text-center">
                <div>
                    <MessageSquare size={32} strokeWidth={1.4} className="mx-auto mb-4 text-[var(--hp-accent-ink)]" aria-hidden="true" />
                    <h2 className="text-2xl font-bold tracking-tight">Select a conversation</h2>
                    <p className="mt-1 text-sm text-[var(--hp-muted)]">Choose a conversation to read or reply.</p>
                </div>
            </div>
        );
    }
    const sendDisabled = (!inputValue.trim() && !selectedFile) || !socketConnected || isUploading;
  
    return (
        <>
            <div className="flex min-h-16 shrink-0 items-center gap-2.5 border-b border-[var(--hp-line)] bg-white px-3 py-2 sm:px-5">
                <button type="button" onClick={onBack} className="hp-icon-button shrink-0 md:hidden!" aria-label="Back to conversations">
                    <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <img src={activeConversation.avatar} alt="" className="size-9 shrink-0 rounded-md object-cover" />
                <div className="min-w-0">
                    <h2 ref={headingRef} tabIndex={-1} className="truncate text-base font-bold text-[var(--hp-ink)]">{activeConversation.name}</h2>
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--hp-muted)]">
                        {activeConversation.title && <p className="hidden truncate sm:block">{activeConversation.title}</p>}
                        <span className={`inline-flex shrink-0 items-center gap-1.5 ${activeConversation.online ? "text-[var(--hp-positive)]" : ""}`}>
                            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                            {activeConversation.online ? "Online" : "Offline"}
                        </span>
                    </div>
                </div>
                <div className="ml-auto relative">
                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-label="Conversation options" aria-expanded={menuOpen} className="hp-icon-button">
                            <MoreVertical size={20}/>
                    </button>
                    {menuOpen && 
                                (<div className="absolute right-0 top-10 z-20 w-36 border border-gray-200 bg-white p-1 shadow-lg">
                                    <Link to={`/users/${activeConversation.userId}/profile`} 
                                            onClick={()=> setMenuOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-[var(--hp-accent-wash)] hover:text-[var(--hp-accent-ink)]">
                                                <UserRound size={16}/>
                                                View Profile
                                    </Link>
                                </div>)
                    }
                </div>
            </div>

            <div ref={messagesContainerRef} onScroll={onThreadScroll} tabIndex={0} role="region" aria-label="Conversation messages"
                className="hp-message-thread flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 focus-visible:outline-offset-[-3px] sm:px-6 lg:px-10">
                {loadingMessages && <div className="space-y-4" role="status" aria-label="Loading messages"><span className="hp-skeleton block h-10 w-1/3" /><span className="hp-skeleton ml-auto block h-10 w-2/5" /></div>}
                {loadFailed && <div className="hp-panel mx-auto p-4 text-center">
                    <p role="alert" className="text-sm text-[var(--hp-danger)]">Couldn’t load this conversation.</p>
                    <button type="button" className="hp-secondary mt-3" onClick={onRetry}>Try again</button>
                </div>}
                {!loadingMessages && !loadFailed && !messages.length && (
                    <div className="m-auto text-center text-sm text-[var(--hp-muted)]">No messages yet.</div>
                )}
                {hasMore && !loadingMessages && (
                    <div className="flex shrink-0 justify-center pb-3">
                        <button
                            type="button"
                            onClick={onLoadOlder}
                            disabled={loadingOlder}
                            className="rounded-full border border-gray-200 px-4 py-1.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50">
                            {loadingOlder ? "Loading..." : "Load older messages"}
                        </button>
                    </div>
                )}
                {messages.map((msg, index) => {
                    const isMe = msg.senderId === currentUserId;
                    const day = messageDay(msg.createdAt);
                    const previousDay = index > 0 ? messageDay(messages[index - 1].createdAt) : "";
                
                    return (
                        <Fragment key={msg.id}>
                            {day && day !== previousDay && (
                                <div className="flex items-center gap-3 py-2 text-xs font-semibold text-[var(--hp-muted)] before:flex-1 before:border-t before:border-[var(--hp-line)] after:flex-1 after:border-t after:border-[var(--hp-line)]">
                                    <time dateTime={msg.createdAt ?? undefined}>{day}</time>
                                </div>
                            )}
                        <div data-chat-entry className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div className="group flex max-w-[85%] items-center sm:max-w-[65%]">
                                <div
                                    className={`min-w-0 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] ${
                                        isMe ? "rounded-br-sm bg-[var(--hp-action)] text-white" : "rounded-bl-sm border border-[var(--hp-line)] bg-white text-[var(--hp-ink)]"
                                    }`}
                                >
                                    {msg.fileUrl && (
                                        <ChatAttachment fileUrl={msg.fileUrl} fileType={msg.fileType} />
                                    )}

                                    {msg.content && <div>{msg.content}</div>}
                                </div>
                                {isMe && (
                                    <div className="relative shrink-0">
                                        <button
                                            type="button"
                                            aria-label="Message options"
                                            aria-expanded={openMessageMenuId === msg.id}
                                            className="grid size-6 place-items-center rounded-full text-gray-500
                                                    transition-colors hover:bg-gray-100 hover:text-gray-800
                                                    [@media(hover:hover)]:opacity-0
                                                    [@media(hover:hover)]:group-hover:opacity-100
                                                    focus-visible:opacity-100! aria-expanded:opacity-100!"
                                            onClick={() =>
                                                setOpenMessageMenuId(current => current === msg.id ? null : msg.id)
                                            }
                                        >
                                            <MoreVertical size={16} />
                                        </button>

                                        {openMessageMenuId === msg.id && (
                                            <div className="absolute right-0 top-full z-20 mt-1 min-w-28 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                                                <button
                                                    type="button"
                                                    className="w-full rounded-md px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
                                                    onClick={() => {
                                                        setOpenMessageMenuId(null);
                                                        void onDeleteMessage(msg.id);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className={`mt-0.5 flex items-center gap-1 px-0.5 text-[var(--hp-muted)] ${isMe ? "mr-6" : ""}`}>
                                <span className="text-[11px]">
                                    {formatTime(msg.createdAt)}
                                </span>

                                {isMe && (
                                    <span
                                        title={msg.delivered ? "Delivered" : "Sent"}
                                        aria-label={msg.delivered ? "Delivered" : "Sent"}
                                    >
                                        {msg.delivered
                                            ? <CheckCheck size={14} aria-hidden="true" />
                                            : <Check size={14} aria-hidden="true" />}
                                    </span>
                                )}
                            </div>
                        </div>
                        </Fragment>
                    );
                })}
            </div>

            <div className="relative z-10 shrink-0 border-t border-[var(--hp-line)] bg-white px-3 py-3 sm:px-6">
                {readingHistory && (
                    <button type="button" className="hp-secondary absolute right-3 bottom-full mb-3 shadow-[var(--hp-elevation-menu)] sm:right-6"
                        onClick={(event) => {
                            onJumpToLatest();
                            if (event.detail === 0) messagesContainerRef.current?.focus({ preventScroll: true });
                        }}>
                        <ArrowDown size={15} aria-hidden="true" /> Jump to latest
                    </button>
                )}
                {selectedFile && (
                    <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-gray-100 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md">
                                {filePreview ? (
                                    <img src={filePreview} alt="Preview" className="size-full object-cover" />
                                ) : (
                                    <FileText size={20} aria-hidden="true" />
                                )}
                                {isUploading && <UploadProgressRing label="Uploading chat attachment" progress={uploadProgress} />}
                            </div>
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate text-[13px] font-semibold text-gray-700">{selectedFile.name}</span>
                                <span className="text-[11px] text-gray-500">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                            </div>
                        </div>
                        <button type="button" aria-label="Remove attachment" onClick={onCancelFile} disabled={isUploading} className="shrink-0 px-2 py-1 text-base font-bold text-red-500">
                            ✕
                        </button>
                    </div>
                )}

                {!socketConnected && <p role="status" className="mb-2 text-xs text-[var(--hp-muted)]">Connecting to messages…</p>}
                <div className="flex items-center gap-2 rounded-xl border border-[var(--hp-line)] bg-[var(--hp-canvas)] px-2 py-1.5 focus-within:border-[var(--hp-action)]">
                    <input type="file" ref={fileInputRef} onChange={onFileSelect} className="hidden" accept="image/*,.pdf,.doc,.docx" />
                    <button type="button" aria-label="Attach a file" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="hp-icon-button shrink-0">
                        <Paperclip size={19} className="text-gray-500" />
                    </button>
                    <input
                        type="text"
                        aria-label="Message"
                        placeholder={isUploading ? "Uploading file..." : "Type your message..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(event) => {
                            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                            event.preventDefault();
                            if (!sendDisabled) void onSend();
                        }}
                        disabled={isUploading}
                        className="min-w-0 flex-1 rounded-sm bg-transparent px-1 py-1.5 text-sm"
                    />
                    <button
                        type="button"
                        onClick={onSend}
                        disabled={sendDisabled}
                        aria-label="Send message"
                        className="hp-primary"
                    >
                        {isUploading ? <span className="text-white text-xs">...</span> : <Send size={17} className="text-white" />}
                    </button>
                </div>
            </div>
        </>
    );
}
