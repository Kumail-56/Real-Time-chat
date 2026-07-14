import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Clock, Eye, ArrowLeft, Edit, Trash2, Calendar } from 'lucide-react';
import type { BlogPost } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LikeButton } from '@/components/blog/LikeButton';
import { BookmarkButton } from '@/components/blog/BookmarkButton';
import { ShareButton } from '@/components/blog/ShareButton';
import { Comments } from '@/components/blog/Comments';
import { BlogCard } from '@/components/blog/BlogCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { formatDate, formatNumber } from '@/lib/utils';
import * as store from '@/lib/store';

export default function BlogDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success } = useToast();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    store.initializeStore();
    const p = store.getPostById(id || '');
    if (p) {
      setPost(p);
      store.incrementViews(p.id);
      // Reading history
      if (user) {
        store.addToReadingHistory(user.uid, p);
      }
      // Related posts
      const all = store.getPublishedPosts();
      setRelated(
        all
          .filter((x) => x.id !== p.id && (x.category === p.category || x.tags.some((t) => p.tags.includes(t))))
          .slice(0, 3),
      );
    }
    setLoading(false);
  }, [id, user]);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDelete = () => {
    if (!post) return;
    store.deletePost(post.id);
    success('Article deleted');
    navigate('/profile');
  };

  if (loading) {
    return (
      <div className="container-content py-20">
        <div className="skeleton h-8 w-2/3 mb-4" />
        <div className="skeleton h-4 w-1/3 mb-8" />
        <div className="skeleton h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-content py-20">
        <EmptyState
          title="Article not found"
          description="This article may have been removed or the link is incorrect."
          actionLabel="Explore articles"
          actionLink="/explore"
        />
      </div>
    );
  }

  const isOwner = user?.uid === post.authorId;
  const isDraft = post.status === 'draft';

  return (
    <div>
      {/* Reading progress */}
      <div className="fixed top-16 left-0 right-0 z-30 h-1 bg-transparent">
        <div className="h-full bg-brand-500 transition-all duration-150" style={{ width: `${progress}%` }} />
      </div>

      <article>
        {/* Header */}
        <div className="container-prose pt-8">
          <Link to="/explore" className="inline-flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to articles
          </Link>

          {isDraft && (
            <div className="mb-4">
              <Badge variant="warning">Draft</Badge>
            </div>
          )}

          <div className="mb-4">
            <Badge variant="brand">{post.category}</Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink-900 dark:text-white mb-4 text-balance leading-[1.15]">
            {post.title}
          </h1>
          <p className="text-xl text-ink-500 dark:text-ink-400 mb-6 leading-relaxed">{post.subtitle}</p>

          {/* Author info */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
            <Link to={`/profile/${post.authorId}`} className="flex items-center gap-3 group">
              <Avatar src={post.authorAvatar} alt={post.authorName} size="md" />
              <div>
                <p className="font-semibold text-ink-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  {post.authorName}
                </p>
                <div className="flex items-center gap-2 text-sm text-ink-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {formatDate(post.publishedAt || post.createdAt)}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {post.readTime} min read
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              {isOwner && (
                <>
                  <Link to={`/edit/${post.id}`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" /> Edit
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
                    <Trash2 className="h-4 w-4 text-error-500" />
                  </Button>
                </>
              )}
              <ShareButton url={`/blog/${post.id}`} title={post.title} />
              <BookmarkButton postId={post.id} variant="button" />
            </div>
          </div>
        </div>

        {/* Cover image */}
        <div className="container-content mb-8">
          <div className="aspect-[21/9] rounded-2xl overflow-hidden">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Content */}
        <div className="container-prose">
          <div ref={contentRef} className="prose-blog">
            <MarkdownContent content={post.content} />
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-ink-100 dark:border-ink-800">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/explore?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1.5 rounded-lg bg-ink-100 dark:bg-ink-800 text-sm text-ink-600 dark:text-ink-300 hover:bg-brand-100 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Engagement bar */}
          <div className="flex items-center justify-between mt-8 p-4 card-surface">
            <div className="flex items-center gap-4">
              <LikeButton postId={post.id} likesCount={post.likesCount} size="lg" />
              <div className="flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400">
                <Eye className="h-4 w-4" /> {formatNumber(post.viewsCount)} views
              </div>
            </div>
            <ShareButton url={`/blog/${post.id}`} title={post.title} />
          </div>

          {/* Author bio */}
          <div className="mt-8 p-6 card-surface">
            <Link to={`/profile/${post.authorId}`} className="flex items-start gap-4 group">
              <Avatar src={post.authorAvatar} alt={post.authorName} size="lg" />
              <div>
                <p className="text-sm text-ink-400 mb-1">Written by</p>
                <h3 className="text-lg font-bold text-ink-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  {post.authorName}
                </h3>
                <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
                  {store.getUserById(post.authorId)?.bio || 'Writer at Inkwell'}
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Comments */}
        <div className="container-prose mt-12">
          <Comments postId={post.id} />
        </div>

        {/* Related articles */}
        {related.length > 0 && (
          <div className="container-content mt-16 pb-8">
            <h2 className="text-2xl font-bold text-ink-900 dark:text-white mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r, i) => (
                <BlogCard key={r.id} post={r} index={i} />
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Delete confirmation */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete article?">
        <p className="text-ink-500 dark:text-ink-400 mb-6">
          This action cannot be undone. The article and all its comments will be permanently deleted.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  const html = renderMarkdown(content);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

function renderMarkdown(md: string): string {
  let html = md;
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${escapeHtml(code.trim())}</code></pre>`);
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />');
  html = html.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>');
  html = html.replace(/^(\d+)\. (.*$)/gm, '<li>$2</li>');
  html = html.replace(/^[-*] (.*$)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*?<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);
  html = html.split('\n\n').map((block) => {
    if (block.startsWith('<') && !block.startsWith('<li>')) return block;
    return block.trim() ? `<p>${block.replace(/\n/g, '<br>')}</p>` : '';
  }).join('\n');
  return html;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
