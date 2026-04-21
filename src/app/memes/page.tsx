import { prisma } from '@/lib/prisma';
import MemesClient from './MemesClient';

export default async function MemesPage({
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

  const memes = await prisma.meme.findMany({
    where,
    include: { author: { select: { username: true } }, _count: { select: { reactions: true, comments: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return <MemesClient memes={memes} />;
}