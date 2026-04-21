'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

export default function FollowButton({ userId, initialIsFollowing }: { userId: string; initialIsFollowing: boolean }) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  const toggleFollow = async () => {
    setLoading(true);
    const method = isFollowing ? 'DELETE' : 'POST';
    const res = await fetch(`/api/users/${userId}/follow`, { method });
    if (res.ok) {
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? 'Вы отписались' : 'Вы подписались');
    } else {
      toast.error('Ошибка');
    }
    setLoading(false);
  };

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={`px-4 py-2 rounded-md ${
        isFollowing
          ? 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400'
          : 'bg-primary-600 text-white hover:bg-primary-700'
      } disabled:opacity-50`}
    >
      {loading ? '...' : isFollowing ? 'Отписаться' : 'Подписаться'}
    </button>
  );
}