import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import slugify from 'slugify';

export const createTopicSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(10),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
});

export class ForumService {
  static async createTopic(authorId: string, data: z.infer<typeof createTopicSchema>) {
    const slug = slugify(data.title, { lower: true, strict: true });
    const topic = await prisma.forumTopic.create({
      data: {
        ...data,
        slug,
        authorId,
      },
    });
    await prisma.userStats.update({
      where: { userId: authorId },
      data: { topicsCount: { increment: 1 } },
    });
    return topic;
  }

  static async getTopic(slug: string) {
    return prisma.forumTopic.findUnique({
      where: { slug },
      include: {
        author: { select: { username: true, avatar: true } },
        category: true,
        tags: true,
        solution: { include: { author: true } },
        _count: { select: { replies: true, reactions: true } },
      },
    });
  }

  static async addReply(authorId: string, topicId: string, content: string, parentId?: string) {
    const reply = await prisma.forumReply.create({
      data: { content, authorId, topicId, parentId },
    });
    await prisma.userStats.update({
      where: { userId: authorId },
      data: { repliesCount: { increment: 1 } },
    });
    return reply;
  }
}