'use client';

import PostCard from '@/components/posts/PostCard';

export default function ForumClient({ topics }: { topics: any[] }) {
  return (
    <section id="forum" className="section">
      <div className="forum-container">
        <h1>Форум</h1>
        <p className="section-info">Вопросы, обсуждения, баг-репорты</p>
        <div className="posts-container">
          {topics.length === 0 ? (
            <div className="empty-state">Нет тем</div>
          ) : (
            topics.map(topic => <PostCard key={topic.id} post={{ ...topic, type: 'forum' }} />)
          )}
        </div>
      </div>
    </section>
  );
}