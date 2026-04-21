import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-6xl font-bold text-gray-400 mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-6">Страница не найдена</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Возможно, она была удалена или вы перешли по неверной ссылке.
      </p>
      <Link
        href="/"
        className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
      >
        На главную
      </Link>
    </div>
  );
}