'use client';

import { useUI } from '@/contexts/UIContext';
import AuthModal from './AuthModal';
import ArticleModal from './ArticleModal';
import ProfileModal from './ProfileModal';
import AchievementsModal from './AchievementsModal';
import NotificationsModal from './NotificationsModal';
import SearchModal from './SearchModal';

export default function ModalContainer() {
  const { activeModal, closeModal } = useUI();
  
  return (
    <>
      <AuthModal isOpen={activeModal === 'auth'} onClose={closeModal} />
      <ArticleModal isOpen={activeModal === 'article'} onClose={closeModal} />
      <ProfileModal isOpen={activeModal === 'profile'} onClose={closeModal} />
      <AchievementsModal isOpen={activeModal === 'achievements'} onClose={closeModal} />
      <NotificationsModal isOpen={activeModal === 'notifications'} onClose={closeModal} />
      <SearchModal isOpen={activeModal === 'search'} onClose={closeModal} />
    </>
  );
}