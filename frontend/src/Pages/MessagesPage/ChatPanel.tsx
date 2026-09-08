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
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#9CA3AF" }}>
                Select a connection to start messaging.
            </div>
        );
    }

    const sendDisabled = (!inputValue.trim() && !selectedFile) || !socketConnected || isUploading;

    return (
        <>
            <div style={{ flexShrink: 0, height: "60px", display: "flex", alignItems: "center", gap: "12px", padding: "0 24px", borderBottom: "1px solid #E5E7EB", backgroundColor: "#fff" }}>
                <img src={activeConversation.avatar} alt="" style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover" }} />
                <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#1F2937" }}>{activeConversation.name}</div>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>{activeConversation.title}</div>
                </div>
            </div>

            <div ref={messagesContainerRef} style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {loadingMessages && <div style={{ textAlign: "center", color: "#9CA3AF", fontSize: "13px" }}>Loading messages...</div>}
                {!loadingMessages && messages.length === 0 && (
                    <div style={{ textAlign: "center", color: "#9CA3AF", margin: "auto", fontSize: "13px" }}>No messages yet.</div>
                )}

                {messages.map((msg) => {
                    const isMe = msg.senderId === String(currentUserId);
                    const fullFileUrl = msg.fileUrl ? resolveImageUrl(msg.fileUrl) : null;

                    return (
                        <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start" }}>
                            <div
                                style={{
                                    maxWidth: "65%",
                                    padding: "10px 14px",
                                    borderRadius: "12px",
                                    backgroundColor: isMe ? "#F97316" : "#fff",
                                    color: isMe ? "#fff" : "#1F2937",
                                    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                                    fontSize: "14px",
                                    wordBreak: "break-word",
                                }}
                            >
                                {msg.fileUrl && msg.fileType === "IMAGE" && (
                                    <img src={fullFileUrl} alt="attachment" style={{ maxWidth: "100%", borderRadius: "8px", marginBottom: msg.content ? "8px" : "0" }} />
                                )}

                                {msg.fileUrl && msg.fileType === "DOCUMENT" && (
                                    <a
                                        href={fullFileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ color: isMe ? "#fff" : "#3B82F6", textDecoration: "underline", display: "block", marginBottom: msg.content ? "8px" : "0", fontWeight: 600 }}
                                    >
                                        📄 View Document
                                    </a>
                                )}

                                {msg.content && <div>{msg.content}</div>}
                            </div>
                            <span style={{ fontSize: "10px", color: "#9CA3AF", marginTop: "2px", padding: "0 2px" }}>{formatTime(msg.createdAt)}</span>
                        </div>
                    );
                })}
            </div>

            <div style={{ flexShrink: 0, padding: "16px 24px", backgroundColor: "#fff", borderTop: "1px solid #E5E7EB", zIndex: 10 }}>
                {selectedFile && (
                    <div style={{ padding: "8px 12px", backgroundColor: "#F3F4F6", borderRadius: "8px", marginBottom: "8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            {filePreview ? (
                                <img src={filePreview} alt="Preview" style={{ height: "40px", width: "40px", objectFit: "cover", borderRadius: "6px" }} />
                            ) : (
                                <span style={{ fontSize: "24px" }}>📄</span>
                            )}
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                <span style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>{selectedFile.name}</span>
                                <span style={{ fontSize: "11px", color: "#6B7280" }}>{(selectedFile.size / 1024).toFixed(1)} KB</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onCancelFile}
                            disabled={isUploading}
                            style={{ border: "none", background: "none", cursor: "pointer", color: "#EF4444", fontSize: "16px", fontWeight: "bold", padding: "4px 8px" }}
                        >
                            ✕
                        </button>
                    </div>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: "10px", border: "1px solid #E5E7EB", borderRadius: "8px", padding: "6px 12px" }}>
                    <input type="file" ref={fileInputRef} onChange={onFileSelect} style={{ display: "none" }} accept="image/*,.pdf,.doc,.docx" />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", display: "flex", alignItems: "center" }}
                    >
                        <AttachmentIcon />
                    </button>
                    <input
                        type="text"
                        placeholder={isUploading ? "Uploading file..." : "Type your message..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), onSend())}
                        disabled={isUploading}
                        style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", padding: "6px 0", backgroundColor: "transparent" }}
                    />
                    <button
                        type="button"
                        onClick={onSend}
                        disabled={sendDisabled}
                        style={{
                            backgroundColor: sendDisabled ? "#D1D5DB" : "#F97316",
                            border: "none",
                            borderRadius: "6px",
                            padding: "8px 12px",
                            cursor: sendDisabled ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "background-color 0.2s",
                        }}
                    >
                        {isUploading ? <span style={{ color: "white", fontSize: "12px" }}>...</span> : <SendIcon />}
                    </button>
                </div>
            </div>
        </>
    );
}