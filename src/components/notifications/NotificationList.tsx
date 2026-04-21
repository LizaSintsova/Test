'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Notification {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  actor?: { username: string; avatar: string | null };
}

export default function NotificationList({ initialNotifications }: { initialNotifications: Notification[] }) {
  const [notifications, setNotifications] = useState(initialNotifications);

  const markAsRead = async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  return (
    <div className="space-y-2">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`p-4 rounded-lg shadow ${
            n.isRead ? 'bg-white dark:bg-gray-800' : 'bg-blue-50 dark:bg-blue-900/20'
          }`}
          onClick={() => !n.isRead && markAsRead(n.id)}
        >
          <p>{n.message}</p>
          <p className="text-sm text-gray-500 mt-1">
            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: ru })}
          </p>
        </div>
      ))}
    </div>
  );
}