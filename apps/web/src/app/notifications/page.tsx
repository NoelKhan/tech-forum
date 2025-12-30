'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  Bell,
  MessageSquare,
  Heart,
  UserPlus,
  AtSign,
  Star,
  Trash2,
  Check,
  CheckCheck,
  Settings,
  Filter,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

type NotificationType = 'all' | 'mentions' | 'replies' | 'follows' | 'likes';

// Mock notification data - would come from API
const mockNotifications = [
  {
    id: '1',
    type: 'mention',
    message: 'mentioned you in',
    target: 'Building a custom gaming PC',
    targetUrl: '/threads/building-custom-gaming-pc',
    actor: { username: 'gamer42', avatar: null },
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5), // 5 mins ago
  },
  {
    id: '2',
    type: 'reply',
    message: 'replied to your thread',
    target: 'Best VS Code extensions for 2024',
    targetUrl: '/threads/best-vscode-extensions-2024',
    actor: { username: 'devmaster', avatar: null },
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
  },
  {
    id: '3',
    type: 'follow',
    message: 'started following you',
    target: null,
    targetUrl: '/users/newuser',
    actor: { username: 'newuser', avatar: null },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: '4',
    type: 'like',
    message: 'liked your post in',
    target: 'Arduino project ideas',
    targetUrl: '/threads/arduino-project-ideas',
    actor: { username: 'tinkerer99', avatar: null },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
  {
    id: '5',
    type: 'mention',
    message: 'mentioned you in',
    target: 'Favorite mechanical keyboards',
    targetUrl: '/threads/favorite-mechanical-keyboards',
    actor: { username: 'keebfan', avatar: null },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
  },
];

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'mention':
      return <AtSign className="w-4 h-4" />;
    case 'reply':
      return <MessageSquare className="w-4 h-4" />;
    case 'follow':
      return <UserPlus className="w-4 h-4" />;
    case 'like':
      return <Heart className="w-4 h-4" />;
    default:
      return <Bell className="w-4 h-4" />;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'mention':
      return 'bg-blue-100 text-blue-600';
    case 'reply':
      return 'bg-green-100 text-green-600';
    case 'follow':
      return 'bg-purple-100 text-purple-600';
    case 'like':
      return 'bg-red-100 text-red-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<NotificationType>('all');
  const [notifications, setNotifications] = useState(mockNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'mentions') return n.type === 'mention';
    if (filter === 'replies') return n.type === 'reply';
    if (filter === 'follows') return n.type === 'follow';
    if (filter === 'likes') return n.type === 'like';
    return true;
  });

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-primary text-primary-foreground text-sm px-2 py-1 rounded-full">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={markAllAsRead} disabled={unreadCount === 0}>
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark all read
          </Button>
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <Settings className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { value: 'all', label: 'All', icon: Bell },
          { value: 'mentions', label: 'Mentions', icon: AtSign },
          { value: 'replies', label: 'Replies', icon: MessageSquare },
          { value: 'follows', label: 'Follows', icon: UserPlus },
          { value: 'likes', label: 'Likes', icon: Heart },
        ].map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            onClick={() => setFilter(value as NotificationType)}
            className="flex-shrink-0"
          >
            <Icon className="w-4 h-4 mr-2" />
            {label}
          </Button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <Card className="p-12 text-center">
          <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">No notifications</h2>
          <p className="text-muted-foreground">
            {filter === 'all'
              ? "You're all caught up!"
              : `No ${filter} notifications`}
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`p-4 transition-all ${
                !notification.read ? 'bg-primary/5 border-primary/20' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`p-2 rounded-full ${getNotificationColor(
                    notification.type
                  )}`}
                >
                  {getNotificationIcon(notification.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <Link
                      href={`/users/${notification.actor.username}`}
                      className="font-semibold hover:underline"
                    >
                      @{notification.actor.username}
                    </Link>{' '}
                    {notification.message}{' '}
                    {notification.target && (
                      <Link
                        href={notification.targetUrl}
                        className="font-medium hover:underline text-primary"
                      >
                        "{notification.target}"
                      </Link>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(notification.createdAt, {
                      addSuffix: true,
                    })}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {!notification.read && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => markAsRead(notification.id)}
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteNotification(notification.id)}
                    title="Delete notification"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {/* Clear All */}
          {notifications.length > 0 && (
            <div className="text-center pt-4">
              <Button variant="ghost" onClick={clearAll}>
                <Trash2 className="w-4 h-4 mr-2" />
                Clear all notifications
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
