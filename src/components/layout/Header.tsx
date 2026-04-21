'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import { useUI } from '@/contexts/UIContext';
import { usePathname } from 'next/navigation';

export default function Header() {
  const { data: session, status } = useSession();
  const { openModal, openCreatePanel } = useUI();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { href: '/', label: 'Главная' },
    { href: '/articles', label: 'Статьи' },
    { href: '/forum', label: 'Форум' },
    { href: '/memes', label: 'Мемы' },
  ];

  const handleUserClick = () => {
    openModal('profile');
  };

  const handleLogout = () => {
    signOut({ callbackUrl: '/' });
  };

  const isLoading = status === 'loading';

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo">TetrisHub</Link>
        
        <div className="nav-center">
          <ul className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
            {navLinks.map(link => (
              <li key={link.href}>
                <Link 
                  href={link.href} 
                  className={isActive(link.href) ? 'active' : ''}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {!isLoading && !session && (
              <li className="mobile-auth-buttons">
                <button className="auth-btn login-btn" onClick={() => { openModal('auth'); setMobileMenuOpen(false); }}>Вход</button>
                <button className="auth-btn signup-btn" onClick={() => { openModal('auth'); setMobileMenuOpen(false); }}>Регистрация</button>
              </li>
            )}
          </ul>
        </div>

        <div className="nav-right">
          <button className="search-btn" onClick={() => openModal('search')}>🔍</button>
          <button className="notifications-btn" onClick={() => openModal('notifications')}>
            🔔<span className="badge hidden">0</span>
          </button>

          {isLoading ? (
            <div className="user-profile" style={{ opacity: 0.5 }}>
              <div className="user-avatar" style={{ backgroundColor: '#333' }} />
              <span>Загрузка...</span>
            </div>
          ) : session ? (
            <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div onClick={handleUserClick} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {session.user.avatar ? (
                  <img src={session.user.avatar} alt="" className="user-avatar" />
                ) : (
                  <img src="/default_avatar.jpg" alt="" className="user-avatar" />
                )}
                <span>{session.user.username}</span>
              </div>
              <button 
                className="auth-btn login-btn" 
                onClick={handleLogout}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Выйти
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button className="auth-btn login-btn" onClick={() => openModal('auth')}>Вход</button>
              <button className="auth-btn signup-btn" onClick={() => openModal('auth')}>Регистрация</button>
            </div>
          )}
        </div>

        <button className="menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  );
}