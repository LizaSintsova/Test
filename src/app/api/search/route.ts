import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q');
  if (!q || q.length < 2) {
    return NextResponse.json({ articles: [], topics: [], users: [] });
  }

  const [articles, topics, users] = await Promise.all([
    prisma.article.findMany({
      where: { published: true, title: { contains: q, mode: 'insensitive' } },
      take: 5,
      select: { id: true, title: true, slug: true },
    }),
    prisma.forumTopic.findMany({
      where: { title: { contains: q, mode: 'insensitive' } },
      take: 5,
      select: { id: true, title: true, slug: true },
    }),
    prisma.user.findMany({
      where: { username: { contains: q, mode: 'insensitive' } },
      take: 5,
      select: { id: true, username: true, avatar: true },
    }),
  ]);

  return NextResponse.json({ articles, topics, users });
}