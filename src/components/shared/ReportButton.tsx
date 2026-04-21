'use client';

import { useState } from 'react';
import { FlagIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface ReportButtonProps {
  entityId: string;
  entityType: 'USER' | 'ARTICLE' | 'COMMENT' | 'FORUM_TOPIC' | 'FORUM_REPLY' | 'MEME';
}

export default function ReportButton({ entityId, entityType }: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entityId, entityType, reason, description }),
    });
    if (res.ok) {
      toast.success('Жалоба отправлена');
      setIsOpen(false);
    } else {
      toast.error('Ошибка отправки');
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="text-gray-500 hover:text-red-600"
        title="Пожаловаться"
      >
        <FlagIcon className="h-5 w-5" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Пожаловаться</h3>
            <form onSubmit={handleSubmit}>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                className="w-full p-2 border rounded mb-3 dark:bg-gray-700"
              >
                <option value="">Выберите причину</option>
                <option value="spam">Спам</option>
                <option value="harassment">Оскорбление/домогательство</option>
                <option value="inappropriate">Неприемлемый контент</option>
                <option value="other">Другое</option>
              </select>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Дополнительное описание"
                className="w-full p-2 border rounded mb-3 dark:bg-gray-700"
                rows={3}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 border rounded">
                  Отмена
                </button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-50">
                  {loading ? 'Отправка...' : 'Отправить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}