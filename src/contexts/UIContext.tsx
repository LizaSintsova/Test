'use client';

import React, { createContext, useContext, useState } from 'react';

interface UIContextType {
  activeModal: string | null;
  openModal: (id: string) => void;
  closeModal: () => void;
  createPanelOpen: boolean;
  openCreatePanel: () => void;
  closeCreatePanel: () => void;
  overlayActive: boolean;
  articleData: any;
  setArticleData: (data: any) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [createPanelOpen, setCreatePanelOpen] = useState(false);
  const [articleData, setArticleData] = useState<any>(null);

  const openModal = (id: string) => setActiveModal(id);
  const closeModal = () => setActiveModal(null);
  const openCreatePanel = () => setCreatePanelOpen(true);
  const closeCreatePanel = () => setCreatePanelOpen(false);

  const overlayActive = activeModal !== null || createPanelOpen;

  return (
    <UIContext.Provider value={{
      activeModal, openModal, closeModal,
      createPanelOpen, openCreatePanel, closeCreatePanel,
      overlayActive, articleData, setArticleData
    }}>
      {children}
    </UIContext.Provider>
  );
}

export const useUI = () => {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
};