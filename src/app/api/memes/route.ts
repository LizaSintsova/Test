import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const memeSchema = z.object({
  title: z.string().optional(),
  imageUrl: z.string().url(),
  tagIds: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skip = (page - 1) * limit;
  const memes = await prisma.meme.findMany({
    include: { author: { select: { username: true } }, _count: { select: { reactions: true, comments: true } } },
    orderBy: { createdAt: 'desc' },
    skip,
    take: limit,
  });
  return NextResponse.json(memes);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = memeSchema.parse(body);
    
    // Преобразуем имена тегов в ObjectId
    let tagIds: string[] = [];
    if (validated.tagIds && validated.tagIds.length > 0) {
      const tags = await Promise.all(
        validated.tagIds.map(async (tagName: string) => {
          let tag = await prisma.tag.findUnique({ where: { name: tagName } });
          if (!tag) {
            tag = await prisma.tag.create({ data: { name: tagName, slug: tagName.toLowerCase().replace(/\s+/g, '-') } });
          }
          return tag.id;
        })
      );
      tagIds = tags;
    }

    const meme = await prisma.meme.create({
      data: {
        title: validated.title,
        imageUrl: validated.imageUrl,
        authorId: session.user.id,
        tagIds,
      },
    });
    
    await prisma.userStats.update({
      where: { userId: session.user.id },
      data: { memesCount: { increment: 1 } },
    });
    
    return NextResponse.json(meme, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}