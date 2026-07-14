import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineUserGroup, HiOutlinePlus, HiOutlineSearch } from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { Avatar, EmptyState, Skeleton } from "../components/ui";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../context/SocketContext";
import { timeAgo } from "../lib/utils";
import CreateGroupModal from "../components/chat/CreateGroupModal";
import type { Conversation } from "../types";

export default function GroupsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [query, setQuery] = useState("");

  const refresh = () => {
    if (!user) return;
    setGroups(api.conversations.list(user._id).filter((c) => c.type === "group"));
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const off = bus.on(SocketEvents.ConversationUpdated, refresh);
    return off;
  }, [user]);

  const filtered = groups.filter((g) =>
    g.name?.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="h-full overflow-y-auto bg-ink-50 dark:bg-ink-950">
      <div className="mx-auto max-w-4xl p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Groups
            </h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Your group conversations and communities.
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <HiOutlinePlus size={18} /> New group
          </button>
        </div>

        <div className="relative mb-6">
          <HiOutlineSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Search groups" />
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<HiOutlineUserGroup size={32} />}
            title="No groups yet"
            description="Create a group to start chatting with multiple people."
            action={
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <HiOutlinePlus /> Create group
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((g, i) => (
              <motion.div
                key={g._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/app/chat/${g._id}`)}
                className="glass-card group flex cursor-pointer items-center gap-4 p-5 transition-transform hover:-translate-y-1"
              >
                <Avatar src={g.avatarUrl} name={g.name || ""} size={56} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-base font-bold text-ink-900 dark:text-white">
                    {g.name}
                  </h3>
                  <p className="truncate text-sm text-ink-500 dark:text-ink-400">
                    {g.description || "No description"}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-ink-400">
                    <span className="flex items-center gap-1">
                      <HiOutlineUserGroup size={13} /> {g.memberIds.length} members
                    </span>
                    <span>·</span>
                    <span>Active {timeAgo(g.updatedAt)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <CreateGroupModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
