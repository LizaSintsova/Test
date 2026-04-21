'use client';

import { useUI } from '@/contexts/UIContext';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function CreatePanel() {
  const { createPanelOpen, closeCreatePanel } = useUI();
  const { data: session } = useSession();
  const [type, setType] = useState<'article'|'forum'|'meme'>('article');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);

  if (!createPanelOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error('Войдите для создания публикаций');
      return;
    }
    setLoading(true);
    
    const endpoint = type === 'article' ? '/api/articles' : type === 'forum' ? '/api/forum/topics' : '/api/memes';
    const body: any = { title, content, published: true };
    if (type === 'meme') body.imageUrl = imageUrl;
    if (tags) body.tagIds = tags.split(',').map(t => t.trim());
    
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    
    if (res.ok) {
      toast.success('Опубликовано!');
      closeCreatePanel();
      setTitle(''); setContent(''); setImageUrl(''); setTags('');
      // Перезагружаем текущую страницу для обновления контента
      window.location.reload();
    } else {
      toast.error('Ошибка публикации');
    }
    setLoading(false);
  };

  return (
    <div className={`slide-panel ${createPanelOpen ? 'active' : ''}`}>
      <div className="panel-header">
        <h2>Создать публикацию</h2>
        <button className="close-panel" onClick={closeCreatePanel}>&times;</button>
      </div>
      <div className="panel-content">
        <div className="post-type-selector">
          {[
            { id: 'article', label: '📄 Статья' },
            { id: 'forum', label: '💬 Форум' },
            { id: 'meme', label: '🎨 Мем' }
          ].map(t => (
            <button 
              key={t.id} 
              className={`type-btn ${type === t.id ? 'active' : ''}`} 
              onClick={() => setType(t.id as any)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input type="text" placeholder="Заголовок" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          {type !== 'meme' && (
            <div className="form-group">
              <textarea placeholder="Содержание" rows={6} value={content} onChange={e => setContent(e.target.value)} required />
            </div>
          )}
          {type === 'meme' && (
            <div className="form-group">
              <input type="text" placeholder="URL изображения" value={imageUrl} onChange={e => setImageUrl(e.target.value)} required />
            </div>
          )}
          <div className="form-group">
            <input type="text" placeholder="Теги (через запятую)" value={tags} onChange={e => setTags(e.target.value)} />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Публикация...' : 'Опубликовать'}
          </button>
        </form>
      </div>
    </div>
  );
}