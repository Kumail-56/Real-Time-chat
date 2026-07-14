import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { Category, BlogPost } from '@/types';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogListSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import * as store from '@/lib/store';

export default function CategoryDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    store.initializeStore();
    const cat = store.getCategoryBySlug(slug || '');
    setCategory(cat);
    if (cat) {
      const all = store.getPublishedPosts();
      setPosts(all.filter((p) => p.category === cat.name));
    }
    setLoading(false);
  }, [slug]);

  if (!loading && !category) {
    return (
      <div className="container-content py-20">
        <EmptyState
          icon={<BookOpen className="h-8 w-8" />}
          title="Category not found"
          description="The category you're looking for doesn't exist."
          actionLabel="Browse all categories"
          actionLink="/categories"
        />
      </div>
    );
  }

  return (
    <div className="container-content py-8">
      <Link to="/categories" className="inline-flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> All Categories
      </Link>

      {category && (
        <div className="mb-10">
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ backgroundColor: `${category.color}20`, color: category.color }}
          >
            <BookOpen className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-2">{category.name}</h1>
          <p className="text-ink-500 dark:text-ink-400 max-w-2xl">{category.description}</p>
          <p className="text-sm text-ink-400 mt-2">{posts.length} article{posts.length !== 1 ? 's' : ''}</p>
        </div>
      )}

      {loading ? (
        <BlogListSkeleton count={6} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-8 w-8" />}
          title="No articles yet"
          description="There are no articles in this category yet. Be the first to write one!"
          actionLabel="Write an article"
          actionLink="/create"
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
