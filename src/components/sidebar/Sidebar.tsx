'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface Tag {
  id: string;
  name: string;
  slug: string;
  usageCount: number;
}

interface SidebarProps {
  session: any;
  onCreatePost: () => void;
  stats?: { daysActive: number; posts: number; comments: number };
}

export default function Sidebar({ session, onCreatePost, stats }: SidebarProps) {
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTag = searchParams.get('tag');

  useEffect(() => {
    fetch('/api/tags/popular?limit=5')
      .then(res => res.json())
      .then(setPopularTags)
      .catch(console.error);
  }, []);

  const handleTagClick = (tagSlug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (currentTag === tagSlug) {
      params.delete('tag');
    } else {
      params.set('tag', tagSlug);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="sidebar">
      {session && (
        <div className="sidebar-card stats-card">
          <h3>Моя статистика</h3>
          <div className="stats-list">
            <div className="stat-item">
              <span>Дней активности</span>
              <span>{stats?.daysActive || 0}</span>
            </div>
            <div className="stat-item">
              <span>Постов</span>
              <span>{stats?.posts || 0}</span>
            </div>
            <div className="stat-item">
              <span>Комментариев</span>
              <span>{stats?.comments || 0}</span>
            </div>
          </div>
        </div>
      )}
      <div className="sidebar-card">
        <h3>Создать пост</h3>
        <p>Поделитесь своими мыслями или интересным контентом</p>
        <button className="create-post-btn" onClick={onCreatePost}>Создать пост</button>
      </div>
      <div className="sidebar-card">
        <h3>Популярные теги</h3>
        {currentTag && (
          <div className="mb-3 p-2 bg-[#0a0a0a] border border-[#333] rounded flex justify-between items-center">
            <span>Фильтр: <strong>{currentTag}</strong></span>
            <button 
              onClick={() => router.push(pathname)}
              className="text-xs text-primary-600 hover:underline"
            >
              Сбросить
            </button>
          </div>
        )}
        <div className="tags-cloud">
          {popularTags.length === 0 ? (
            <span className="text-gray-500">Загрузка...</span>
          ) : (
            popularTags.map(tag => (
              <button
                key={tag.id}
                onClick={() => handleTagClick(tag.slug)}
                className={`tag ${currentTag === tag.slug ? 'bg-primary-600 text-white' : ''}`}
              >
                {tag.name}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}