import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import * as store from '@/lib/store';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  postId: string;
  likesCount: number;
  size?: 'sm' | 'md' | 'lg';
}

export function LikeButton({ postId, likesCount, size = 'md' }: LikeButtonProps) {
  const { user } = useAuth();
  const { success, info } = useToast();
  const [liked, setLiked] = useState(user ? store.hasLiked(postId, user.uid) : false);
  const [count, setCount] = useState(likesCount);

  const handleLike = () => {
    if (!user) {
      info('Sign in to like this article');
      return;
    }
    const isLiked = store.toggleLike(postId, user.uid);
    setLiked(isLiked);
    setCount((prev) => isLiked ? prev + 1 : prev - 1);
    if (isLiked) success('Added to your liked articles');
  };

  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  return (
    <button
      onClick={handleLike}
      className={cn(
        'inline-flex items-center gap-2 rounded-full transition-all hover:scale-105 active:scale-95',
        liked ? 'text-error-500' : 'text-ink-500 dark:text-ink-400',
      )}
    >
      <motion.div
        whileTap={{ scale: 0.8 }}
        className={cn(
          'flex items-center justify-center rounded-full transition-colors',
          sizes[size],
          liked && 'bg-error-50 dark:bg-error-900/20',
        )}
      >
        <Heart className={cn(iconSizes[size], liked && 'fill-current')} />
      </motion.div>
      <span className="text-sm font-medium">{count}</span>
    </button>
  );
}
