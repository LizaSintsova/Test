'use client';

import PostCard from '@/components/posts/PostCard';

export default function ArticlesClient({ articles }: { articles: any[] }) {
  return (
    <section id="articles" className="section">
      <div className="forum-container">
        <h1>Статьи</h1>
        <p className="section-info">Гайды, новости, обзоры и разборы</p>
        <div className="posts-container">
          {articles.length === 0 ? (
            <div className="empty-state">Нет статей</div>
          ) : (
            articles.map(article => <PostCard key={article.id} post={{ ...article, type: 'article' }} />)
          )}
        </div>
      </div>
    </section>
  );
}