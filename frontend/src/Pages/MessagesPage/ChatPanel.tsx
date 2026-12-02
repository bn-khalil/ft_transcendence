// @ts-nocheck
import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { useEffect } from "react";
import {
    Check,
    CheckCheck,
    MoreVertical,
    Paperclip,
    Send,
    UserRound,
} from "lucide-react";
import Modal from "@mui/material/Modal";
import { formatTime } from "../../utils/chatUtils.ts";
import {useState} from "react";
import {Link} from "react-router-dom";
import { axiosClient } from "../../network/apiClient.ts";

function ChatAttachment({ fileUrl, fileType }) {
    const [url, setUrl] = useState("");
    const [zoom, setZoom] = useState(1);
    const [open, setOpen] = useState(false);
    const name = fileUrl.split("/").pop();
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
    }, [fileUrl]);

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
                            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))}>−</button>
                            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>+</button>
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
        <a href={url} target="_blank" rel="noreferrer" >
            📄 {displayName}
        </a>
    );
}
export default function ChatPanel({
                                      activeConversation,
                                      messages,
                                      loadingMessages,
                                      currentUserId,
                                      messagesContainerRef,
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
                                      hasMore,
                                      loadingOlder,
                                      onLoadOlder,
                                      onDeleteMessage
                                  }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [openMessageMenuId, setOpenMessageMenuId] = useState(false);
    
    if (!activeConversation) {
        return (
            <div className="flex min-w-0 flex-1 items-center justify-center px-3 py-6 text-center text-gray-400">
                <p className="min-w-0 max-w-full text-sm [overflow-wrap:anywhere]">
                    Select a conversation to start messaging.
                </p>
            </div>
        );
    }
    const sendDisabled = (!inputValue.trim() && !selectedFile) || !socketConnected || isUploading;
  
    return (
        <>
            <div className="shrink-0 h-[60px] flex items-center gap-3 px-3 sm:px-6 border-b border-gray-200 bg-white">
                <img src={activeConversation.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-800">{activeConversation.name}</div>
                    <div className="text-xs text-gray-500">{activeConversation.title}</div>
                    <div className={`text-xs ${
                        activeConversation.online ? "text-green-600" : "text-gray-400"
                    }`}>
                        {activeConversation.online ? "Online" : "Offline"}
                    </div>
                </div>
                <div className="ml-auto relative">
                    <button
                        type="button"
                        onClick={()=> setMenuOpen(!menuOpen)}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800">
                            <MoreVertical size={20}/>
                    </button>
                    {menuOpen && 
                                (<div className="absolute right-0 top-10 z-20 w-36 border border-gray-200 bg-white p-1 shadow-lg">
                                    <Link to={`/users/${activeConversation.userId}/profile`} 
                                            onClick={()=> setMenuOpen(false)}
                                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">
                                                <UserRound size={16}/>
                                                View Profile
                                    </Link>
                                </div>)
                    }
                </div>
            </div>

            <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto px-3 py-3 sm:px-6 sm:py-5 flex flex-col gap-2.5">
                {loadingMessages && <div className="text-center text-gray-400 text-[13px]">Loading messages...</div>}
                {!loadingMessages && !messages.length && (
                    <div className="text-center text-gray-400 m-auto text-[13px]">No messages yet.</div>
                )}
                {hasMore && !loadingMessages && (
                    <div className="flex shrink-0 justify-center pb-3">
                        <button
                            type="button"
                            onClick={onLoadOlder}
                            disabled={loadingOlder}
                            className="rounded-full border border-gray-200 px-4 py-1.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50">
                            {loadingOlder ? "Loading..." : "Load older meassages"}
                        </button>
                    </div>
                )}
                {messages.map((msg) => {
                    const isMe = msg.senderId === String(currentUserId);
                
                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div className="group flex max-w-[85%] items-center sm:max-w-[65%]">
                                <div
                                    className={`min-w-0 px-3 py-2 rounded-xl shadow-sm text-sm break-words ${
                                        isMe ? "bg-orange-500 text-white" : "bg-white text-gray-800"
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
                            <div className={`mt-0.5 flex items-center gap-1 px-0.5 text-gray-400 ${isMe ? "mr-6" : ""}`}>
                                <span className="text-[10px]">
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
                    );
                })}
            </div>

            <div className="shrink-0 px-3 py-3 sm:px-6 sm:py-4 bg-white border-t border-gray-200 z-10">
                {selectedFile && (
                    <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-gray-100 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md">
                                {filePreview ? (
                                    <img src={filePreview} alt="Preview" className="size-full object-cover" />
                                ) : (
                                    <span className="text-2xl">📄</span>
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

                <div className="flex items-center gap-2.5 border border-gray-200 rounded-lg px-2 sm:px-3 py-1.5">
                    <input type="file" ref={fileInputRef} onChange={onFileSelect} className="hidden" accept="image/*,.pdf,.doc,.docx" />
                    <button type="button" aria-label="Attach a file" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="p-1 flex items-center hover:cursor-pointer">
                        <Paperclip size={19} className="text-gray-500" />
                    </button>
                    <input
                        type="text"
                        placeholder={isUploading ? "Uploading file..." : "Type your message..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), onSend())}
                        disabled={isUploading}
                        className="min-w-0 flex-1 outline-none text-sm py-1.5 bg-transparent"
                    />
                    <button
                        type="button"
                        onClick={onSend}
                        disabled={sendDisabled}
                        className={`rounded-md px-3 py-2 flex items-center justify-center transition-colors ${
                            sendDisabled ? "bg-gray-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600 hover:cursor-pointer"
                        }`}
                    >
                        {isUploading ? <span className="text-white text-xs">...</span> : <Send size={17} className="text-white" />}
                    </button>
                </div>
            </div>
        </>
    );
}
