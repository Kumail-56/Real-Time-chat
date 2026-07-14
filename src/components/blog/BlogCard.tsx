import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Bookmark, Clock } from 'lucide-react';
import type { BlogPost } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { formatRelativeTime, formatNumber, excerpt } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import * as store from '@/lib/store';
import { useState, useEffect } from 'react';

interface BlogCardProps {
  post: BlogPost;
  variant?: 'default' | 'featured' | 'compact';
  index?: number;
}

export function BlogCard({ post, variant = 'default', index = 0 }: BlogCardProps) {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (user) {
      setBookmarked(store.isBookmarked(post.id, user.uid));
      setLiked(store.hasLiked(post.id, user.uid));
    }
  }, [user, post.id]);

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const isBm = store.toggleBookmark(post.id, user.uid);
    setBookmarked(isBm);
  };

  if (variant === 'featured') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
      >
        <Link to={`/blog/${post.id}`} className="group block">
          <div className="card-surface overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:shadow-ink-900/10 group-hover:border-ink-300 dark:group-hover:border-ink-700">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img
                src={post.coverImage}
                alt={post.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
              <div className="absolute top-4 left-4">
                <Badge variant="brand">Featured</Badge>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Avatar src={post.authorAvatar} alt={post.authorName} size="sm" />
                  <span className="text-sm text-white font-medium">{post.authorName}</span>
                  <span className="text-sm text-white/70">·</span>
                  <span className="text-sm text-white/70">{formatRelativeTime(post.publishedAt || post.createdAt)}</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 line-clamp-2 group-hover:text-brand-300 transition-colors">
                  {post.title}
                </h2>
                <p className="text-white/80 text-sm line-clamp-2">{post.subtitle}</p>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
      >
        <Link to={`/blog/${post.id}`} className="group flex gap-4">
          <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden">
            <img src={post.coverImage} alt={post.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-brand-600 dark:text-brand-400 font-medium">{post.category}</span>
              <span className="text-xs text-ink-400">·</span>
              <span className="text-xs text-ink-400 flex items-center gap-1">
                <Clock className="h-3 w-3" /> {post.readTime} min
              </span>
            </div>
            <h3 className="font-bold text-ink-900 dark:text-white line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors text-sm">
              {post.title}
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">{formatRelativeTime(post.publishedAt || post.createdAt)}</p>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link to={`/blog/${post.id}`} className="group block h-full">
        <div className="card-surface overflow-hidden h-full transition-all duration-300 group-hover:shadow-xl group-hover:shadow-ink-900/10 group-hover:border-ink-300 dark:group-hover:border-ink-700 group-hover:-translate-y-1">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3">
              <Badge variant="brand">{post.category}</Badge>
            </div>
            {user && (
              <button
                onClick={handleBookmark}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/80 dark:bg-ink-900/80 backdrop-blur-sm hover:bg-white dark:hover:bg-ink-800 transition-colors"
              >
                <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-brand-500 text-brand-500' : 'text-ink-500'}`} />
              </button>
            )}
          </div>
          <div className="p-5 flex flex-col flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Avatar src={post.authorAvatar} alt={post.authorName} size="xs" />
              <span className="text-xs text-ink-600 dark:text-ink-300 font-medium">{post.authorName}</span>
              <span className="text-xs text-ink-400">·</span>
              <span className="text-xs text-ink-400">{formatRelativeTime(post.publishedAt || post.createdAt)}</span>
            </div>
            <h3 className="text-lg font-bold text-ink-900 dark:text-white mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {post.title}
            </h3>
            <p className="text-sm text-ink-500 dark:text-ink-400 line-clamp-2 mb-4 flex-1">
              {excerpt(post.content, 120)}
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-ink-100 dark:border-ink-800">
              <div className="flex items-center gap-4 text-xs text-ink-500 dark:text-ink-400">
                <span className="flex items-center gap-1">
                  <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-error-500 text-error-500' : ''}`} />
                  {formatNumber(post.likesCount)}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {formatNumber(post.commentsCount)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime} min
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
