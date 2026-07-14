import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineSearch, HiOutlinePlus } from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { Avatar, EmptyState, Skeleton } from "../ui";
import { bus } from "../../lib/eventBus";
import { SocketEvents } from "../../context/SocketContext";
import { cx, formatTime } from "../../lib/utils";
import type { Conversation, Message, User } from "../../types";
import CreateGroupModal from "./CreateGroupModal";

export default function ConversationList({ activeId }: { activeId: string | null }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const refresh = () => {
    if (!user) return;
    setConversations(api.conversations.list(user._id));
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const off1 = bus.on(SocketEvents.ConversationUpdated, refresh);
    const off2 = bus.on(SocketEvents.MessageReceived, refresh);
    return () => {
      off1();
      off2();
    };
  }, [user]);

  const usersById = (c: Conversation): User | undefined => {
    const otherId = c.memberIds.find((id) => id !== user?._id);
    return otherId ? api.users.me(otherId) : undefined;
  };

  const filtered = conversations.filter((c) => {
    if (!query) return true;
    const name =
      c.type === "group" ? c.name || "" : usersById(c)?.fullName || "";
    return name.toLowerCase().includes(query.toLowerCase());
  });

  const lastMsg = (c: Conversation): Message | undefined =>
    c.lastMessageId ? api.messages.list(c._id).find((x) => x._id === c.lastMessageId) : undefined;

  return (
    <div className="flex w-full max-w-sm flex-col border-r border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900">
      <div className="border-b border-ink-200 p-4 dark:border-ink-800">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="font-display text-xl font-bold text-ink-900 dark:text-white">
            Chats
          </h1>
          <button onClick={() => setShowCreate(true)} className="btn-primary !px-3 !py-2">
            <HiOutlinePlus size={18} />
          </button>
        </div>
        <div className="relative">
          <HiOutlineSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="input pl-10"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-3 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<HiOutlineSearch size={28} />}
            title="No chats found"
            description="Try a different search or start a new conversation."
          />
        ) : (
          filtered.map((c) => {
            const isGroup = c.type === "group";
            const other = usersById(c);
            const name = isGroup ? c.name : other?.fullName;
            const last = lastMsg(c);
            const isActive = c._id === activeId;
            return (
              <div
                key={c._id}
                onClick={() => navigate(`/app/chat/${c._id}`)}
                className={cx(
                  "flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors",
                  isActive
                    ? "bg-brand-50 dark:bg-brand-500/10"
                    : "hover:bg-ink-50 dark:hover:bg-ink-800/50"
                )}
              >
                <Avatar
                  src={isGroup ? c.avatarUrl : other?.avatarUrl}
                  name={name || ""}
                  size={48}
                  status={isGroup ? undefined : other?.status}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-ink-900 dark:text-ink-100">
                      {name}
                    </span>
                    {last && (
                      <span className="shrink-0 text-xs text-ink-400">
                        {formatTime(last.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-sm text-ink-500 dark:text-ink-400">
                    {last
                      ? last.deleted
                        ? "Message deleted"
                        : last.type === "image"
                        ? "📷 Photo"
                        : last.type === "file"
                        ? `📎 ${last.attachments[0]?.name || "File"}`
                        : last.text
                      : "No messages yet"}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      <CreateGroupModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
