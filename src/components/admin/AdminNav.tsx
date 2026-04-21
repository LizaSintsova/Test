'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Дашборд' },
  { href: '/admin/reports', label: 'Жалобы' },
  { href: '/admin/users', label: 'Пользователи' },
  { href: '/admin/logs', label: 'Логи' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="w-64 bg-white dark:bg-gray-800 shadow min-h-screen p-4">
      <h2 className="font-semibold mb-4 px-2">Админ-панель</h2>
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`block px-3 py-2 rounded-md ${
                pathname === link.href
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}