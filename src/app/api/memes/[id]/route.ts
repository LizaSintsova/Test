import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const meme = await prisma.meme.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        _count: { select: { reactions: true, comments: true } },
      },
    });
    if (!meme) {
      return NextResponse.json({ error: 'Meme not found' }, { status: 404 });
    }
    return NextResponse.json(meme);
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}