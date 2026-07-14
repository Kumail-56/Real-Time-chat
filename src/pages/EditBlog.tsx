import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { BlogPost } from '@/types';
import { BlogEditorPage } from '@/components/blog/BlogEditorPage';
import { useAuth } from '@/contexts/AuthContext';
import * as store from '@/lib/store';
import { EmptyState } from '@/components/ui/EmptyState';
import { FileText } from 'lucide-react';

export default function EditBlog() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<BlogPost | null | undefined>(undefined);

  useEffect(() => {
    store.initializeStore();
    const p = store.getPostById(id || '');
    setPost(p);
  }, [id]);

  if (post === undefined) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-content py-20">
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="Article not found"
          description="This article may have been deleted."
          actionLabel="Go to profile"
          actionLink="/profile"
        />
      </div>
    );
  }

  if (user && post.authorId !== user.uid) {
    return (
      <div className="container-content py-20">
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="Not authorized"
          description="You can only edit articles that you've written."
          actionLabel="Back to explore"
          actionLink="/explore"
        />
      </div>
    );
  }

  return <BlogEditorPage existingPost={post} />;
}
