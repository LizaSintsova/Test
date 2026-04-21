'use client';

import { useUI } from '@/contexts/UIContext';
import PostCard from '@/components/posts/PostCard';
import MemeCard from '@/components/memes/MemeCard';
import Sidebar from '@/components/sidebar/Sidebar';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface HomeContentProps {
  articles: any[];
  topics: any[];
  memes: any[];
  userStats: any;
  filterTag?: string;
}

export default function HomeContent({ articles, topics, memes, userStats, filterTag }: HomeContentProps) {
  const { openCreatePanel } = useUI();
  const { data: session } = useSession();
  const router = useRouter();

  const mixedPosts = [
    ...articles.map((a: any) => ({ ...a, type: 'article' })),
    ...topics.map((t: any) => ({ ...t, type: 'forum' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const statsData = userStats ? {
    daysActive: userStats.stats?.daysActive || 0,
    posts: userStats._count?.articles || 0,
    comments: userStats._count?.comments || 0
  } : { daysActive: 0, posts: 0, comments: 0 };

  return (
    <section id="home" className="section">
      <div className="forum-container">
        <h1>TetrisHub</h1>
        <p className="section-info">Ваше сообщество для обсуждений, вопросов и обмена идеями о Тетрисе</p>
        
        {filterTag && (
          <div className="mb-4 p-3 bg-[#1a1a1a] border border-[#333] rounded flex justify-between items-center">
            <span>Фильтр по тегу: <strong>{filterTag}</strong></span>
            <button 
              onClick={() => router.push('/')}
              className="px-3 py-1 text-sm border border-[#333] rounded hover:bg-[#222]"
            >
              Сбросить
            </button>
          </div>
        )}
        
        <div className="forum-content">
          <div className="posts-container">
            {mixedPosts.length === 0 ? (
              <div className="empty-state">Нет публикаций</div>
            ) : (
              mixedPosts.map(post => <PostCard key={post.id} post={post} />)
            )}
          </div>
          <Sidebar session={session} onCreatePost={openCreatePanel} stats={statsData} />
        </div>
      </div>
    </section>
  );
}