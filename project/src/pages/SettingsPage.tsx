import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineBell,
  HiOutlineTrash,
  HiOutlineLogout,
  HiOutlineCog,
  HiOutlineUser,
} from "react-icons/hi";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { cx } from "../lib/utils";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, set } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(true);
  const [enterToSend, setEnterToSend] = useState(true);

  const resetData = () => {
    if (!confirm("Reset all demo data? This will clear conversations and messages.")) return;
    api.reset();
    toast("Demo data reset", "success");
    setTimeout(() => window.location.reload(), 500);
  };

  return (
    <div className="h-full overflow-y-auto bg-ink-50 dark:bg-ink-950">
      <div className="mx-auto max-w-2xl p-6 lg:p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
          Settings
        </h1>
        <p className="mb-6 text-sm text-ink-500 dark:text-ink-400">
          Customize your experience and manage your account.
        </p>

        {/* Appearance */}
        <Section title="Appearance" icon={<HiOutlineCog size={18} />}>
          <Row label="Theme" description="Switch between light and dark mode">
            <div className="flex gap-2">
              <button
                onClick={() => set("light")}
                className={cx("btn-outline !py-2", theme === "light" && "!border-brand-500 !text-brand-600")}
              >
                <HiOutlineSun size={16} /> Light
              </button>
              <button
                onClick={() => set("dark")}
                className={cx("btn-outline !py-2", theme === "dark" && "!border-brand-500 !text-brand-600")}
              >
                <HiOutlineMoon size={16} /> Dark
              </button>
            </div>
          </Row>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" icon={<HiOutlineBell size={18} />}>
          <Toggle label="Push notifications" description="Receive notifications for new messages" value={notifications} onChange={setNotifications} />
          <Toggle label="Sound effects" description="Play sounds for incoming messages" value={sounds} onChange={setSounds} />
          <Toggle label="Press Enter to send" description="Send messages with Enter, new line with Shift+Enter" value={enterToSend} onChange={setEnterToSend} />
        </Section>

        {/* Account */}
        <Section title="Account" icon={<HiOutlineUser size={18} />}>
          <Row label="Profile" description="Update your name, bio, and avatar">
            <button onClick={() => navigate("/app/profile")} className="btn-outline !py-2">
              Edit profile
            </button>
          </Row>
          <Row label="Reset demo data" description="Clear all conversations and restore seed data">
            <button onClick={resetData} className="btn-danger !py-2">
              <HiOutlineTrash size={16} /> Reset
            </button>
          </Row>
          <Row label="Sign out" description="Sign out of your account">
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="btn-ghost !py-2 text-error-500 hover:bg-error-50 dark:hover:bg-error-500/10"
            >
              <HiOutlineLogout size={16} /> Sign out
            </button>
          </Row>
        </Section>

        <p className="mt-8 text-center text-xs text-ink-400">
          Nexus Chat v1.0.0 · Portfolio build · 2026
        </p>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card mb-4 p-5">
      <div className="mb-3 flex items-center gap-2 text-brand-600 dark:text-brand-400">
        {icon}
        <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">{title}</h2>
      </div>
      <div className="space-y-1">{children}</div>
    </motion.div>
  );
}

function Row({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div>
        <div className="text-sm font-semibold text-ink-800 dark:text-ink-100">{label}</div>
        <div className="text-xs text-ink-500 dark:text-ink-400">{description}</div>
      </div>
      {children}
    </div>
  );
}

function Toggle({ label, description, value, onChange }: { label: string; description: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div>
        <div className="text-sm font-semibold text-ink-800 dark:text-ink-100">{label}</div>
        <div className="text-xs text-ink-500 dark:text-ink-400">{description}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cx(
          "relative h-6 w-11 rounded-full transition-colors",
          value ? "bg-brand-500" : "bg-ink-300 dark:bg-ink-700"
        )}
      >
        <span
          className={cx(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            value ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}
