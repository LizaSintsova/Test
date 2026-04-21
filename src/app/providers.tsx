'use client';

import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from 'next-themes';
import { UIProvider } from '@/contexts/UIContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <UIProvider>
          {children}
          <Toaster position="bottom-right" />
        </UIProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}