'use client';

import { useUI } from '@/contexts/UIContext';

export default function MemeCard({ meme }: { meme: any }) {
  const { openModal, setArticleData } = useUI();
  
  const handleClick = () => {
    setArticleData({ ...meme, type: 'meme' });
    openModal('article');
  };

  return (
    <div className="meme-card" onClick={handleClick}>
      <img src={meme.imageUrl} alt={meme.title} className="meme-image" />
      <div className="meme-info">
        <div className="meme-title">{meme.title || 'Без названия'}</div>
        <div className="meme-stats">
          <span>👍 {meme._count?.reactions || 0}</span>
          <span>💬 {meme._count?.comments || 0}</span>
        </div>
      </div>
    </div>
  );
}