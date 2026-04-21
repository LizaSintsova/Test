import { prisma } from '@/lib/prisma';
import ForumClient from './ForumClient';

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  
  let tagId: string | undefined;
  if (tag) {
    const tagRecord = await prisma.tag.findUnique({ where: { slug: tag } });
    tagId = tagRecord?.id;
  }

  const where: any = {};
  if (tagId) {
    where.tagIds = { has: tagId };
  }

  const topics = await prisma.forumTopic.findMany({
    where,
    include: { author: { select: { username: true } }, _count: { select: { replies: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return <ForumClient topics={topics} />;
}