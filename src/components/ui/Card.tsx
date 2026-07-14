import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ className, hover, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'card-surface overflow-hidden',
        hover && 'transition-all duration-300 hover:shadow-lg hover:shadow-ink-900/5 hover:border-ink-300 dark:hover:border-ink-700',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
