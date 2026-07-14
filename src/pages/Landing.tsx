import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineChat,
  HiOutlineUsers,
  HiOutlineBell,
  HiOutlineLockClosed,
  HiOutlineCloudUpload,
  HiArrowRight,
  HiOutlineMoon,
  HiOutlineSparkles,
} from "react-icons/hi";
import { useTheme } from "../context/ThemeContext";

const features = [
  {
    icon: <HiOutlineChat size={22} />,
    title: "Real-time messaging",
    desc: "Instant delivery, typing indicators, read receipts, and live updates powered by Socket.io.",
  },
  {
    icon: <HiOutlineUsers size={22} />,
    title: "Group & DM chat",
    desc: "Create groups, manage members, assign admins, and keep every conversation organized.",
  },
  {
    icon: <HiOutlineCloudUpload size={22} />,
    title: "Media sharing",
    desc: "Send images, PDFs, and documents. Preview inline and download with a single click.",
  },
  {
    icon: <HiOutlineBell size={22} />,
    title: "Smart notifications",
    desc: "Friend requests, mentions, and message alerts — all in one unified inbox.",
  },
  {
    icon: <HiOutlineLockClosed size={22} />,
    title: "Secure auth",
    desc: "JWT access & refresh tokens, bcrypt password hashing, and protected routes.",
  },
  {
    icon: <HiOutlineMoon size={22} />,
    title: "Dark & light mode",
    desc: "A polished interface that adapts to your environment with smooth transitions.",
  },
];

const stats = [
  { value: "99.9%", label: "Uptime SLA" },
  { value: "<50ms", label: "Message latency" },
  { value: "E2EE", label: "Ready infra" },
  { value: "12+", label: "Enterprise features" },
];

export default function Landing() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950 bg-grid-light dark:bg-grid-dark [background-size:24px_24px]">
      {/* Nav */}
      <header className="sticky top-0 z-40">
        <div className="glass border-b border-white/40 dark:border-white/10">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
                <HiOutlineSparkles size={20} />
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-ink-900 dark:text-white">
                Nexus
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggle}
                className="btn-ghost !p-2.5"
                aria-label="Toggle theme"
              >
                <HiOutlineMoon size={18} />
              </button>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[120px] dark:bg-brand-500/15" />
        <div className="pointer-events-none absolute top-20 right-10 h-[300px] w-[300px] rounded-full bg-accent-500/20 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="glass chip mb-6 text-brand-600 dark:text-brand-300">
              <HiOutlineSparkles size={14} /> Enterprise-grade real-time chat
            </span>
            <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-6xl md:text-7xl text-balance">
              Where teams{" "}
              <span className="bg-gradient-to-r from-brand-500 to-accent-500 bg-clip-text text-transparent">
                connect instantly
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-600 dark:text-ink-300 text-balance">
              A modern messaging platform built for speed, security, and scale.
              Discord-style spaces, WhatsApp-style chat, and Telegram-style
              navigation — in one premium interface.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/register" className="btn-primary px-6 py-3 text-base">
                Start chatting free <HiArrowRight />
              </Link>
              <Link to="/login" className="btn-outline px-6 py-3 text-base">
                Live demo account
              </Link>
            </div>
            <p className="mt-4 text-xs text-ink-400 dark:text-ink-500">
              Demo login: you@nexus.app · password123
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4"
          >
            {stats.map((s) => (
              <div key={s.label} className="glass-card p-5">
                <div className="font-display text-2xl font-bold text-brand-600 dark:text-brand-400">
                  {s.value}
                </div>
                <div className="mt-1 text-xs font-medium text-ink-500 dark:text-ink-400">
                  {s.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold text-ink-900 dark:text-white sm:text-4xl">
            Everything your team needs
          </h2>
          <p className="mt-3 text-ink-600 dark:text-ink-400">
            A complete messaging toolkit, engineered to enterprise standards.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="glass-card group p-6 transition-transform hover:-translate-y-1"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-accent-500/15 text-brand-600 dark:text-brand-300">
                {f.icon}
              </div>
              <h3 className="font-display text-lg font-bold text-ink-800 dark:text-ink-100">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="glass-card relative overflow-hidden p-10 text-center">
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-brand-500/20 blur-3xl" />
          <h2 className="relative font-display text-3xl font-bold text-ink-900 dark:text-white">
            Ready to transform your conversations?
          </h2>
          <p className="relative mt-3 text-ink-600 dark:text-ink-300">
            Join the demo workspace in seconds. No credit card required.
          </p>
          <Link
            to="/register"
            className="relative mt-6 inline-flex btn-primary px-6 py-3 text-base"
          >
            Create your account <HiArrowRight />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-200 dark:border-ink-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
            <HiOutlineSparkles size={16} className="text-brand-500" />
            Nexus Chat · Built with React, Express, Socket.io & MongoDB
          </div>
          <div className="flex gap-6 text-sm text-ink-500 dark:text-ink-400">
            <span>Portfolio project</span>
            <span>·</span>
            <span>2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
