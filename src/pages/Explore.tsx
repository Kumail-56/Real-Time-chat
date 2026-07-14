import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { BlogPost } from '@/types';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogListSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import * as store from '@/lib/store';

type SortOption = 'latest' | 'trending' | 'most-liked' | 'most-viewed';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState<SortOption>((searchParams.get('sort') as SortOption) || 'latest');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    store.initializeStore();
    setPosts(store.getPublishedPosts());
    setLoading(false);
  }, []);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (query) params.q = query;
    if (category !== 'all') params.category = category;
    if (sort !== 'latest') params.sort = sort;
    setSearchParams(params, { replace: true });
  }, [query, category, sort, setSearchParams]);

  const categories = useMemo(() => store.getAllCategories(), []);

  const filtered = useMemo(() => {
    let result = [...posts];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (category !== 'all') {
      result = result.filter((p) => p.category === category);
    }
    switch (sort) {
      case 'trending':
        result.sort((a, b) => Number(b.trending) - Number(a.trending) || b.likesCount - a.likesCount);
        break;
      case 'most-liked':
        result.sort((a, b) => b.likesCount - a.likesCount);
        break;
      case 'most-viewed':
        result.sort((a, b) => b.viewsCount - a.viewsCount);
        break;
      default:
        result.sort((a, b) => (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt));
    }
    return result;
  }, [posts, query, category, sort]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="container-content py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-2">Explore Articles</h1>
        <p className="text-ink-500 dark:text-ink-400">Discover stories from writers across the community.</p>
      </div>

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setVisibleCount(9); }}
          placeholder="Search by title, author, tag..."
          className="w-full h-12 pl-12 pr-4 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-ink-900 dark:text-ink-100 placeholder:text-ink-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 text-sm font-medium hover:bg-ink-200 dark:hover:bg-ink-700 transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>

        {/* Sort */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {([
            { value: 'latest', label: 'Latest' },
            { value: 'trending', label: 'Trending' },
            { value: 'most-liked', label: 'Most Liked' },
            { value: 'most-viewed', label: 'Most Viewed' },
          ] as { value: SortOption; label: string }[]).map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
                sort === opt.value
                  ? 'bg-brand-500 text-white'
                  : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-ink-200 dark:hover:bg-ink-700',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Active filter indicator */}
        {category !== 'all' && (
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 text-sm">
            {category}
            <button onClick={() => setCategory('all')}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Category filter */}
      {showFilters && (
        <div className="mb-8 p-4 card-surface animate-fade-in">
          <h3 className="text-sm font-semibold text-ink-700 dark:text-ink-300 mb-3">Category</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                category === 'all'
                  ? 'bg-brand-500 text-white'
                  : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-ink-200 dark:hover:bg-ink-700',
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.name)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  category === cat.name
                    ? 'bg-brand-500 text-white'
                    : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-ink-200 dark:hover:bg-ink-700',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results count */}
      <p className="text-sm text-ink-500 dark:text-ink-400 mb-6">
        {loading ? 'Loading...' : `${filtered.length} article${filtered.length !== 1 ? 's' : ''} found`}
      </p>

      {/* Grid */}
      {loading ? (
        <BlogListSkeleton count={9} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Search className="h-8 w-8" />}
          title="No articles found"
          description="Try adjusting your search or filters to find what you're looking for."
          actionLabel="Clear filters"
          onAction={() => { setQuery(''); setCategory('all'); setSort('latest'); }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((post, i) => (
              <BlogCard key={post.id} post={post} index={i % 9} />
            ))}
          </div>
          {hasMore && (
            <div className="text-center mt-10">
              <button
                onClick={() => setVisibleCount((c) => c + 6)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 font-medium hover:bg-ink-200 dark:hover:bg-ink-700 transition-colors"
              >
                Load More Articles
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
