import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { stats: true, _count: { select: { articles: true, forumTopics: true, memes: true, comments: true } } },
  });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  
  const postsCount = (user._count?.articles || 0) + (user._count?.forumTopics || 0) + (user._count?.memes || 0);
  return NextResponse.json({
    statistic: {
      daysActive: user.stats?.daysActive || 0,
      postsCount,
      commentsCount: user._count?.comments || 0,
    }
  });
}