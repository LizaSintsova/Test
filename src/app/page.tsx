import { prisma } from '@/lib/prisma';
import HomeContent from '@/components/home/HomeContent';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { tag } = await searchParams;
  
  let tagId: string | undefined;
  if (tag) {
    const tagRecord = await prisma.tag.findUnique({ where: { slug: tag } });
    tagId = tagRecord?.id;
  }

  const whereArticle: any = { published: true };
  const whereTopic: any = {};
  const whereMeme: any = {};
  
  if (tagId) {
    whereArticle.tagIds = { has: tagId };
    whereTopic.tagIds = { has: tagId };
    whereMeme.tagIds = { has: tagId };
  }

  const [recentArticles, recentTopics, popularMemes, userStats] = await Promise.all([
    prisma.article.findMany({
      where: whereArticle,
      include: { author: { select: { username: true } }, _count: { select: { comments: true, reactions: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.forumTopic.findMany({
      where: whereTopic,
      include: { author: { select: { username: true } }, _count: { select: { replies: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.meme.findMany({
      where: whereMeme,
      include: { author: { select: { username: true } }, _count: { select: { reactions: true } } },
      orderBy: { reactions: { _count: 'desc' } },
      take: 4,
    }),
    session?.user?.id ? prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        stats: true,
        _count: { select: { articles: { where: { published: true } }, comments: true } }
      }
    }) : Promise.resolve(null)
  ]);

  return <HomeContent 
    articles={recentArticles} 
    topics={recentTopics} 
    memes={popularMemes} 
    userStats={userStats}
    filterTag={tag}
  />;
}