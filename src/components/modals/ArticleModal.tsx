'use client';

import { useEffect, useState } from 'react';
import { useUI } from '@/contexts/UIContext';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { username: string };
}

export default function ArticleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { articleData, setArticleData } = useUI();
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [loading, setLoading] = useState(false);
  const [memeData, setMemeData] = useState<any>(null);
  const [likeCount, setLikeCount] = useState(articleData?._count?.reactions || 0);
  const [hasLiked, setHasLiked] = useState(false);

  const isMeme = articleData?.type === 'meme' || articleData?.imageUrl !== undefined;
  const entityId = articleData?.id;
  const entityType = isMeme ? 'memeId' : 'articleId';

  useEffect(() => {
    if (isOpen && articleData?.id) {
      setLikeCount(articleData._count?.reactions || 0);
      if (isMeme) {
        fetch(`/api/memes/${articleData.id}`)
          .then(res => res.json())
          .then(data => {
            setMemeData(data);
            setLikeCount(data._count?.reactions || 0);
          })
          .catch(() => toast.error('Не удалось загрузить мем'));
      }
      // Загружаем комментарии
      const params = new URLSearchParams();
      if (isMeme) params.append('memeId', articleData.id);
      else params.append('articleId', articleData.id);
      fetch(`/api/comments?${params}`)
        .then(res => res.json())
        .then(setComments);
    }
  }, [isOpen, articleData, isMeme]);

  const handleLike = async () => {
    if (!session) return toast.error('Войдите, чтобы ставить лайки');
    const res = await fetch('/api/reactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [entityType]: entityId, type: 'LIKE' }),
    });
    if (res.ok) {
      const { count } = await res.json();
      setLikeCount(count);
      setHasLiked(!hasLiked);
    } else {
      toast.error('Ошибка');
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return toast.error('Войдите, чтобы комментировать');
    setLoading(true);
    const body: any = { content: newComment };
    if (isMeme) body.memeId = entityId;
    else body.articleId = entityId;
    
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const comment = await res.json();
      setComments([comment, ...comments]);
      setNewComment('');
      toast.success('Комментарий добавлен');
    } else {
      toast.error('Ошибка');
    }
    setLoading(false);
  };

  if (!isOpen || !articleData) return null;

  const displayData = isMeme ? (memeData || articleData) : articleData;
  const authorName = displayData.author?.username || 'Аноним';
  const createdAt = displayData.createdAt ? new Date(displayData.createdAt) : new Date();

  return (
    <div className="modal active" onClick={e => e.stopPropagation()} style={{ width: '700px' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{displayData.title || 'Без названия'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="article-meta">
            <span>Автор: {authorName}</span>
            <span>•</span>
            <span>{formatDistanceToNow(createdAt, { addSuffix: true, locale: ru })}</span>
          </div>
          
          {isMeme && displayData.imageUrl && (
            <div className="article-image">
              <img src={displayData.imageUrl} alt={displayData.title} />
            </div>
          )}
          
          {!isMeme && displayData.content && (
            <div className="article-content">{displayData.content}</div>
          )}
          
          <div className="article-actions">
            <button className="action-btn" onClick={handleLike}>
              👍 {likeCount}
            </button>
            <button className="action-btn" onClick={() => setShowComments(!showComments)}>
              💬 {comments.length}
            </button>
          </div>
          
          {showComments && (
            <div className="comments-section">
              <h3>Комментарии</h3>
              <div className="comments-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {comments.map(c => (
                  <div key={c.id} className="comment">
                    <div className="comment-header">
                      <span className="comment-author">{c.author.username}</span>
                      <span className="comment-time">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true, locale: ru })}</span>
                    </div>
                    <div className="comment-text">{c.content}</div>
                  </div>
                ))}
              </div>
              <form className="comment-form" onSubmit={handlePostComment}>
                <textarea 
                  placeholder="Напишите комментарий..." 
                  rows={2} 
                  value={newComment} 
                  onChange={e => setNewComment(e.target.value)}
                  required
                />
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Отправка...' : 'Отправить'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}