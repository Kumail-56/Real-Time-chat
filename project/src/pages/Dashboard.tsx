import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineChat,
  HiOutlineSearch,
  HiOutlinePlus,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineBell,
  HiOutlineSparkles,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { Avatar, Badge, EmptyState, Skeleton } from "../components/ui";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../context/SocketContext";
import { cx, formatTime, timeAgo } from "../lib/utils";
import type { Conversation, Message, User } from "../types";
import CreateGroupModal from "../components/chat/CreateGroupModal";

export default function Dashboard() {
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

  const usersById = useMemo(() => {
    const map = new Map<string, User>();
    conversations.forEach((c) =>
      c.memberIds.forEach((id) => {
        if (!map.has(id)) {
          const u = api.users.me(id);
          if (u) map.set(id, u);
        }
      })
    );
    if (user) map.set(user._id, user);
    return map;
  }, [conversations, user]);

  const lastMessages = useMemo(() => {
    const map = new Map<string, Message>();
    conversations.forEach((c) => {
      if (c.lastMessageId) {
        const m = api.messages.list(c._id).find((x) => x._id === c.lastMessageId);
        if (m) map.set(c._id, m);
      }
    });
    return map;
  }, [conversations]);

  const filtered = conversations.filter((c) => {
    if (!query) return true;
    const name =
      c.type === "group"
        ? c.name || ""
        : usersById.get(c.memberIds.find((id) => id !== user?._id) || "")?.fullName || "";
    return name.toLowerCase().includes(query.toLowerCase());
  });

  const dmName = (c: Conversation) =>
    usersById.get(c.memberIds.find((id) => id !== user?._id) || "")?.fullName || "Unknown";

  const dmAvatar = (c: Conversation) =>
    usersById.get(c.memberIds.find((id) => id !== user?._id) || "")?.avatarUrl || "";

  const dmStatus = (c: Conversation) =>
    usersById.get(c.memberIds.find((id) => id !== user?._id) || "")?.status;

  const stats = [
    {
      label: "Conversations",
      value: conversations.length,
      icon: <HiOutlineChat size={20} />,
      to: "/app/chat",
      color: "from-brand-500 to-brand-700",
    },
    {
      label: "Groups",
      value: conversations.filter((c) => c.type === "group").length,
      icon: <HiOutlineUserGroup size={20} />,
      to: "/app/groups",
      color: "from-accent-500 to-accent-700",
    },
    {
      label: "Friends",
      value: user ? api.friends.list(user._id).length : 0,
      icon: <HiOutlineUsers size={20} />,
      to: "/app/friends",
      color: "from-success-500 to-success-700",
    },
    {
      label: "Notifications",
      value: user ? api.notifications.unread(user._id) : 0,
      icon: <HiOutlineBell size={20} />,
      to: "/app/notifications",
      color: "from-warning-500 to-warning-600",
    },
  ];

  return (
    <div className="flex h-full">
      {/* Conversation list */}
      <div className="flex w-full max-w-sm flex-col border-r border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900">
        <div className="border-b border-ink-200 p-4 dark:border-ink-800">
          <div className="mb-3 flex items-center justify-between">
            <h1 className="font-display text-xl font-bold text-ink-900 dark:text-white">
              Messages
            </h1>
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary !px-3 !py-2"
              aria-label="New group"
            >
              <HiOutlinePlus size={18} />
            </button>
          </div>
          <div className="relative">
            <HiOutlineSearch
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations"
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
              icon={<HiOutlineChat size={32} />}
              title="No conversations yet"
              description="Start a chat from the Friends page or create a group."
            />
          ) : (
            filtered.map((c, i) => {
              const last = lastMessages.get(c._id);
              const isGroup = c.type === "group";
              const name = isGroup ? c.name : dmName(c);
              const isActive = location.pathname.includes(c._id);
              return (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => navigate(`/app/chat/${c._id}`)}
                  className={cx(
                    "flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors",
                    isActive
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : "hover:bg-ink-50 dark:hover:bg-ink-800/50"
                  )}
                >
                  <Avatar
                    src={isGroup ? c.avatarUrl : dmAvatar(c)}
                    name={name || ""}
                    size={48}
                    status={isGroup ? undefined : dmStatus(c)}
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
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm text-ink-500 dark:text-ink-400">
                        {last
                          ? last.deleted
                            ? "🗑 Message deleted"
                            : last.type === "image"
                            ? "📷 Photo"
                            : last.type === "file"
                            ? `📎 ${last.attachments[0]?.name || "File"}`
                            : last.text
                          : "No messages yet"}
                      </p>
                      {isGroup && <Badge color="neutral">{c.memberIds.length}</Badge>}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Welcome panel */}
      <div className="flex flex-1 flex-col bg-ink-50 dark:bg-ink-950 bg-grid-light dark:bg-grid-dark [background-size:24px_24px]">
        <div className="flex-1 overflow-y-auto p-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-4xl"
          >
            <div className="glass-card mb-8 flex items-center gap-5 p-6">
              <Avatar
                src={user?.avatarUrl}
                name={user?.fullName || ""}
                size={64}
                status={user?.status}
                ring
              />
              <div>
                <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
                  Welcome back, {user?.fullName.split(" ")[0]}!
                </h1>
                <p className="mt-1 text-ink-500 dark:text-ink-400">
                  Here's what's happening in your workspace.
                </p>
              </div>
              <div className="ml-auto hidden sm:block">
                <Badge color="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success-500" /> All systems operational
                </Badge>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                >
                  <Link
                    to={s.to}
                    className="glass-card group flex items-center gap-4 p-5 transition-transform hover:-translate-y-1"
                  >
                    <div
                      className={cx(
                        "flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                        s.color
                      )}
                    >
                      {s.icon}
                    </div>
                    <div>
                      <div className="font-display text-2xl font-bold text-ink-900 dark:text-white">
                        {s.value}
                      </div>
                      <div className="text-xs font-medium text-ink-500 dark:text-ink-400">
                        {s.label}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              <div className="glass-card lg:col-span-2 p-6">
                <h2 className="mb-4 font-display text-lg font-bold text-ink-900 dark:text-white">
                  Recent conversations
                </h2>
                <div className="space-y-2">
                  {conversations.slice(0, 5).map((c) => {
                    const isGroup = c.type === "group";
                    const name = isGroup ? c.name : dmName(c);
                    const last = lastMessages.get(c._id);
                    return (
                      <Link
                        key={c._id}
                        to={`/app/chat/${c._id}`}
                        className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-ink-100/60 dark:hover:bg-ink-800/60"
                      >
                        <Avatar
                          src={isGroup ? c.avatarUrl : dmAvatar(c)}
                          name={name || ""}
                          size={40}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-ink-800 dark:text-ink-100">
                            {name}
                          </div>
                          <div className="truncate text-xs text-ink-500 dark:text-ink-400">
                            {last
                              ? last.deleted
                                ? "Message deleted"
                                : last.text || `📎 ${last.attachments[0]?.name || "File"}`
                              : "No messages yet"}
                          </div>
                        </div>
                        {last && (
                          <span className="text-xs text-ink-400">
                            {timeAgo(last.createdAt)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="glass-card p-6">
                <h2 className="mb-4 font-display text-lg font-bold text-ink-900 dark:text-white">
                  Quick actions
                </h2>
                <div className="space-y-2">
                  <Link to="/app/friends" className="btn-outline w-full justify-start">
                    <HiOutlineUsers /> Find friends
                  </Link>
                  <button
                    onClick={() => setShowCreate(true)}
                    className="btn-outline w-full justify-start"
                  >
                    <HiOutlineUserGroup /> Create group
                  </button>
                  <Link to="/app/notifications" className="btn-outline w-full justify-start">
                    <HiOutlineBell /> View notifications
                  </Link>
                  <Link to="/app/profile" className="btn-outline w-full justify-start">
                    <HiOutlineSparkles /> Edit profile
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <CreateGroupModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
