//@ts-nocheck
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
        <div className="flex h-full w-20 shrink-0 flex-col border-r border-gray-200 sm:w-64 lg:w-80">
            <div className="m-2 flex shrink-0 items-center justify-center gap-2 rounded-md border border-gray-200 p-2 sm:m-3 sm:justify-start">
                <SearchIcon />
                <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="hidden w-full bg-transparent text-sm outline-none sm:block"
                />
            </div>

            <div className="flex-1 overflow-y-auto">
                {loading || !conversations.length ? (
                    <div className="p-5 text-center text-gray-400">
                        {loading ? "Loading..." : "No conversations found."}
                    </div>
                ) : (
                    conversations.map((conv) => (
                        <button
                            type="button"
                            key={conv.userId}
                            onClick={() => onSelectConversation(conv)}
                            className={`flex w-full items-center justify-center gap-3 border-l-[3px] p-2 text-left cursor-pointer sm:justify-start sm:p-3 ${
                                activeConversation?.userId === conv.userId ? "bg-orange-50 border-orange-500" : "border-transparent"
                            }`}
                        >
                            <div className="relative h-10 w-10 shrink-0">
                                <img src={conv.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                                <span title={conv.online ? "Online" : "Offline"}
                                      className={`absolute h-2.5 w-2.5 rounded-full bottom-0 right-0.5 ${conv.online ? "bg-emerald-500" : "bg-gray-400"}`}>
                                </span>
                            </div>
                            <div className="hidden min-w-0 flex-1 sm:block">
                                <div className="flex justify-between">
                                    <span className="text-sm font-semibold text-gray-800 truncate">{conv.name}</span>
                                    <span className="text-[11px] text-gray-400 shrink-0">{conv.time}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-[13px] text-gray-500 truncate">{conv.preview}</p>
                                    {conv.unread && <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />}
                                </div>
                            </div>
                        </button>
                    ))
                )}
            </div>
        </div>
    );
}
