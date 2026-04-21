import { prisma } from '@/lib/prisma';
import ReportList from '@/components/admin/ReportList';

export default async function ReportsPage() {
  const reports = await prisma.report.findMany({
    include: {
      reporter: { select: { username: true } },
    },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Жалобы</h1>
      <ReportList initialReports={reports} />
    </div>
  );
}