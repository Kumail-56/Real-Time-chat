import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'brand' | 'accent' | 'success' | 'warning' | 'error';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300',
  brand: 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300',
  accent: 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300',
  success: 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-300',
  warning: 'bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-300',
  error: 'bg-error-100 dark:bg-error-900/30 text-error-700 dark:text-error-300',
};

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
