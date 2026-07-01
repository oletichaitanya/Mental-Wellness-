import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { chatMessage } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    let query = db.select().from(chatMessage);

    if (userId) {
      query = query.where(eq(chatMessage.userId, userId));
    }

    const results = await query
      .orderBy(asc(chatMessage.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, role, content } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    if (!role) {
      return NextResponse.json(
        { error: 'role is required', code: 'MISSING_ROLE' },
        { status: 400 }
      );
    }

    if (!content) {
      return NextResponse.json(
        { error: 'content is required', code: 'MISSING_CONTENT' },
        { status: 400 }
      );
    }

    // Validate role values
    if (role !== 'user' && role !== 'assistant') {
      return NextResponse.json(
        { error: 'role must be either "user" or "assistant"', code: 'INVALID_ROLE' },
        { status: 400 }
      );
    }

    // Validate content is not empty
    if (typeof content === 'string' && content.trim() === '') {
      return NextResponse.json(
        { error: 'content cannot be empty', code: 'EMPTY_CONTENT' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedUserId = typeof userId === 'string' ? userId.trim() : userId;
    const sanitizedRole = role.trim();
    const sanitizedContent = typeof content === 'string' ? content.trim() : content;

    // Insert new chat message
    const newMessage = await db
      .insert(chatMessage)
      .values({
        userId: sanitizedUserId,
        role: sanitizedRole,
        content: sanitizedContent,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newMessage[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}