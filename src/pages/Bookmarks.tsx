import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import type { BlogPost } from '@/types';
import { BlogCard } from '@/components/blog/BlogCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/contexts/AuthContext';
import * as store from '@/lib/store';

export default function Bookmarks() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const bookmarkIds = store.getBookmarks(user.uid);
    const all = store.getPublishedPosts();
    setPosts(all.filter((p) => bookmarkIds.includes(p.id)));
    setLoading(false);
  }, [user]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full" />
    </div>;
  }

  return (
    <div className="container-content py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-2">Bookmarks</h1>
        <p className="text-ink-500 dark:text-ink-400">Articles you've saved to read later.</p>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-8 w-8" />}
          title="No bookmarks yet"
          description="Save articles to read them later. Click the bookmark icon on any article to add it here."
          actionLabel="Explore articles"
          actionLink="/explore"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
