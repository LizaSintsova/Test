import './globals.css';
import { Providers } from './providers';
import Header from '@/components/layout/Header';
import CreatePanel from '@/components/panels/CreatePanel';
import Overlay from '@/components/ui/Overlay';
import ModalContainer from '@/components/modals/ModalContainer';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Tetris Hub',
  description: 'Сообщество игроков в Тетрис',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <Providers>
          <Header />
          <CreatePanel />
          <Overlay />
          <ModalContainer />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}