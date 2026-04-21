'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: Props) {
  const [tab, setTab] = useState<'login'|'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn('credentials', { email, password, redirect: false });
    if (res?.error) toast.error('Неверный email или пароль');
    else { toast.success('Вход выполнен'); onClose(); }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username, password }),
    });
    if (res.ok) {
      toast.success('Регистрация успешна! Теперь войдите.');
      setTab('login');
    } else {
      const data = await res.json();
      toast.error(data.error || 'Ошибка регистрации');
    }
    setLoading(false);
  };

  return (
    <div className="modal active" onClick={e => e.stopPropagation()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{tab === 'login' ? 'Вход' : 'Регистрация'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-tabs">
          <button className={`modal-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Вход</button>
          <button className={`modal-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Регистрация</button>
        </div>
        <div className="modal-body">
          {tab === 'login' ? (
            <form className="auth-form active" onSubmit={handleLogin}>
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
              <input type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Загрузка...' : 'Войти'}
              </button>
            </form>
          ) : (
            <form className="auth-form active" onSubmit={handleRegister}>
              <input type="text" placeholder="Имя пользователя" value={username} onChange={e => setUsername(e.target.value)} required />
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
              <input type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Загрузка...' : 'Зарегистрироваться'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}