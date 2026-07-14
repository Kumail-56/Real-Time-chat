import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Edit2, Trash2, Reply, Send } from 'lucide-react';
import type { Comment } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { formatRelativeTime, generateId } from '@/lib/utils';
import * as store from '@/lib/store';
import { cn } from '@/lib/utils';

interface CommentsProps {
  postId: string;
}

export function Comments({ postId }: CommentsProps) {
  const { user } = useAuth();
  const { success, error: errorToast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    setComments(store.getCommentsByPost(postId));
  }, [postId]);

  const handleAddComment = () => {
    if (!user) {
      errorToast('Sign in to comment');
      return;
    }
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: generateId(),
      postId,
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: user.photoURL,
      content: newComment.trim(),
      likes: [],
      parentId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    store.saveComment(comment);
    setComments(store.getCommentsByPost(postId));
    setNewComment('');
    success('Comment posted');
  };

  const handleReply = (parentId: string) => {
    if (!user || !replyContent.trim()) return;
    const comment: Comment = {
      id: generateId(),
      postId,
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: user.photoURL,
      content: replyContent.trim(),
      likes: [],
      parentId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    store.saveComment(comment);
    setComments(store.getCommentsByPost(postId));
    setReplyContent('');
    setReplyingTo(null);
    success('Reply posted');
  };

  const handleEdit = (id: string) => {
    if (!editContent.trim()) return;
    store.updateComment(id, editContent.trim());
    setComments(store.getCommentsByPost(postId));
    setEditingId(null);
    setEditContent('');
    success('Comment updated');
  };

  const handleDelete = (id: string) => {
    store.deleteComment(id);
    setComments(store.getCommentsByPost(postId));
    success('Comment deleted');
  };

  const handleLike = (commentId: string) => {
    if (!user) {
      errorToast('Sign in to like comments');
      return;
    }
    store.toggleCommentLike(commentId, user.uid);
    setComments(store.getCommentsByPost(postId));
  };

  const topLevel = comments.filter((c) => c.parentId === null);
  const getReplies = (parentId: string) => comments.filter((c) => c.parentId === parentId);

  const renderComment = (comment: Comment, isReply = false) => {
    const isOwner = user?.uid === comment.authorId;
    const isLiked = user ? comment.likes.includes(user.uid) : false;

    return (
      <motion.div
        key={comment.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn('flex gap-3', isReply && 'ml-12 mt-4')}
      >
        <Avatar src={comment.authorAvatar} alt={comment.authorName} size="sm" className="flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="card-surface p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink-900 dark:text-white">{comment.authorName}</span>
                <span className="text-xs text-ink-400">{formatRelativeTime(comment.createdAt)}</span>
                {comment.updatedAt > comment.createdAt && (
                  <span className="text-xs text-ink-400">(edited)</span>
                )}
              </div>
              {isOwner && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}
                    className="p-1.5 rounded-lg text-ink-400 hover:text-ink-600 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="p-1.5 rounded-lg text-ink-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {editingId === comment.id ? (
              <div className="space-y-2">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={3}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleEdit(comment.id)}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{comment.content}</p>
            )}
          </div>

          <div className="flex items-center gap-4 mt-2 ml-1">
            <button
              onClick={() => handleLike(comment.id)}
              className={cn(
                'flex items-center gap-1.5 text-xs font-medium transition-colors',
                isLiked ? 'text-error-500' : 'text-ink-400 hover:text-ink-600 dark:hover:text-ink-200',
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', isLiked && 'fill-current')} />
              {comment.likes.length > 0 && comment.likes.length}
            </button>
            {user && (
              <button
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                className="flex items-center gap-1.5 text-xs font-medium text-ink-400 hover:text-ink-600 dark:hover:text-ink-200 transition-colors"
              >
                <Reply className="h-3.5 w-3.5" />
                Reply
              </button>
            )}
          </div>

          {/* Reply form */}
          <AnimatePresence>
            {replyingTo === comment.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-2"
              >
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder={`Reply to ${comment.authorName}...`}
                  rows={2}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleReply(comment.id)}>
                    <Send className="h-3.5 w-3.5" /> Reply
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyContent(''); }}>
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Replies */}
          {getReplies(comment.id).map((reply) => renderComment(reply, true))}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* New comment */}
      {user ? (
        <div className="flex gap-3">
          <Avatar src={user.photoURL} alt={user.displayName} size="sm" className="flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows={3}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                <Send className="h-3.5 w-3.5" /> Comment
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card-surface p-6 text-center">
          <p className="text-ink-500 dark:text-ink-400 text-sm">
            Sign in to join the conversation
          </p>
        </div>
      )}

      {/* Comments list */}
      {topLevel.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-ink-400 text-sm">No comments yet. Be the first to comment!</p>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-ink-900 dark:text-white">
            Comments ({comments.length})
          </h3>
          {topLevel.map((comment) => renderComment(comment))}
        </div>
      )}
    </div>
  );
}
