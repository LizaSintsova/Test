'use client';

export default function NotificationsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="modal active" onClick={e => e.stopPropagation()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Уведомления</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <p>Уведомления скоро появятся!</p>
        </div>
      </div>
    </div>
  );
}