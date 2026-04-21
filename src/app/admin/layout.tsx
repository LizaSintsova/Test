import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'MODERATOR'].includes(session.user.role)) {
    redirect('/');
  }
  return (
    <div className="flex">
      <AdminNav />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}