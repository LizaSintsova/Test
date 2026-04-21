import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import slugify from 'slugify';

export const createArticleSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(10),
  preview: z.string().optional(),
  coverImage: z.string().optional(),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  published: z.boolean().default(false),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;

export class ArticleService {
  static async create(authorId: string, data: CreateArticleInput) {
    const slug = slugify(data.title, { lower: true, strict: true });
    const article = await prisma.article.create({
      data: {
        ...data,
        slug,
        authorId,
      },
    });
    await prisma.userStats.update({
      where: { userId: authorId },
      data: { articlesCount: { increment: 1 } },
    });
    return article;
  }

  static async getBySlug(slug: string) {
    return prisma.article.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        category: true,
        tags: true,
        _count: { select: { comments: true, reactions: true } },
      },
    });
  }

  static async list({ page = 1, limit = 10, published = true }) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.article.findMany({
        where: { published },
        include: {
          author: { select: { username: true, avatar: true } },
          _count: { select: { comments: true, reactions: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.article.count({ where: { published } }),
    ]);
    return { items, total, page, limit };
  }
}