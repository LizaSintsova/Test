import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import slugify from 'slugify';

const createArticleSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(10),
  preview: z.string().optional(),
  coverImage: z.string().optional(),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  published: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skip = (page - 1) * limit;
  
  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where: { published: true },
      include: {
        author: { select: { username: true, avatar: true } },
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.article.count({ where: { published: true } }),
  ]);
  return NextResponse.json({ items, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = createArticleSchema.parse(body);
    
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
    const article = await prisma.article.create({
      data: {
        ...validated,
        slug,
        authorId: session.user.id,
        tagIds,
      },
    });
    await prisma.userStats.update({
      where: { userId: session.user.id },
      data: { articlesCount: { increment: 1 } },
    });
    return NextResponse.json(article, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}