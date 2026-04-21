'use client';

import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import Link from 'next/link';
import { useUI } from '@/contexts/UIContext';

interface SearchResults {
  articles: any[];
  topics: any[];
  users: any[];
}

export default function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'articles' | 'topics' | 'users'>('all');
  const debouncedQuery = useDebounce(query, 300);
  const { openModal, setArticleData } = useUI();

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      performSearch();
    } else {
      setResults(null);
    }
  }, [debouncedQuery]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClick = () => {
    if (query.length >= 2) {
      performSearch();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearchClick();
    }
  };

  const handleArticleClick = (article: any) => {
    setArticleData({ ...article, type: 'article' });
    onClose();
    openModal('article');
  };

  const handleTopicClick = (topic: any) => {
    setArticleData({ ...topic, type: 'forum' });
    onClose();
    openModal('article');
  };

  if (!isOpen) return null;

  const filterResults = () => {
    if (!results) return null;
    switch (activeTab) {
      case 'articles': return { articles: results.articles, topics: [], users: [] };
      case 'topics': return { articles: [], topics: results.topics, users: [] };
      case 'users': return { articles: [], topics: [], users: results.users };
      default: return results;
    }
  };

  const filteredResults = filterResults();
  const hasResults = filteredResults && (
    filteredResults.articles.length > 0 || 
    filteredResults.topics.length > 0 || 
    filteredResults.users.length > 0
  );

  return (
    <div className="modal active" onClick={e => e.stopPropagation()}>
      <div className="modal-content" style={{ width: '100%', maxWidth: '700px' }}>
        <div className="modal-header">
          <h2>Поиск</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="search-input-wrapper" style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input 
              type="text" 
              placeholder="Поиск..." 
              className="search-input" 
              value={query} 
              onChange={e => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              autoFocus
              style={{ flex: 1 }}
            />
            <button 
              className="submit-btn" 
              onClick={handleSearchClick}
              disabled={query.length < 2}
              style={{ width: 'auto', padding: '0 20px' }}
            >
              Найти
            </button>
          </div>

          <div className="search-tabs">
            <button 
              className={`search-tab ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              Все
            </button>
            <button 
              className={`search-tab ${activeTab === 'articles' ? 'active' : ''}`}
              onClick={() => setActiveTab('articles')}
            >
              Статьи
            </button>
            <button 
              className={`search-tab ${activeTab === 'topics' ? 'active' : ''}`}
              onClick={() => setActiveTab('topics')}
            >
              Форум
            </button>
            <button 
              className={`search-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Пользователи
            </button>
          </div>

          <div className="search-results">
            {loading ? (
              <div className="loading">Поиск...</div>
            ) : !hasResults ? (
              <div className="empty-state">
                {query.length >= 2 ? 'Ничего не найдено' : 'Введите запрос для поиска'}
              </div>
            ) : (
              <>
                {filteredResults.articles.length > 0 && (
                  <div className="search-section">
                    <h4 className="search-section-title">Статьи</h4>
                    {filteredResults.articles.map((article: any) => (
                      <div 
                        key={article.id} 
                        className="search-result-item"
                        onClick={() => handleArticleClick(article)}
                      >
                        <div className="search-result-title">{article.title}</div>
                        <div className="search-result-meta">Статья</div>
                      </div>
                    ))}
                  </div>
                )}
                {filteredResults.topics.length > 0 && (
                  <div className="search-section">
                    <h4 className="search-section-title">Темы форума</h4>
                    {filteredResults.topics.map((topic: any) => (
                      <div 
                        key={topic.id} 
                        className="search-result-item"
                        onClick={() => handleTopicClick(topic)}
                      >
                        <div className="search-result-title">{topic.title}</div>
                        <div className="search-result-meta">Тема форума</div>
                      </div>
                    ))}
                  </div>
                )}
                {filteredResults.users.length > 0 && (
                  <div className="search-section">
                    <h4 className="search-section-title">Пользователи</h4>
                    {filteredResults.users.map((user: any) => (
                      <Link 
                        key={user.id} 
                        href={`/profile/${user.id}`}
                        className="search-result-item search-user-item"
                        onClick={onClose}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {user.avatar ? (
                            <img src={user.avatar} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                          ) : (
                            <div style={{ 
                              width: 32, height: 32, 
                              borderRadius: '50%', 
                              backgroundColor: '#333',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#fff',
                              fontSize: 14,
                              fontWeight: 'bold'
                            }}>
                              {user.username[0]?.toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="search-result-title">{user.username}</div>
                            <div className="search-result-meta">Пользователь</div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}