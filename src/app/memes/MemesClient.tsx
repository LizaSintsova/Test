'use client';

import MemeCard from '@/components/memes/MemeCard';

export default function MemesClient({ memes }: { memes: any[] }) {
  return (
    <section id="memes" className="section">
      <div className="forum-container">
        <h1>Мемы</h1>
        <p className="section-info">Самые смешные мемы про Тетрис</p>
        <div className="memes-grid">
          {memes.length === 0 ? (
            <div className="empty-state">Нет мемов</div>
          ) : (
            memes.map(meme => <MemeCard key={meme.id} meme={meme} />)
          )}
        </div>
      </div>
    </section>
  );
}