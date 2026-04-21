import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import slugify from 'slugify';

const createTopicSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(10),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skip = (page - 1) * limit;
  
  const topics = await prisma.forumTopic.findMany({
    include: { author: { select: { username: true } }, _count: { select: { replies: true } } },
    orderBy: { createdAt: 'desc' },
    skip,
    take: limit,
  });
  return NextResponse.json(topics);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = createTopicSchema.parse(body);
    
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

    const slug = slugify(validated.title, { lower: true, strict: true });
    const topic = await prisma.forumTopic.create({
      data: {
        ...validated,
        slug,
        authorId: session.user.id,
        tagIds,
      },
    });
    await prisma.userStats.update({
      where: { userId: session.user.id },
      data: { topicsCount: { increment: 1 } },
    });
    return NextResponse.json(topic, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}