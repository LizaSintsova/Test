'use client';

import { useUI } from '@/contexts/UIContext';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';

export default function PostCard({ post }: { post: any }) {
  const { openModal, setArticleData } = useUI();
  const { data: session } = useSession();
  const typeLabels: any = { article: '📄 Статья', forum: '💬 Форум' };
  const [likesCount, setLikesCount] = useState(post._count?.reactions || 0);
  
  const handleClick = () => {
    setArticleData(post);
    openModal('article');
  };

  const handleVote = async (value: number) => {
    if (!session) return toast.error('Войдите, чтобы голосовать');
    const entityType = post.type === 'article' ? 'article' : 'topic';
    try {
      const res = await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: value > 0 ? 'LIKE' : 'DISLIKE',
          [`${entityType}Id`]: post.id,
        }),
      });
      const data = await res.json();
      if (!data.error) setLikesCount(data.count);
    } catch {
      toast.error('Ошибка');
    }
  };

  return (
    <div className="post" onClick={handleClick}>
      <div className="post-votes">
        <button className="vote-btn upvote" onClick={(e) => { e.stopPropagation(); handleVote(1); }}>▲</button>
        <span className="vote-count">{likesCount}</span>
        <button className="vote-btn downvote" onClick={(e) => { e.stopPropagation(); handleVote(-1); }}>▼</button>
      </div>
      <div className="post-content">
        <div className="post-header">
          <span className="post-type-badge">{typeLabels[post.type] || 'Публикация'}</span>
          <Link href={`/profile/${post.author?.id}`} onClick={e => e.stopPropagation()} className="post-author">
            {post.author?.username || 'Аноним'}
          </Link>
          <span className="post-time">
            • {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ru })}
          </span>
        </div>
        <h3 className="post-title">{post.title}</h3>
        {post.preview && <p className="post-text">{post.preview}</p>}
        {post.coverImage && (
          <div className="post-image">
            <img src={post.coverImage} alt="" />
          </div>
        )}
        <div className="post-actions">
          <button className="action-btn" onClick={(e) => e.stopPropagation()}>
            💬 {post._count?.comments || 0}
          </button>
        </div>
      </div>
    </div>
  );
}