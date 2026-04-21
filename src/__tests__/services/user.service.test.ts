import { UserService } from '@/services/user.service';
import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn(() => 'hashedPassword'),
}));

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const mockUser = { id: '1', email: 'test@test.com', username: 'testuser' };
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await UserService.register({
        email: 'test@test.com',
        username: 'testuser',
        password: 'password123',
      });

      expect(prisma.user.findFirst).toHaveBeenCalled();
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@test.com',
          username: 'testuser',
          passwordHash: 'hashedPassword',
          stats: { create: {} },
        },
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw error if email or username taken', async () => {
      (prisma.user.findFirst as jest.Mock).mockResolvedValue({ id: 'exists' });
      await expect(
        UserService.register({ email: 'test@test.com', username: 'testuser', password: 'password' })
      ).rejects.toThrow('Email or username already taken');
    });
  });
});