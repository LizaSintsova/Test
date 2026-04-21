'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';

const SimpleMDE = dynamic(() => import('react-simplemde-editor'), { ssr: false });
import 'easymde/dist/easymde.min.css';

export default function ForumReplyForm({ topicId }: { topicId: string }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/forum/topics/${topicId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      toast.success('Ответ добавлен');
      setContent('');
      // В реальном приложении нужно обновить список ответов через router.refresh()
      window.location.reload();
    } else {
      toast.error('Ошибка при добавлении');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <h3 className="text-lg font-semibold mb-3">Оставить ответ</h3>
      <SimpleMDE value={content} onChange={setContent} />
      <button
        type="submit"
        disabled={loading}
        className="mt-3 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
      >
        {loading ? 'Отправка...' : 'Отправить'}
      </button>
    </form>
  );
}