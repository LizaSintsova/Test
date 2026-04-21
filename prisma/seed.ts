import { PrismaClient, Role } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await hash('admin123', 10);
  let admin = await prisma.user.findUnique({ where: { email: 'admin@tetris-hub.local' } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: 'admin@tetris-hub.local',
        username: 'admin',
        passwordHash: adminPassword,
        role: Role.ADMIN,
        stats: { create: {} },
      },
    });
  }
  console.log('Admin ready');

  const userPassword = await hash('user123', 10);
  let user = await prisma.user.findUnique({ where: { email: 'user@tetris-hub.local' } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'user@tetris-hub.local',
        username: 'tetris_fan',
        passwordHash: userPassword,
        role: Role.USER,
        stats: { create: {} },
      },
    });
  }
  console.log('Test user ready');

  let guidesCat = await prisma.category.findUnique({ where: { slug: 'guides' } });
  if (!guidesCat) {
    guidesCat = await prisma.category.create({ data: { name: 'Гайды', slug: 'guides' } });
  }
  let newsCat = await prisma.category.findUnique({ where: { slug: 'news' } });
  if (!newsCat) {
    newsCat = await prisma.category.create({ data: { name: 'Новости', slug: 'news' } });
  }
  let discussCat = await prisma.category.findUnique({ where: { slug: 'discussion' } });
  if (!discussCat) {
    discussCat = await prisma.category.create({ data: { name: 'Обсуждения', slug: 'discussion' } });
  }
  console.log('Categories ready');

  let article = await prisma.article.findUnique({ where: { slug: 'kak-igrat-v-tetris' } });
  if (!article) {
    article = await prisma.article.create({
      data: {
        title: 'Как играть в Тетрис: руководство для новичков',
        content: 'Тетрис — это классическая игра-головоломка...',
        preview: 'Основы игры Тетрис для начинающих',
        slug: 'kak-igrat-v-tetris',
        published: true,
        authorId: admin.id,
        categoryId: guidesCat.id,
      },
    });
  }

  let topic = await prisma.forumTopic.findUnique({ where: { slug: 'vash-luchshiy-rezultat' } });
  if (!topic) {
    topic = await prisma.forumTopic.create({
      data: {
        title: 'Ваш лучший результат в Тетрисе?',
        content: 'Поделитесь своими рекордами!',
        slug: 'vash-luchshiy-rezultat',
        authorId: user.id,
        categoryId: discussCat.id,
      },
    });
  }

  console.log('Seed выполнен успешно!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => await prisma.$disconnect());