'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

interface User {
  id: string;
  username: string;
  avatar?: string | null;
}

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  author: User;
}

interface CommentSectionProps {
  articleId: string;
  comments: Comment[];
  currentUser?: User;
}

export default function CommentSection({ articleId, comments: initialComments, currentUser }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Войдите, чтобы оставить комментарий');
      return;
    }
    setLoading(true);
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articleId, content: newComment }),
    });
    if (res.ok) {
      const comment = await res.json();
      setComments([...comments, comment]);
      setNewComment('');
      toast.success('Комментарий добавлен');
    } else {
      toast.error('Ошибка при добавлении');
    }
    setLoading(false);
  };

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-4">Комментарии ({comments.length})</h2>
      
      {currentUser && (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Напишите комментарий..."
            required
            className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
            rows={3}
          />
          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Отправка...' : 'Отправить'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm mb-2">
              <span className="font-medium">{comment.author.username}</span>
              <span className="text-gray-500">•</span>
              <span className="text-gray-500">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ru })}
              </span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}