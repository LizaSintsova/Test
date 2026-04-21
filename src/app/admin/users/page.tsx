import { prisma } from '@/lib/prisma';
import UserList from '@/components/admin/UserList';

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      isBlocked: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Пользователи</h1>
      <UserList users={users} />
    </div>
  );
}