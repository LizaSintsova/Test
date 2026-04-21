'use client';

import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import ReactMarkdown from 'react-markdown';

interface User {
  id: string;
  username: string;
  avatar?: string | null;
}

interface Reply {
  id: string;
  content: string;
  createdAt: Date;
  author: User;
  _count: { replies: number };
}

interface ForumReplyListProps {
  replies: Reply[];
  currentUser?: User;
  topicId: string;
}

export default function ForumReplyList({ replies, currentUser, topicId }: ForumReplyListProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Ответы ({replies.length})</h2>
      {replies.map((reply) => (
        <div key={reply.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex items-center gap-2 text-sm mb-2">
            <span className="font-medium">{reply.author.username}</span>
            <span className="text-gray-500">•</span>
            <span className="text-gray-500">
              {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true, locale: ru })}
            </span>
          </div>
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{reply.content}</ReactMarkdown>
          </div>
          {reply._count.replies > 0 && (
            <div className="mt-2 text-sm text-gray-500">
              {reply._count.replies} ответов
            </div>
          )}
        </div>
      ))}
    </div>
  );
}