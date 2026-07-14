import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ink-50 dark:bg-ink-950">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-ink-900 dark:bg-ink-900">
        <div className="absolute inset-0 gradient-brand opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 to-ink-950/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center font-bold text-xl">
              I
            </div>
            <span className="text-2xl font-bold">Inkwell</span>
          </Link>
          <div>
            <h2 className="text-4xl font-bold mb-4 leading-tight">
              Where ideas<br />find their voice.
            </h2>
            <p className="text-white/80 text-lg max-w-md">
              Join a community of writers, thinkers, and creators. Share your stories with the world.
            </p>
          </div>
          <div className="flex items-center gap-6 text-white/60 text-sm">
            <span>Trusted by 50,000+ writers</span>
          </div>
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="h-10 w-10 rounded-lg gradient-brand flex items-center justify-center text-white font-bold text-xl">
              I
            </div>
            <span className="text-2xl font-bold text-ink-900 dark:text-white">Inkwell</span>
          </Link>
          <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-2">{title}</h1>
          <p className="text-ink-500 dark:text-ink-400 mb-8">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">{footer}</p>
        </motion.div>
      </div>
    </div>
  );
}
