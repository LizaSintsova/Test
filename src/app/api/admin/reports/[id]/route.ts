import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'MODERATOR'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, resolution } = body;

  const report = await prisma.report.update({
    where: { id },
    data: {
      status,
      resolution,
      moderatorId: session.user.id,
    },
  });

  // Логирование действия модератора
  await prisma.moderationLog.create({
    data: {
      moderatorId: session.user.id,
      action: `REPORT_${status}`,
      targetId: report.entityId,
      targetType: report.entityType,
      reason: resolution,
    },
  });

  return NextResponse.json(report);
}