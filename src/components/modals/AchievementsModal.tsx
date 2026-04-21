'use client';

export default function AchievementsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="modal active" onClick={e => e.stopPropagation()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Достижения</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <p>Достижения скоро появятся!</p>
        </div>
      </div>
    </div>
  );
}