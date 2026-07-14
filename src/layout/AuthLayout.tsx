import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineSparkles, HiOutlineMoon } from "react-icons/hi";
import { useTheme } from "../context/ThemeContext";
import type { ReactNode } from "react";

export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { theme, toggle } = useTheme();
  return (
    <div className="flex min-h-screen bg-ink-50 dark:bg-ink-950">
      {/* Left panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-ink-950 lg:block">
        <div className="pointer-events-none absolute -top-20 -left-20 h-80 w-80 rounded-full bg-accent-500/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-brand-400/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <HiOutlineSparkles size={22} />
            </div>
            <span className="font-display text-2xl font-extrabold">Nexus</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-tight text-balance">
              The messaging platform your team will actually love.
            </h2>
            <p className="mt-4 max-w-md text-white/80">
              Real-time chat, groups, media sharing, and enterprise-grade
              security — all in one beautifully designed workspace.
            </p>
            <div className="mt-8 flex gap-6">
              <div>
                <div className="font-display text-3xl font-bold">12+</div>
                <div className="text-sm text-white/70">Features</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold">7</div>
                <div className="text-sm text-white/70">Collections</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold">100%</div>
                <div className="text-sm text-white/70">Type-safe</div>
              </div>
            </div>
          </div>
          <p className="text-sm text-white/60">
            © 2026 Nexus Chat. Portfolio build.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between px-6 py-5 lg:px-12">
          <Link
            to="/"
            className="flex items-center gap-2 lg:hidden"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <HiOutlineSparkles size={18} />
            </div>
            <span className="font-display text-lg font-bold text-ink-900 dark:text-white">
              Nexus
            </span>
          </Link>
          <button onClick={toggle} className="btn-ghost !p-2.5 ml-auto">
            <HiOutlineMoon size={18} />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-12 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-2 text-ink-500 dark:text-ink-400">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
