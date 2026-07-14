import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus, CheckCheck } from 'lucide-react';
import type { Notification } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { formatRelativeTime } from '@/lib/utils';
import * as store from '@/lib/store';
import { cn } from '@/lib/utils';

const typeIcons = {
  like: { Icon: Heart, color: 'text-error-500 bg-error-50 dark:bg-error-900/20' },
  comment: { Icon: MessageCircle, color: 'text-accent-500 bg-accent-50 dark:bg-accent-900/20' },
  reply: { Icon: MessageCircle, color: 'text-accent-500 bg-accent-50 dark:bg-accent-900/20' },
  follow: { Icon: UserPlus, color: 'text-success-500 bg-success-50 dark:bg-success-900/20' },
  system: { Icon: Bell, color: 'text-brand-500 bg-brand-50 dark:bg-brand-900/20' },
};

export default function Notifications() {
  const { user } = useAuth();
  const { success } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setNotifications(store.getNotifications(user.uid));
    setLoading(false);
  }, [user]);

  const handleMarkAllRead = () => {
    if (!user) return;
    store.markAllNotificationsRead(user.uid);
    setNotifications(store.getNotifications(user.uid));
    success('All notifications marked as read');
  };

  const handleMarkRead = (id: string) => {
    if (!user) return;
    store.markNotificationRead(id);
    setNotifications(store.getNotifications(user.uid));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full" />
    </div>;
  }

  return (
    <div className="container-content py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-ink-900 dark:text-white">Notifications</h1>
          {unreadCount > 0 && <p className="text-sm text-ink-400 mt-1">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-8 w-8" />}
          title="No notifications"
          description="You're all caught up! Notifications about likes, comments, and replies will appear here."
          actionLabel="Explore articles"
          actionLink="/explore"
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const { Icon, color } = typeIcons[notif.type];
            return (
              <Link
                key={notif.id}
                to={notif.link}
                onClick={() => !notif.read && handleMarkRead(notif.id)}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border transition-colors',
                  notif.read
                    ? 'bg-white dark:bg-ink-900 border-ink-100 dark:border-ink-800'
                    : 'bg-brand-50/50 dark:bg-brand-900/10 border-brand-200 dark:border-brand-800',
                )}
              >
                <div className={cn('p-2 rounded-lg flex-shrink-0', color)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-900 dark:text-white">{notif.title}</p>
                  <p className="text-sm text-ink-500 dark:text-ink-400">{notif.message}</p>
                  <p className="text-xs text-ink-400 mt-1">{formatRelativeTime(notif.createdAt)}</p>
                </div>
                {!notif.read && (
                  <div className="h-2 w-2 rounded-full bg-brand-500 flex-shrink-0 mt-2" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
