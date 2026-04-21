import { prisma } from '@/lib/prisma';
import ArticlesClient from './ArticlesClient';

export default async function ArticlesPage({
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

  const where: any = { published: true };
  if (tagId) {
    where.tagIds = { has: tagId };
  }

  const articles = await prisma.article.findMany({
    where,
    include: { author: { select: { username: true } }, _count: { select: { comments: true, reactions: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return <ArticlesClient articles={articles} />;
}