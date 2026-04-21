import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const followers = await prisma.follow.findMany({
    where: { followingId: params.id },
    include: { follower: { select: { id: true, username: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(followers.map(f => f.follower));
}