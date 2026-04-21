'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState, useRef } from 'react';
import { useUI } from '@/contexts/UIContext';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileModal({ isOpen, onClose }: Props) {
  const { data: session, update } = useSession();
  const { openModal } = useUI();
  const [userData, setUserData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ username: '', bio: '' });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Поля для смены пароля
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  useEffect(() => {
    if (isOpen && session?.user?.id) {
      setError(null);
      fetch(`/api/users/${session.user.id}`)
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed to fetch user data');
          const data = await res.json();
          if (data.error) throw new Error(data.error);
          setUserData(data);
          setForm({ username: data.username || '', bio: data.bio || '' });
          setAvatarPreview(data.avatar || '');
        })
        .catch((err) => {
          setError(err.message);
          toast.error('Не удалось загрузить профиль');
        });
    }
  }, [isOpen, session]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Проверка паролей
    if (showPasswordFields) {
      if (newPassword || currentPassword) {
        if (!currentPassword) {
          toast.error('Введите текущий пароль');
          setLoading(false);
          return;
        }
        if (newPassword.length < 6) {
          toast.error('Пароль должен быть не менее 6 символов');
          setLoading(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          toast.error('Пароли не совпадают');
          setLoading(false);
          return;
        }
      }
    }

    const formData = new FormData();
    formData.append('username', form.username);
    formData.append('bio', form.bio || '');
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }
    if (showPasswordFields && currentPassword && newPassword) {
      formData.append('currentPassword', currentPassword);
      formData.append('newPassword', newPassword);
    }

    const res = await fetch('/api/users/profile', {
      method: 'PATCH',
      body: formData,
    });
    
    if (res.ok) {
      const data = await res.json();
      toast.success('Профиль обновлён');
      await update({
        ...session,
        user: {
          ...session?.user,
          avatar: data.user.avatar,
          username: data.user.username,
        },
      });
      setIsEditing(false);
      setUserData(data.user);
      setAvatarFile(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordFields(false);
    } else {
      const data = await res.json();
      toast.error(data.error || 'Ошибка обновления');
    }
    setLoading(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setAvatarFile(null);
    if (userData) {
      setForm({ username: userData.username || '', bio: userData.bio || '' });
      setAvatarPreview(userData.avatar || '');
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordFields(false);
  };

  if (error) {
    return (
      <div className="modal active" onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>Профиль</h2>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
          <div className="modal-body">
            <p className="text-red-400">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const currentAvatar = avatarPreview || userData?.avatar || '/default_avatar.jpg';

  return (
    <div className="modal active" onClick={e => e.stopPropagation()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{isEditing ? 'Редактировать профиль' : 'Профиль'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {isEditing ? (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="block text-sm mb-1">Аватар</label>
                <div className="flex items-center gap-4">
                  <img 
                    src={currentAvatar} 
                    alt="Avatar preview" 
                    className="w-20 h-20 rounded-full object-cover border border-[#333]"
                  />
                  <button 
                    type="button" 
                    className="px-4 py-2 border border-[#333] rounded text-sm hover:bg-[#222]"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Выбрать файл
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="block text-sm mb-1">Имя пользователя</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="w-full p-2 bg-[#0a0a0a] border border-[#333] rounded"
                  required
                />
              </div>
              <div className="form-group">
                <label className="block text-sm mb-1">О себе</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  className="w-full p-2 bg-[#0a0a0a] border border-[#333] rounded"
                  rows={3}
                />
              </div>
              
              <div className="form-group border-t border-[#333] pt-4 mt-4">
                <button
                  type="button"
                  className="text-sm text-primary-600 hover:underline"
                  onClick={() => setShowPasswordFields(!showPasswordFields)}
                >
                  {showPasswordFields ? 'Скрыть смену пароля' : 'Сменить пароль'}
                </button>
              </div>
              
              {showPasswordFields && (
                <>
                  <div className="form-group">
                    <label className="block text-sm mb-1">Текущий пароль</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      className="w-full p-2 bg-[#0a0a0a] border border-[#333] rounded"
                    />
                  </div>
                  <div className="form-group">
                    <label className="block text-sm mb-1">Новый пароль</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full p-2 bg-[#0a0a0a] border border-[#333] rounded"
                    />
                  </div>
                  <div className="form-group">
                    <label className="block text-sm mb-1">Подтвердите пароль</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full p-2 bg-[#0a0a0a] border border-[#333] rounded"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button type="button" className="px-4 py-2 border border-[#333] rounded" onClick={handleCancel}>
                  Отмена
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="profile-header">
                {userData?.avatar ? (
                  <img src={userData.avatar} alt="" className="profile-avatar" />
                ) : (
                  <img src="/default_avatar.jpg" alt="" className="profile-avatar" />
                )}
                <div className="profile-info">
                  <h3>{userData?.username || session?.user?.username}</h3>
                  <p>{session?.user?.email}</p>
                  {userData?.bio && <p className="text-sm text-gray-400 mt-1">{userData.bio}</p>}
                </div>
              </div>
              <div className="profile-stats">
                <div className="stat-card">
                  <span className="stat-value">{userData?._count?.articles || 0}</span>
                  <span className="stat-label">Постов</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{userData?._count?.comments || 0}</span>
                  <span className="stat-label">Комментариев</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{userData?._count?.followers || 0}</span>
                  <span className="stat-label">Подписчиков</span>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button className="submit-btn" onClick={() => setIsEditing(true)}>
                  Редактировать профиль
                </button>
                <button className="px-4 py-2 border border-[#333] rounded" onClick={() => openModal('achievements')}>
                  Достижения
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}