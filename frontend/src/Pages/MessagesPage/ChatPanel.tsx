// @ts-nocheck
import { useEffect } from "react";
import {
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
        }).catch(console.error);

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [fileUrl]);

    if (!url) return null;

    return fileType === "IMAGE" ? (
        <>
            <button type="button" onClick={()=> setOpen(true)} aria-label="Expand image">
                <img src={url} alt="attachment"
                    className="max-h-64 max-w-full rounded-lg object-contain" />
            </button>
            <Modal open={open} onClose={() => setOpen(false)}>
                <div className="fixed inset-0 flex flex-col bg-[#0b141a] text-white outline-none">
                    <div className="flex h-14 shrink-0 items-center justify-between bg-[#202c33] px-5">
                        <button type="button" onClick={() => setOpen(false)}
                                aria-label="Close viewer" className="text-2xl hover:text-gray-300">
                            ×
                        </button>
                        <span className="max-w-[50vw] truncate text-sm">{displayName}</span>
                        <div className="flex gap-5 text-xl">
                            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))}>−</button>
                            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>+</button>
                        </div>
                    </div>

                    <div className="flex flex-1 items-center justify-center overflow-auto p-6">
                        <img src={url} alt={displayName}
                            style={{ transform: `scale(${zoom})` }}
                            className="max-h-full max-w-full object-contain transition-transform" />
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
                                      inputValue,
                                      setInputValue,
                                      onFileSelect,
                                      onCancelFile,
                                      onSend,
                                      socketConnected,
                                  }) {

    const [menuOpen, setMenuOpen] = useState(false);
    if (!activeConversation) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Select a conversation to start messaging.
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
                    {/* <div className="text-xs text-gray-500">{activeConversation.online ? "online" : "offline"}</div> */}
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

                {messages.map((msg) => {
                    const isMe = msg.senderId === String(currentUserId);
                
                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div
                                className={`max-w-[85%] sm:max-w-[65%] px-3 py-2 rounded-xl shadow-sm text-sm break-words ${
                                    isMe ? "bg-orange-500 text-white" : "bg-white text-gray-800"
                                }`}
                            >
                                {msg.fileUrl && (
                                    <ChatAttachment fileUrl={msg.fileUrl} fileType={msg.fileType} />
                                )}

                                {msg.content && <div>{msg.content}</div>}
                            </div>
                            <span className="text-[10px] text-gray-400 mt-0.5 px-0.5">{formatTime(msg.createdAt)}</span>
                            {isMe &&
                                <span className="text-[10px] text-gray-400 mt-0.5 px-0.5">
                                    {msg.delivered ? "Delivered" : "Sent"}
                                </span>
                            }
                        </div>
                    );
                })}
            </div>

            <div className="shrink-0 px-3 py-3 sm:px-6 sm:py-4 bg-white border-t border-gray-200 z-10">
                {selectedFile && (
                    <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-gray-100 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {filePreview ? (
                                <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded-md" />
                            ) : (
                                <span className="text-2xl">📄</span>
                            )}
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
                    <button type="button" aria-label="Attach a file" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="p-1 flex items-center">
                        <Paperclip size={19} className="text-gray-500" />
                    </button>
                    <input
                        type="text"
                        placeholder={isUploading ? "Uploading file..." : "Type your message..."}
                        value={inputValue}
                        maxLength={4000}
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
                            sendDisabled ? "bg-gray-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"
                        }`}
                    >
                        {isUploading ? <span className="text-white text-xs">...</span> : <Send size={17} className="text-white" />}
                    </button>
                </div>
            </div>
        </>
    );
}
