'use client';

import { useUI } from '@/contexts/UIContext';

export default function Overlay() {
  const { overlayActive, closeModal, closeCreatePanel } = useUI();
  
  if (!overlayActive) return null;
  
  return (
    <div 
      className="overlay active" 
      onClick={() => { closeModal(); closeCreatePanel(); }}
    />
  );
}