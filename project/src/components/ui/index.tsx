import { cx } from "../../lib/utils";
import type { ReactNode } from "react";

export function Avatar({
  src,
  name,
  size = 40,
  status,
  className,
  ring,
}: {
  src?: string;
  name: string;
  size?: number;
  status?: "online" | "offline" | "away";
  className?: string;
  ring?: boolean;
}) {
  const dot =
    status === "online"
      ? "bg-success-500"
      : status === "away"
      ? "bg-warning-500"
      : "bg-ink-400";
  return (
    <div
      className={cx("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className={cx(
          "h-full w-full rounded-full object-cover",
          ring && "ring-2 ring-brand-500/40 ring-offset-2 ring-offset-white dark:ring-offset-ink-950"
        )}
        style={{ width: size, height: size }}
      />
      {status && (
        <span
          className={cx(
            "absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-ink-900",
            dot
          )}
          style={{
            width: Math.max(10, size * 0.28),
            height: Math.max(10, size * 0.28),
          }}
        />
      )}
    </div>
  );
}

export function Badge({
  children,
  color = "brand",
}: {
  children: ReactNode;
  color?: "brand" | "success" | "warning" | "error" | "neutral";
}) {
  const colors = {
    brand: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300",
    success:
      "bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-300",
    warning:
      "bg-warning-100 text-warning-700 dark:bg-warning-500/20 dark:text-warning-300",
    error: "bg-error-100 text-error-700 dark:bg-error-500/20 dark:text-error-300",
    neutral:
      "bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300",
  };
  return <span className={cx("chip", colors[color])}>{children}</span>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center animate-fade-in">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 text-brand-500 dark:text-brand-300">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold text-ink-800 dark:text-ink-100">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-ink-500 dark:text-ink-400">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton", className)} />;
}

export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div
      className="animate-spin rounded-full border-2 border-ink-200 border-t-brand-500 dark:border-ink-700 dark:border-t-brand-400"
      style={{ width: size, height: size }}
    />
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  size?: "sm" | "md" | "lg";
}) {
  if (!open) return null;
  const widths = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cx(
          "glass-card relative w-full animate-pop-in p-6",
          widths[size]
        )}
      >
        {title && (
          <h2 className="mb-4 font-display text-xl font-bold text-ink-800 dark:text-ink-100">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
