import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get('limit') || '10');
  
  // Получаем все теги
  const tags = await prisma.tag.findMany({
    take: limit,
    orderBy: {
      name: 'asc',
    },
  });
  
  // Считаем использование тегов
  const tagStats = await Promise.all(
    tags.map(async (tag) => {
      const articlesCount = await prisma.article.count({ where: { tagIds: { has: tag.id } } });
      const topicsCount = await prisma.forumTopic.count({ where: { tagIds: { has: tag.id } } });
      const memesCount = await prisma.meme.count({ where: { tagIds: { has: tag.id } } });
      return {
        ...tag,
        usageCount: articlesCount + topicsCount + memesCount,
      };
    })
  );
  
  // Сортируем по популярности
  const popularTags = tagStats.sort((a, b) => b.usageCount - a.usageCount).slice(0, limit);
  
  return NextResponse.json(popularTags);
}