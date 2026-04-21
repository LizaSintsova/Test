import { prisma } from '@/lib/prisma';

export default async function AdminDashboard() {
  const [usersCount, reportsPending, articlesCount] = await Promise.all([
    prisma.user.count(),
    prisma.report.count({ where: { status: 'PENDING' } }),
    prisma.article.count(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Панель управления</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-3xl font-bold">{usersCount}</div>
          <div className="text-gray-600 dark:text-gray-400">Пользователей</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-3xl font-bold text-orange-600">{reportsPending}</div>
          <div className="text-gray-600 dark:text-gray-400">Жалоб ожидает</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="text-3xl font-bold">{articlesCount}</div>
          <div className="text-gray-600 dark:text-gray-400">Статей</div>
        </div>
      </div>
    </div>
  );
}