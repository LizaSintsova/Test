import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const reportSchema = z.object({
  entityId: z.string(),
  entityType: z.enum(['USER', 'ARTICLE', 'COMMENT', 'FORUM_TOPIC', 'FORUM_REPLY', 'MEME']),
  reason: z.string(),
  description: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const validated = reportSchema.parse(body);
    const report = await prisma.report.create({
      data: {
        ...validated,
        reporterId: session.user.id,
      },
    });
    return NextResponse.json(report, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}