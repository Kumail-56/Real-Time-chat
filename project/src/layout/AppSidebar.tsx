import { NavLink, useNavigate } from "react-router-dom";
import {
  HiOutlineHome,
  HiOutlineChat,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineBell,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineSparkles,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Avatar } from "../components/ui";
import { api } from "../lib/api";
import { useEffect, useState } from "react";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../context/SocketContext";
import { cx } from "../lib/utils";

const nav = [
  { to: "/app", icon: HiOutlineHome, label: "Dashboard", end: true },
  { to: "/app/chat", icon: HiOutlineChat, label: "Chat" },
  { to: "/app/groups", icon: HiOutlineUserGroup, label: "Groups" },
  { to: "/app/friends", icon: HiOutlineUsers, label: "Friends" },
  { to: "/app/notifications", icon: HiOutlineBell, label: "Notifications" },
];

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const refresh = () => setUnread(api.notifications.unread(user._id));
    refresh();
    const off = bus.on(SocketEvents.NotificationReceived, refresh);
    const offConv = bus.on(SocketEvents.ConversationUpdated, refresh);
    return () => {
      off();
      offConv();
    };
  }, [user]);

  if (!user) return null;

  return (
    <aside className="flex h-full w-[76px] shrink-0 flex-col items-center gap-2 border-r border-ink-200 bg-white py-4 dark:border-ink-800 dark:bg-ink-900">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
        <HiOutlineSparkles size={22} />
      </div>

      <nav className="flex flex-1 flex-col items-center gap-2">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cx(
                "group relative flex h-12 w-12 items-center justify-center rounded-2xl transition-all",
                isActive
                  ? "bg-brand-500 text-white shadow-glow"
                  : "text-ink-500 hover:bg-ink-100 hover:text-ink-800 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-100"
              )
            }
          >
            <item.icon size={22} />
            {item.to === "/app/notifications" && unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-bold text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
            <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-ink-700">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={toggle}
        className="flex h-11 w-11 items-center justify-center rounded-2xl text-ink-500 transition hover:bg-ink-100 hover:text-ink-800 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-100"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <HiOutlineSun size={20} /> : <HiOutlineMoon size={20} />}
      </button>

      <NavLink
        to="/app/settings"
        className={({ isActive }) =>
          cx(
            "flex h-11 w-11 items-center justify-center rounded-2xl transition",
            isActive
              ? "bg-brand-500 text-white"
              : "text-ink-500 hover:bg-ink-100 hover:text-ink-800 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-ink-100"
          )
        }
      >
        <HiOutlineCog size={20} />
      </NavLink>

      <div className="relative">
        <NavLink
          to="/app/profile"
          className={({ isActive }) =>
            cx(
              "block rounded-full transition",
              isActive && "ring-2 ring-brand-500 ring-offset-2 ring-offset-white dark:ring-offset-ink-900"
            )
          }
        >
          <Avatar src={user.avatarUrl} name={user.fullName} size={44} status={user.status} />
        </NavLink>
      </div>

      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="flex h-11 w-11 items-center justify-center rounded-2xl text-ink-500 transition hover:bg-error-50 hover:text-error-600 dark:text-ink-400 dark:hover:bg-error-500/10 dark:hover:text-error-400"
        aria-label="Sign out"
      >
        <HiOutlineLogout size={20} />
      </button>
    </aside>
  );
}
