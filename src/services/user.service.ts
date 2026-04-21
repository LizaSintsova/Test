import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';
import { z } from 'zod';
import { User } from '@prisma/client';

export const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(30),
  password: z.string().min(6),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export class UserService {
  static async register(data: RegisterInput): Promise<User> {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] },
    });
    if (existing) {
      throw new Error('Email or username already taken');
    }

    const passwordHash = await hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        stats: { create: {} },
      },
    });
    return user;
  }

  static async follow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new Error('Cannot follow yourself');
    return prisma.follow.create({
      data: { followerId, followingId },
    });
  }

  static async unfollow(followerId: string, followingId: string) {
    return prisma.follow.delete({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });
  }

  static async getProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        stats: true,
        _count: {
          select: {
            followers: true,
            following: true,
            articles: { where: { published: true } },
            memes: true,
          },
        },
      },
    });
  }
}