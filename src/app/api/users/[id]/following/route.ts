import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const following = await prisma.follow.findMany({
    where: { followerId: params.id },
    include: { following: { select: { id: true, username: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(following.map(f => f.following));
}