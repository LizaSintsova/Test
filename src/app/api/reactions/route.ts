import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ReactionType } from '@prisma/client';
import { z } from 'zod';

const reactionSchema = z.object({
  articleId: z.string().optional(),
  memeId: z.string().optional(),
  topicId: z.string().optional(),
  type: z.nativeEnum(ReactionType),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = reactionSchema.parse(body);
    const userId = session.user.id;

    const where = {
      userId,
      articleId: validated.articleId || null,
      memeId: validated.memeId || null,
      topicId: validated.topicId || null,
    };

    const existing = await prisma.reaction.findFirst({ where });
    if (existing) {
      if (existing.type === validated.type) {
        await prisma.reaction.delete({ where: { id: existing.id } });
      } else {
        await prisma.reaction.update({
          where: { id: existing.id },
          data: { type: validated.type },
        });
      }
    } else {
      await prisma.reaction.create({
        data: { ...where, type: validated.type },
      });
    }

    // Возвращаем обновлённое количество реакций
    const count = await prisma.reaction.count({
      where: {
        articleId: validated.articleId || null,
        memeId: validated.memeId || null,
        topicId: validated.topicId || null,
      },
    });

    return NextResponse.json({ count });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}