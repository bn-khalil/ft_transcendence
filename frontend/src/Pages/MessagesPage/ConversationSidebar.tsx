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
        <div className="w-80 shrink-0 border-r border-gray-200 flex flex-col h-full">
            <div className="flex items-center gap-2 m-3 p-2 border border-gray-200 rounded-md shrink-0">
                <SearchIcon />
                <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="w-full text-sm outline-none bg-transparent"
                />
            </div>

            <div className="flex-1 overflow-y-auto">
                {loading || !conversations.length ? (
                    <div className="p-5 text-center text-gray-400">
                        {loading ? "Loading..." : "No connections found."}
                    </div>
                ) : (
                    conversations.map((conv) => (
                        <div
                            key={conv.userId}
                            onClick={() => onSelectConversation(conv)}
                            className={`flex items-center gap-3 p-3 cursor-pointer border-l-[3px] ${
                                activeConversation?.userId === conv.userId ? "bg-orange-50 border-orange-500" : "border-transparent"
                            }`}
                        >
                            <img src={conv.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between">
                                    <span className="text-sm font-semibold text-gray-800 truncate">{conv.name}</span>
                                    <span className="text-[11px] text-gray-400 shrink-0">{conv.time}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-[13px] text-gray-500 truncate">{conv.preview}</p>
                                    {conv.unread && <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}