'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt: Date;
}

export default function UserList({ users: initialUsers }: { users: User[] }) {
  const [users, setUsers] = useState(initialUsers);

  const toggleBlock = async (user: User) => {
    const newBlocked = !user.isBlocked;
    const reason = prompt('Причина блокировки/разблокировки (опционально)') || '';
    const res = await fetch(`/api/admin/users/${user.id}/block`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isBlocked: newBlocked, reason }),
    });
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isBlocked: newBlocked } : u));
      toast.success(newBlocked ? 'Пользователь заблокирован' : 'Пользователь разблокирован');
    } else {
      toast.error('Ошибка');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th className="px-4 py-2 text-left">Пользователь</th>
            <th className="px-4 py-2 text-left">Email</th>
            <th className="px-4 py-2 text-left">Роль</th>
            <th className="px-4 py-2 text-left">Статус</th>
            <th className="px-4 py-2 text-left">Действия</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t dark:border-gray-700">
              <td className="px-4 py-2">{user.username}</td>
              <td className="px-4 py-2">{user.email}</td>
              <td className="px-4 py-2">{user.role}</td>
              <td className="px-4 py-2">
                <span className={user.isBlocked ? 'text-red-600' : 'text-green-600'}>
                  {user.isBlocked ? 'Заблокирован' : 'Активен'}
                </span>
              </td>
              <td className="px-4 py-2">
                <button
                  onClick={() => toggleBlock(user)}
                  className={`px-3 py-1 rounded text-sm ${
                    user.isBlocked ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                  } text-white`}
                >
                  {user.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}