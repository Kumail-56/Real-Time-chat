import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import * as store from '@/lib/store';
import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  postId: string;
  variant?: 'icon' | 'button';
}

export function BookmarkButton({ postId, variant = 'icon' }: BookmarkButtonProps) {
  const { user } = useAuth();
  const { success, info } = useToast();
  const [bookmarked, setBookmarked] = useState(user ? store.isBookmarked(postId, user.uid) : false);

  const handleToggle = () => {
    if (!user) {
      info('Sign in to bookmark articles');
      return;
    }
    const isBm = store.toggleBookmark(postId, user.uid);
    setBookmarked(isBm);
    success(isBm ? 'Bookmarked' : 'Removed from bookmarks');
  };

  if (variant === 'button') {
    return (
      <button
        onClick={handleToggle}
        className={cn(
          'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95',
          bookmarked
            ? 'bg-brand-500 text-white'
            : 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-200 dark:hover:bg-ink-700',
        )}
      >
        <Bookmark className={cn('h-4 w-4', bookmarked && 'fill-current')} />
        {bookmarked ? 'Saved' : 'Save'}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className={cn(
        'p-2 rounded-full transition-colors',
        bookmarked
          ? 'text-brand-500 bg-brand-50 dark:bg-brand-900/20'
          : 'text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800',
      )}
    >
      <Bookmark className={cn('h-5 w-5', bookmarked && 'fill-current')} />
    </button>
  );
}
