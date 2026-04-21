'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

interface Report {
  id: string;
  entityId: string;
  entityType: string;
  reason: string;
  description?: string | null;
  status: string;
  reporter: { username: string };
  createdAt: Date;
}

export default function ReportList({ initialReports }: { initialReports: Report[] }) {
  const [reports, setReports] = useState(initialReports);

  const handleAction = async (id: string, status: 'RESOLVED' | 'REJECTED') => {
    const res = await fetch(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, resolution: `Отмечено как ${status === 'RESOLVED' ? 'решено' : 'отклонено'}` }),
    });
    if (res.ok) {
      setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      toast.success(`Жалоба ${status === 'RESOLVED' ? 'решена' : 'отклонена'}`);
    } else {
      toast.error('Ошибка');
    }
  };

  return (
    <div className="space-y-3">
      {reports.map((report) => (
        <div key={report.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <div className="flex justify-between">
            <span className="font-medium">{report.entityType}: {report.entityId}</span>
            <span className={`px-2 py-1 rounded text-sm ${
              report.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
              report.status === 'RESOLVED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {report.status}
            </span>
          </div>
          <p className="mt-1"><strong>Причина:</strong> {report.reason}</p>
          {report.description && <p className="text-sm text-gray-600 dark:text-gray-400">{report.description}</p>}
          <p className="text-sm text-gray-500 mt-2">От: {report.reporter.username} • {new Date(report.createdAt).toLocaleString('ru')}</p>
          {report.status === 'PENDING' && (
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleAction(report.id, 'RESOLVED')} className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">
                Решено
              </button>
              <button onClick={() => handleAction(report.id, 'REJECTED')} className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700">
                Отклонить
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}