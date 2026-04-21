'use client';

import { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchResult {
  articles: { id: string; title: string; slug: string }[];
  topics: { id: string; title: string; slug: string }[];
  users: { id: string; username: string; avatar: string | null }[];
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
        .then(res => res.json())
        .then(data => {
          setResults(data);
          setIsOpen(true);
        })
        .finally(() => setLoading(false));
    } else {
      setResults(null);
      setIsOpen(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalResults = results
    ? results.articles.length + results.topics.length + results.users.length
    : 0;

  return (
    <div ref={wrapperRef} className="relative hidden md:block w-64">
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Поиск..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
      </div>

      {isOpen && (query.length >= 2) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 z-30 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-gray-500">Поиск...</div>
          ) : totalResults === 0 ? (
            <div className="p-4 text-center text-gray-500">Ничего не найдено</div>
          ) : (
            <>
              {results!.articles.length > 0 && (
                <div className="p-2">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 py-1">Статьи</h4>
                  {results!.articles.map(a => (
                    <Link key={a.id} href={`/articles/${a.slug}`} className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      {a.title}
                    </Link>
                  ))}
                </div>
              )}
              {results!.topics.length > 0 && (
                <div className="p-2 border-t dark:border-gray-700">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 py-1">Темы форума</h4>
                  {results!.topics.map(t => (
                    <Link key={t.id} href={`/forum/${t.slug}`} className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      {t.title}
                    </Link>
                  ))}
                </div>
              )}
              {results!.users.length > 0 && (
                <div className="p-2 border-t dark:border-gray-700">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 py-1">Пользователи</h4>
                  {results!.users.map(u => (
                    <Link key={u.id} href={`/profile/${u.id}`} className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      {u.username}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}