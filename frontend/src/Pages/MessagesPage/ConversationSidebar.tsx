import { MessageSquare, Search } from 'lucide-react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import type { Conversation } from '../../utils/chatUtils';

interface ConversationSidebarProps {
    conversations: Conversation[];
    activeConversation: Conversation | null;
    onSelectConversation: (conversation: Conversation, trigger: HTMLButtonElement) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    loading: boolean;
    failed: boolean;
    retry: () => void;
    headingRef: RefObject<HTMLHeadingElement | null>;
}

export default function ConversationSidebar({
    conversations,
    activeConversation,
    onSelectConversation,
    searchQuery,
    setSearchQuery,
    loading,
    failed,
    retry,
    headingRef,
}: ConversationSidebarProps) {
    return (
        <div className="flex size-full flex-col bg-[var(--hp-surface)] md:w-64 xl:w-[19rem]">
            <div className="shrink-0 border-b border-[var(--hp-line)] px-4 pt-5 pb-4">
                <h1 ref={headingRef} tabIndex={-1} className="mb-4 flex items-center gap-2.5 text-3xl font-bold tracking-[-0.045em]">
                    <MessageSquare size={18} className="text-[var(--hp-accent-ink)]" aria-hidden="true" />
                    Messages
                </h1>
                <label className="hp-input flex items-center gap-2 bg-[var(--hp-canvas)]! focus-within:border-[var(--hp-action)]">
                    <Search size={16} className="shrink-0 text-[var(--hp-muted)]" aria-hidden="true" />
                    <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search conversations" className="min-w-0 flex-1 bg-transparent text-sm outline-none!" aria-label="Search conversations" />
                </label>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
                {loading ? (
                    <div className="space-y-3 p-4" role="status" aria-label="Loading conversations">
                        <span className="hp-skeleton block h-12" />
                        <span className="hp-skeleton block h-12" />
                        <span className="hp-skeleton block h-12" />
                    </div>
                ) : failed ? (
                    <div className="p-4">
                        <p role="alert" className="text-sm text-[var(--hp-danger)]">Couldn’t load conversations.</p>
                        <button type="button" className="hp-secondary mt-3" onClick={retry}>Try again</button>
                    </div>
                ) : !conversations.length ? (
                    <div className="p-4 text-sm text-[var(--hp-muted)]">
                        <p>{searchQuery ? 'No matching conversations.' : 'No conversations yet.'}</p>
                        {searchQuery ? <button type="button" className="hp-secondary mt-3" onClick={() => setSearchQuery('')}>Clear search</button> :
                            <Link className="hp-secondary mt-3" to="/@me/mynetwork/followers">Find people</Link>}
                    </div>
                ) : (
                    <ul className="space-y-1 px-2 py-2">
                        {conversations.map((conversation) => (
                            <li key={conversation.userId}>
                                <button type="button" onClick={(event) => onSelectConversation(conversation, event.currentTarget)}
                                    aria-pressed={activeConversation?.userId === conversation.userId}
                                    className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors ${
                                        activeConversation?.userId === conversation.userId
                                            ? 'border-[var(--hp-line)] bg-[var(--hp-accent-wash)]'
                                            : 'border-transparent hover:bg-[var(--hp-canvas)]'
                                    }`}>
                                    <div className="relative size-10 shrink-0">
                                        <img src={conversation.avatar} alt="" className="size-full rounded-md object-cover" />
                                        <span aria-label={conversation.online ? 'Online' : 'Offline'} role="img"
                                            className={`absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white ${conversation.online ? 'bg-emerald-600' : 'bg-gray-400'}`} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <span className={`truncate text-sm text-[var(--hp-ink)] ${conversation.unread ? "font-bold" : "font-semibold"}`}>{conversation.name}</span>
                                            <span className="shrink-0 text-xs text-[var(--hp-muted)]">{conversation.time}</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate text-xs text-[var(--hp-muted)]">{conversation.preview}</p>
                                            {conversation.unread && <span role="img" aria-label="Unread" className="size-2 shrink-0 rounded-full bg-global" />}
                                        </div>
                                    </div>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
