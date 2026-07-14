import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineSearch,
  HiOutlineUserAdd,
  HiOutlineCheck,
  HiOutlineX,
  HiOutlineChat,
  HiOutlineUserRemove,
  HiOutlineBan,
  HiOutlineUsers,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { Avatar, Badge, EmptyState, Skeleton } from "../components/ui";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../context/SocketContext";
import { cx, timeAgo } from "../lib/utils";
import type { FriendRequest, User } from "../types";

type Tab = "friends" | "requests" | "find" | "blocked";

export default function FriendsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("friends");
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState<User[]>([]);
  const [incoming, setIncoming] = useState<(FriendRequest & { from: User })[]>([]);
  const [outgoing, setOutgoing] = useState<(FriendRequest & { to: User })[]>([]);
  const [results, setResults] = useState<User[]>([]);
  const [blocked, setBlocked] = useState<User[]>([]);

  const refresh = () => {
    if (!user) return;
    setFriends(api.friends.list(user._id).map((id) => api.users.me(id)).filter(Boolean) as User[]);
    setIncoming(
      api.friends.requests(user._id).map((r) => ({ ...r, from: api.users.me(r.fromId)! })).filter((r) => r.from)
    );
    setOutgoing(
      api.friends.outgoing(user._id).map((r) => ({ ...r, to: api.users.me(r.toId)! })).filter((r) => r.to)
    );
    setBlocked(api.friends.blocked(user._id).map((id) => api.users.me(id)).filter(Boolean) as User[]);
  };

  useEffect(() => {
    refresh();
    const off = bus.on(SocketEvents.NotificationReceived, refresh);
    const off2 = bus.on(SocketEvents.ConversationUpdated, refresh);
    return () => {
      off();
      off2();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setResults(api.users.search(query, user._id));
  }, [query, user]);

  const startChat = (otherId: string) => {
    if (!user) return;
    const c = api.conversations.dm(user._id, otherId);
    navigate(`/app/chat/${c._id}`);
  };

  const accept = (id: string) => {
    api.friends.accept(id);
    toast("Friend request accepted", "success");
    refresh();
  };
  const reject = (id: string) => {
    api.friends.reject(id);
    toast("Request rejected", "info");
    refresh();
  };
  const send = (toId: string) => {
    if (!user) return;
    try {
      api.friends.send(user._id, toId);
      toast("Friend request sent", "success");
      refresh();
    } catch (e: any) {
      toast(e.message, "error");
    }
  };
  const remove = (otherId: string) => {
    if (!user) return;
    api.friends.remove(user._id, otherId);
    toast("Friend removed", "info");
    refresh();
  };
  const block = (otherId: string) => {
    if (!user) return;
    api.friends.block(user._id, otherId);
    toast("User blocked", "info");
    refresh();
  };
  const unblock = (otherId: string) => {
    if (!user) return;
    api.friends.unblock(user._id, otherId);
    toast("User unblocked", "success");
    refresh();
  };

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "friends", label: "Friends", count: friends.length },
    { id: "requests", label: "Requests", count: incoming.length },
    { id: "find", label: "Find" },
    { id: "blocked", label: "Blocked", count: blocked.length },
  ];

  return (
    <div className="h-full overflow-y-auto bg-ink-50 dark:bg-ink-950">
      <div className="mx-auto max-w-3xl p-6 lg:p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
          Friends
        </h1>
        <p className="mb-6 text-sm text-ink-500 dark:text-ink-400">
          Manage your contacts, requests, and blocked users.
        </p>

        <div className="mb-6 flex gap-1 rounded-xl bg-ink-100 p-1 dark:bg-ink-900">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition",
                tab === t.id
                  ? "bg-white text-ink-900 shadow-sm dark:bg-ink-800 dark:text-white"
                  : "text-ink-500 hover:text-ink-700 dark:text-ink-400"
              )}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="rounded-full bg-brand-500 px-1.5 text-[10px] text-white">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {tab === "find" && (
          <div className="relative mb-4">
            <HiOutlineSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Search users by name or username" autoFocus />
          </div>
        )}

        {tab === "friends" && (
          <div className="space-y-2">
            {friends.length === 0 ? (
              <EmptyState icon={<HiOutlineUsers size={32} />} title="No friends yet" description="Find people and send them a request." />
            ) : (
              friends.map((f, i) => (
                <motion.div key={f._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card flex items-center gap-3 p-4">
                  <Avatar src={f.avatarUrl} name={f.fullName} size={44} status={f.status} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink-900 dark:text-ink-100">{f.fullName}</div>
                    <div className="truncate text-xs text-ink-500">@{f.username}</div>
                  </div>
                  <button onClick={() => startChat(f._id)} className="btn-outline !py-2"><HiOutlineChat size={16} /></button>
                  <button onClick={() => remove(f._id)} className="btn-ghost !p-2 text-ink-400 hover:text-error-500"><HiOutlineUserRemove size={18} /></button>
                </motion.div>
              ))
            )}
          </div>
        )}

        {tab === "requests" && (
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">Incoming ({incoming.length})</h3>
              {incoming.length === 0 ? (
                <p className="text-sm text-ink-400">No pending requests.</p>
              ) : (
                <div className="space-y-2">
                  {incoming.map((r) => (
                    <div key={r._id} className="glass-card flex items-center gap-3 p-4">
                      <Avatar src={r.from.avatarUrl} name={r.from.fullName} size={44} status={r.from.status} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-ink-900 dark:text-ink-100">{r.from.fullName}</div>
                        <div className="text-xs text-ink-500">{timeAgo(r.createdAt)}</div>
                      </div>
                      <button onClick={() => accept(r._id)} className="btn-primary !py-2"><HiOutlineCheck size={16} /></button>
                      <button onClick={() => reject(r._id)} className="btn-ghost !p-2 text-ink-400 hover:text-error-500"><HiOutlineX size={18} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">Outgoing ({outgoing.length})</h3>
              {outgoing.length === 0 ? (
                <p className="text-sm text-ink-400">No outgoing requests.</p>
              ) : (
                <div className="space-y-2">
                  {outgoing.map((r) => (
                    <div key={r._id} className="glass-card flex items-center gap-3 p-4">
                      <Avatar src={r.to.avatarUrl} name={r.to.fullName} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-ink-900 dark:text-ink-100">{r.to.fullName}</div>
                        <Badge color="warning">Pending</Badge>
                      </div>
                      <button onClick={() => reject(r._id)} className="btn-ghost !p-2 text-ink-400 hover:text-error-500"><HiOutlineX size={18} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "find" && (
          <div className="space-y-2">
            {results.length === 0 ? (
              <EmptyState icon={<HiOutlineSearch size={32} />} title="No users found" description="Try a different name or username." />
            ) : (
              results.map((u) => {
                const isFriend = friends.some((f) => f._id === u._id);
                const pending = outgoing.some((r) => r.toId === u._id);
                return (
                  <div key={u._id} className="glass-card flex items-center gap-3 p-4">
                    <Avatar src={u.avatarUrl} name={u.fullName} size={44} status={u.status} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-ink-900 dark:text-ink-100">{u.fullName}</div>
                      <div className="truncate text-xs text-ink-500">@{u.username}</div>
                    </div>
                    {isFriend ? (
                      <Badge color="success">Friend</Badge>
                    ) : pending ? (
                      <Badge color="warning">Pending</Badge>
                    ) : (
                      <button onClick={() => send(u._id)} className="btn-primary !py-2"><HiOutlineUserAdd size={16} /> Add</button>
                    )}
                    <button onClick={() => block(u._id)} className="btn-ghost !p-2 text-ink-400 hover:text-error-500"><HiOutlineBan size={16} /></button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "blocked" && (
          <div className="space-y-2">
            {blocked.length === 0 ? (
              <EmptyState icon={<HiOutlineBan size={32} />} title="No blocked users" description="Blocked users will appear here." />
            ) : (
              blocked.map((u) => (
                <div key={u._id} className="glass-card flex items-center gap-3 p-4">
                  <Avatar src={u.avatarUrl} name={u.fullName} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink-900 dark:text-ink-100">{u.fullName}</div>
                    <div className="text-xs text-ink-500">@{u.username}</div>
                  </div>
                  <button onClick={() => unblock(u._id)} className="btn-outline !py-2">Unblock</button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
