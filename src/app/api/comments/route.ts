import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const commentSchema = z.object({
  articleId: z.string().optional(),
  memeId: z.string().optional(),
  content: z.string().min(1),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const articleId = searchParams.get('articleId');
  const memeId = searchParams.get('memeId');
  
  if (!articleId && !memeId) {
    return NextResponse.json({ error: 'Missing articleId or memeId' }, { status: 400 });
  }
  
  const where: any = {};
  if (articleId) where.articleId = articleId;
  if (memeId) where.memeId = memeId;
  
  const comments = await prisma.comment.findMany({
    where,
    include: { author: { select: { username: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(comments);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = commentSchema.parse(body);
    
    const comment = await prisma.comment.create({
      data: {
        content: validated.content,
        authorId: session.user.id,
        articleId: validated.articleId,
        memeId: validated.memeId,
      },
      include: { author: { select: { username: true, avatar: true } } },
    });

    await prisma.userStats.upsert({
      where: { userId: session.user.id },
      update: { commentsCount: { increment: 1 } },
      create: { userId: session.user.id, commentsCount: 1 },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}