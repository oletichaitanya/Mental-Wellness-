import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { wellnessGoal } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    let query = db.select().from(wellnessGoal);

    if (userId) {
      query = query.where(eq(wellnessGoal.userId, userId));
    }

    const results = await query
      .orderBy(desc(wellnessGoal.createdAt))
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
    const { userId, title, description, completed } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: 'title is required', code: 'MISSING_TITLE' },
        { status: 400 }
      );
    }

    if (title.trim() === '') {
      return NextResponse.json(
        { error: 'title cannot be empty', code: 'EMPTY_TITLE' },
        { status: 400 }
      );
    }

    const newGoal = await db
      .insert(wellnessGoal)
      .values({
        userId: userId.trim(),
        title: title.trim(),
        description: description ? description.trim() : null,
        completed: completed ?? false,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newGoal[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    await db.delete(wellnessGoal).where(eq(wellnessGoal.userId, userId));

    return NextResponse.json({ success: true, message: 'All goals deleted' }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}