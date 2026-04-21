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
  const { isBlocked, reason } = await req.json();

  const user = await prisma.user.update({
    where: { id },
    data: { isBlocked },
  });

  await prisma.moderationLog.create({
    data: {
      moderatorId: session.user.id,
      action: isBlocked ? 'BLOCK_USER' : 'UNBLOCK_USER',
      targetId: id,
      targetType: 'USER',
      reason,
    },
  });

  return NextResponse.json(user);
}