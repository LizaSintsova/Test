'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h2 className="text-2xl font-bold mb-4">Что-то пошло не так</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Произошла ошибка при загрузке страницы.
      </p>
      <button
        onClick={reset}
        className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
      >
        Попробовать снова
      </button>
    </div>
  );
}