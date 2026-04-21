import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const replySchema = z.object({
  content: z.string().min(1),
  parentId: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { topicId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = replySchema.parse(body);

    // Проверяем, не закрыта ли тема
    const topic = await prisma.forumTopic.findUnique({
      where: { id: params.topicId },
    });
    if (topic?.isClosed) {
      return NextResponse.json({ error: 'Topic is closed' }, { status: 400 });
    }

    const reply = await prisma.forumReply.create({
      data: {
        content: validated.content,
        authorId: session.user.id,
        topicId: params.topicId,
        parentId: validated.parentId,
      },
      include: { author: { select: { username: true, avatar: true } } },
    });

    await prisma.userStats.update({
      where: { userId: session.user.id },
      data: { repliesCount: { increment: 1 } },
    });

    return NextResponse.json(reply, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}