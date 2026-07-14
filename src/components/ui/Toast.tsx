import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, XCircle, X } from 'lucide-react';
import type { ToastMessage } from '@/types';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: XCircle,
};

const colors = {
  success: 'text-success-500',
  error: 'text-error-500',
  info: 'text-accent-500',
  warning: 'text-warning-500',
};

export function Toast({ toasts, onClose }: { toasts: ToastMessage[]; onClose: (id: string) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass glass-border rounded-xl shadow-lg shadow-ink-900/10 p-4 flex items-start gap-3 pointer-events-auto"
            >
              <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${colors[t.type]}`} />
              <p className="text-sm text-ink-800 dark:text-ink-100 flex-1">{t.message}</p>
              <button
                onClick={() => onClose(t.id)}
                className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
