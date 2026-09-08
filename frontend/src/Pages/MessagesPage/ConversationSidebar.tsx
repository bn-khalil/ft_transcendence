import React from "react";
import { SearchIcon } from "../../Components/Common/ChatIcons.tsx";

export default function ConversationSidebar({
                                                conversations,
                                                activeConversation,
                                                onSelectConversation,
                                                searchQuery,
                                                setSearchQuery,
                                                loading,
                                            }) {
    return (
        <div style={{ width: "320px", flexShrink: 0, borderRight: "1px solid #E5E7EB", display: "flex", flexDirection: "column", height: "100%" }}>
            <div style={{ padding: "12px", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", border: "1px solid #E5E7EB", borderRadius: "6px" }}>
                    <SearchIcon />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ border: "none", outline: "none", width: "100%", fontSize: "14px" }}
                    />
                </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto" }}>
                {loading ? (
                    <div style={{ padding: "20px", textAlign: "center", color: "#9CA3AF" }}>Loading...</div>
                ) : conversations.length === 0 ? (
                    <div style={{ padding: "20px", textAlign: "center", color: "#9CA3AF" }}>No connections found.</div>
                ) : (
                    conversations.map((conv) => {
                        const isActive = activeConversation?.userId === conv.userId;
                        return (
                            <div
                                key={conv.userId}
                                onClick={() => onSelectConversation(conv)}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    padding: "12px 16px",
                                    cursor: "pointer",
                                    backgroundColor: isActive ? "#FFF7ED" : "#fff",
                                    borderLeft: isActive ? "3px solid #F97316" : "3px solid transparent",
                                }}
                            >
                                <img src={conv.avatar} alt="" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <span style={{ fontSize: "14px", fontWeight: 600, color: "#1F2937", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {conv.name}
                                        </span>
                                        <span style={{ fontSize: "11px", color: "#9CA3AF" }}>{conv.time}</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <p style={{ margin: 0, fontSize: "13px", color: "#6B7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {conv.preview}
                                        </p>
                                        {conv.unread && <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#F97316" }} />}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}