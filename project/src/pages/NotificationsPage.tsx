import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineBell,
  HiOutlineUserAdd,
  HiOutlineUserGroup,
  HiOutlineAtSymbol,
  HiOutlineChat,
  HiOutlineCheck,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { Avatar, EmptyState } from "../components/ui";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../context/SocketContext";
import { cx, timeAgo } from "../lib/utils";
import type { AppNotification } from "../types";

const iconFor = (type: string) => {
  switch (type) {
    case "friend_request":
      return <HiOutlineUserAdd size={18} />;
    case "friend_accepted":
      return <HiOutlineCheck size={18} />;
    case "group_invite":
      return <HiOutlineUserGroup size={18} />;
    case "mention":
      return <HiOutlineAtSymbol size={18} />;
    default:
      return <HiOutlineChat size={18} />;
  }
};

const colorFor = (type: string) => {
  switch (type) {
    case "friend_request":
    case "friend_accepted":
      return "bg-success-500/15 text-success-600 dark:text-success-400";
    case "group_invite":
      return "bg-accent-500/15 text-accent-600 dark:text-accent-400";
    case "mention":
      return "bg-brand-500/15 text-brand-600 dark:text-brand-400";
    default:
      return "bg-ink-500/15 text-ink-500";
  }
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const refresh = () => {
    if (!user) return;
    setNotifications(api.notifications.list(user._id));
  };

  useEffect(() => {
    refresh();
    const off = bus.on(SocketEvents.NotificationReceived, refresh);
    return off;
  }, [user]);

  const markAll = () => {
    if (!user) return;
    api.notifications.markAll(user._id);
    refresh();
    toast("All marked as read", "success");
  };

  const onClick = (n: AppNotification) => {
    if (!user) return;
    if (n.type === "friend_request" && n.actorId) {
      const req = api.friends.requests(user._id).find((r) => r.fromId === n.actorId);
      if (req) {
        api.friends.accept(req._id);
        toast("Friend request accepted", "success");
        refresh();
      }
    } else if (n.conversationId) {
      navigate(`/app/chat/${n.conversationId}`);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-ink-50 dark:bg-ink-950">
      <div className="mx-auto max-w-2xl p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Stay on top of mentions, requests, and messages.
            </p>
          </div>
          <button onClick={markAll} className="btn-outline">
            <HiOutlineCheck size={16} /> Mark all read
          </button>
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon={<HiOutlineBell size={32} />}
            title="You're all caught up"
            description="Notifications about friend requests, mentions, and messages will show here."
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((n, i) => {
              const actor = n.actorId ? api.users.me(n.actorId) : null;
              return (
                <motion.button
                  key={n._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => onClick(n)}
                  className={cx(
                    "glass-card flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5",
                    !n.read && "ring-1 ring-brand-500/30"
                  )}
                >
                  <div className={cx("flex h-11 w-11 items-center justify-center rounded-xl", colorFor(n.type))}>
                    {iconFor(n.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink-900 dark:text-ink-100">{n.title}</span>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                    </div>
                    <p className="truncate text-sm text-ink-500 dark:text-ink-400">{n.body}</p>
                    <span className="text-xs text-ink-400">{timeAgo(n.createdAt)}</span>
                  </div>
                  {actor && <Avatar src={actor.avatarUrl} name={actor.fullName} size={36} />}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
