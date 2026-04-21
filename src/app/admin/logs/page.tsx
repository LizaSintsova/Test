import { prisma } from '@/lib/prisma';

export default async function LogsPage() {
  const logs = await prisma.moderationLog.findMany({
    include: { moderator: { select: { username: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Логи модерации</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">Дата</th>
              <th className="px-4 py-2 text-left">Модератор</th>
              <th className="px-4 py-2 text-left">Действие</th>
              <th className="px-4 py-2 text-left">Цель</th>
              <th className="px-4 py-2 text-left">Причина</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t dark:border-gray-700">
                <td className="px-4 py-2">{new Date(log.createdAt).toLocaleString('ru')}</td>
                <td className="px-4 py-2">{log.moderator.username}</td>
                <td className="px-4 py-2">{log.action}</td>
                <td className="px-4 py-2">{log.targetType}:{log.targetId}</td>
                <td className="px-4 py-2">{log.reason || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}