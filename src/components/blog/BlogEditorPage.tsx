import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Send, Image as ImageIcon, X, Clock } from 'lucide-react';
import type { BlogPost } from '@/types';
import { Editor } from '@/components/blog/Editor';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { calculateReadTime, generateId } from '@/lib/utils';
import * as store from '@/lib/store';

const coverImages = [
  'https://images.pexels.com/photos/11035471/pexels-photo-11035471.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/1964451/pexels-photo-1964451.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/1181271/pexels-photo-1181271.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/270557/pexels-photo-270557.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/1807344/pexels-photo-1807344.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/3243/pen-red-pencil-designer.jpg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/7376/startup-photos.jpg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/259017/pexels-photo-259017.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/1036936/pexels-photo-1036936.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1200',
];

interface BlogEditorPageProps {
  existingPost?: BlogPost;
}

export function BlogEditorPage({ existingPost }: BlogEditorPageProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error } = useToast();
  const [title, setTitle] = useState(existingPost?.title || '');
  const [subtitle, setSubtitle] = useState(existingPost?.subtitle || '');
  const [content, setContent] = useState(existingPost?.content || '');
  const [coverImage, setCoverImage] = useState(existingPost?.coverImage || coverImages[0]);
  const [category, setCategory] = useState(existingPost?.category || 'Technology');
  const [tags, setTags] = useState<string[]>(existingPost?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const categories = store.getAllCategories();
  const readTime = calculateReadTime(content || ' ');

  // Auto-save draft
  useEffect(() => {
    if (!title && !content) return;
    const timer = setTimeout(() => {
      if (existingPost) {
        handleSaveDraft(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, subtitle, coverImage, category, tags]);

  const handleAddTag = () => {
    const tag = tagInput.trim().replace(/^#/, '');
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const buildPost = (status: 'published' | 'draft'): BlogPost => {
    const now = Date.now();
    return {
      id: existingPost?.id || generateId(),
      title: title || 'Untitled',
      subtitle,
      content,
      coverImage,
      authorId: user!.uid,
      authorName: user!.displayName,
      authorAvatar: user!.photoURL,
      category,
      tags,
      status,
      likesCount: existingPost?.likesCount || 0,
      commentsCount: existingPost?.commentsCount || 0,
      viewsCount: existingPost?.viewsCount || 0,
      readTime,
      featured: existingPost?.featured || false,
      trending: existingPost?.trending || false,
      createdAt: existingPost?.createdAt || now,
      updatedAt: now,
      publishedAt: status === 'published' ? (existingPost?.publishedAt || now) : null,
    };
  };

  const handleSaveDraft = (auto = false) => {
    if (!user) return;
    setSaving(true);
    const post = buildPost('draft');
    store.savePost(post);
    setSaving(false);
    if (!auto) success('Draft saved');
  };

  const handlePublish = () => {
    if (!user) return;
    if (!title.trim()) {
      error('Please add a title');
      return;
    }
    if (!content.trim()) {
      error('Please write some content');
      return;
    }
    const post = buildPost('published');
    store.savePost(post);
    success('Article published!');
    navigate(`/blog/${post.id}`);
  };

  return (
    <div className="container-content py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-ink-900 dark:text-white">
            {existingPost ? 'Edit Article' : 'Write a New Article'}
          </h1>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sm text-ink-400">
              <Clock className="h-4 w-4" /> {readTime} min read
            </span>
            {saving && <span className="text-sm text-ink-400 animate-pulse">Saving...</span>}
          </div>
        </div>

        {/* Cover image */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-2">Cover Image</label>
          <div className="relative aspect-[21/9] rounded-2xl overflow-hidden group">
            <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
            <button
              onClick={() => setShowImagePicker(true)}
              className="absolute inset-0 flex items-center justify-center bg-ink-950/50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <span className="inline-flex items-center gap-2 bg-white text-ink-900 px-4 py-2 rounded-xl font-medium">
                <ImageIcon className="h-4 w-4" /> Change Cover
              </span>
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mb-4">
          <Input
            label="Title"
            placeholder="Give your article a compelling title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-semibold"
          />
        </div>

        {/* Subtitle */}
        <div className="mb-4">
          <Input
            label="Subtitle"
            placeholder="A brief description of what this article is about..."
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>

        {/* Category & Tags */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">Tags (max 5)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                placeholder="Add a tag..."
                className="flex-1 h-11 px-4 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-ink-900 dark:text-ink-100 placeholder:text-ink-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              <Button variant="secondary" onClick={handleAddTag} type="button">Add</Button>
            </div>
          </div>
        </div>

        {/* Tags display */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleRemoveTag(tag)}
                className="inline-flex items-center gap-1"
              >
                <Badge variant="brand">
                  #{tag}
                  <X className="h-3 w-3" />
                </Badge>
              </button>
            ))}
          </div>
        )}

        {/* Editor */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">Content</label>
          <Editor value={content} onChange={setContent} />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-ink-100 dark:border-ink-800">
          <Button variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant="secondary" onClick={() => handleSaveDraft()}>
            <Save className="h-4 w-4" /> Save Draft
          </Button>
          <Button onClick={handlePublish}>
            <Send className="h-4 w-4" /> Publish
          </Button>
        </div>
      </div>

      {/* Image picker modal */}
      {showImagePicker && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setShowImagePicker(false)} />
          <div className="relative w-full max-w-2xl card-surface shadow-2xl p-6 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-ink-900 dark:text-white mb-4">Choose a cover image</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {coverImages.map((img) => (
                <button
                  key={img}
                  onClick={() => { setCoverImage(img); setShowImagePicker(false); }}
                  className={`aspect-video rounded-xl overflow-hidden border-2 transition-all ${coverImage === img ? 'border-brand-500' : 'border-transparent hover:border-ink-300 dark:hover:border-ink-700'}`}
                >
                  <img src={img} alt="Cover option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="mt-4">
              <p className="text-sm text-ink-500 dark:text-ink-400 mb-2">Or paste an image URL:</p>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://..."
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="flex-1 h-11 px-4 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-ink-900 dark:text-ink-100 focus:outline-none focus:border-brand-500"
                />
                <Button onClick={() => setShowImagePicker(false)}>Done</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
