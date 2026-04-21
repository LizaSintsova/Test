import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { compare, hash } from 'bcryptjs';

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const username = formData.get('username') as string | null;
    const bio = formData.get('bio') as string | null;
    const avatarFile = formData.get('avatar') as File | null;
    const currentPassword = formData.get('currentPassword') as string | null;
    const newPassword = formData.get('newPassword') as string | null;

    // Если пользователь хочет сменить пароль
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Требуется текущий пароль' }, { status: 400 });
      }
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { passwordHash: true },
      });
      if (!user) {
        return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 });
      }
      const isValid = await compare(currentPassword, user.passwordHash);
      if (!isValid) {
        return NextResponse.json({ error: 'Неверный текущий пароль' }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'Пароль должен быть не менее 6 символов' }, { status: 400 });
      }
    }

    // Загрузка аватарки
    let avatarUrl: string | undefined;
    if (avatarFile && avatarFile.size > 0) {
      const bytes = await avatarFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'avatars');
      await mkdir(uploadDir, { recursive: true });
      const ext = avatarFile.name.split('.').pop() || 'jpg';
      const filename = `${session.user.id}-${Date.now()}.${ext}`;
      const filepath = path.join(uploadDir, filename);
      await writeFile(filepath, buffer);
      avatarUrl = `/uploads/avatars/${filename}`;
    }

    const updateData: any = {};
    if (username) updateData.username = username;
    if (bio !== null) updateData.bio = bio;
    if (avatarUrl) updateData.avatar = avatarUrl;
    if (newPassword) {
      updateData.passwordHash = await hash(newPassword, 10);
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });

    return NextResponse.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        avatar: user.avatar, 
        bio: user.bio 
      } 
    });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}