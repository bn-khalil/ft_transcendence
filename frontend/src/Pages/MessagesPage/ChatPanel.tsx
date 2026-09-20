import React from "react";
import { AttachmentIcon, SendIcon } from "../../Components/Common/ChatIcons.tsx";
import { formatTime, resolveImageUrl } from "../../utils/chatUtils.ts";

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
    if (!activeConversation) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Select a connection to start messaging.
            </div>
        );
    }

    const sendDisabled = (!inputValue.trim() && !selectedFile) || !socketConnected || isUploading;

    return (
        <>
            <div className="shrink-0 h-[60px] flex items-center gap-3 px-6 border-b border-gray-200 bg-white">
                <img src={activeConversation.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                <div>
                    <div className="text-sm font-semibold text-gray-800">{activeConversation.name}</div>
                    <div className="text-xs text-gray-500">{activeConversation.title}</div>
                </div>
            </div>

            <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto px-6 py-5 flex flex-col gap-2.5">
                {loadingMessages && <div className="text-center text-gray-400 text-[13px]">Loading messages...</div>}
                {!loadingMessages && !messages.length && (
                    <div className="text-center text-gray-400 m-auto text-[13px]">No messages yet.</div>
                )}

                {messages.map((msg) => {
                    const isMe = msg.senderId === String(currentUserId);
                    const fullFileUrl = msg.fileUrl ? resolveImageUrl(msg.fileUrl) : null;

                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div
                                className={`max-w-[65%] px-3.5 py-2.5 rounded-xl shadow-sm text-sm break-words ${
                                    isMe ? "bg-orange-500 text-white" : "bg-white text-gray-800"
                                }`}
                            >
                                {msg.fileUrl && msg.fileType === "IMAGE" && (
                                    <img src={fullFileUrl} alt="attachment" className={`max-w-full rounded-lg ${msg.content ? "mb-2" : ""}`} />
                                )}

                                {msg.fileUrl && msg.fileType === "DOCUMENT" && (
                                    <a
                                        href={fullFileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`block underline font-semibold ${isMe ? "text-white" : "text-blue-500"} ${msg.content ? "mb-2" : ""}`}
                                    >
                                        📄 View Document
                                    </a>
                                )}

                                {msg.content && <div>{msg.content}</div>}
                            </div>
                            <span className="text-[10px] text-gray-400 mt-0.5 px-0.5">{formatTime(msg.createdAt)}</span>
                        </div>
                    );
                })}
            </div>

            <div className="shrink-0 px-6 py-4 bg-white border-t border-gray-200 z-10">
                {selectedFile && (
                    <div className="px-3 py-2 bg-gray-100 rounded-lg mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            {filePreview ? (
                                <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded-md" />
                            ) : (
                                <span className="text-2xl">📄</span>
                            )}
                            <div className="flex flex-col">
                                <span className="text-[13px] font-semibold text-gray-700">{selectedFile.name}</span>
                                <span className="text-[11px] text-gray-500">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                            </div>
                        </div>
                        <button type="button" onClick={onCancelFile} disabled={isUploading} className="text-red-500 text-base font-bold px-2 py-1">
                            ✕
                        </button>
                    </div>
                )}

                <div className="flex items-center gap-2.5 border border-gray-200 rounded-lg px-3 py-1.5">
                    <input type="file" ref={fileInputRef} onChange={onFileSelect} className="hidden" accept="image/*,.pdf,.doc,.docx" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="p-1 flex items-center">
                        <AttachmentIcon />
                    </button>
                    <input
                        type="text"
                        placeholder={isUploading ? "Uploading file..." : "Type your message..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), onSend())}
                        disabled={isUploading}
                        className="flex-1 outline-none text-sm py-1.5 bg-transparent"
                    />
                    <button
                        type="button"
                        onClick={onSend}
                        disabled={sendDisabled}
                        className={`rounded-md px-3 py-2 flex items-center justify-center transition-colors ${
                            sendDisabled ? "bg-gray-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"
                        }`}
                    >
                        {isUploading ? <span className="text-white text-xs">...</span> : <SendIcon />}
                    </button>
                </div>
            </div>
        </>
    );
}