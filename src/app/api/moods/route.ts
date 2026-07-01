import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { moodEntry } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '30'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    let query = db.select().from(moodEntry).orderBy(desc(moodEntry.createdAt));

    if (userId) {
      query = query.where(eq(moodEntry.userId, userId));
    }

    const results = await query.limit(limit).offset(offset);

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
    const { userId, mood, intensity, activities, notes } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    if (!mood) {
      return NextResponse.json(
        { error: 'mood is required', code: 'MISSING_MOOD' },
        { status: 400 }
      );
    }

    if (intensity === undefined || intensity === null) {
      return NextResponse.json(
        { error: 'intensity is required', code: 'MISSING_INTENSITY' },
        { status: 400 }
      );
    }

    // Validate intensity range
    const intensityNum = parseInt(intensity);
    if (isNaN(intensityNum) || intensityNum < 1 || intensityNum > 10) {
      return NextResponse.json(
        { error: 'intensity must be between 1 and 10', code: 'INVALID_INTENSITY' },
        { status: 400 }
      );
    }

    // Validate mood value
    const validMoods = ['great', 'good', 'okay', 'bad', 'terrible'];
    const moodLower = mood.toLowerCase().trim();
    if (!validMoods.includes(moodLower)) {
      return NextResponse.json(
        { 
          error: `mood must be one of: ${validMoods.join(', ')}`, 
          code: 'INVALID_MOOD' 
        },
        { status: 400 }
      );
    }

    // Prepare insert data
    const insertData: any = {
      userId: userId.trim(),
      mood: moodLower,
      intensity: intensityNum,
      createdAt: new Date().toISOString(),
    };

    if (activities !== undefined && activities !== null) {
      insertData.activities = JSON.stringify(activities);
    }

    if (notes !== undefined && notes !== null) {
      insertData.notes = typeof notes === 'string' ? notes.trim() : notes;
    }

    const newEntry = await db.insert(moodEntry).values(insertData).returning();

    return NextResponse.json(newEntry[0], { status: 201 });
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
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    await db.delete(moodEntry).where(eq(moodEntry.userId, userId));

    return NextResponse.json({ success: true, message: 'All mood entries deleted' }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}