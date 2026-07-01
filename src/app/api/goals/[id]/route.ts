import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { wellnessGoal } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const goalId = parseInt(id);

    const body = await request.json();

    if (!('completed' in body)) {
      return NextResponse.json(
        { error: 'Completed field is required', code: 'MISSING_COMPLETED_FIELD' },
        { status: 400 }
      );
    }

    if (typeof body.completed !== 'boolean') {
      return NextResponse.json(
        { error: 'Completed field must be a boolean', code: 'INVALID_COMPLETED_TYPE' },
        { status: 400 }
      );
    }

    const existingGoal = await db
      .select()
      .from(wellnessGoal)
      .where(eq(wellnessGoal.id, goalId))
      .limit(1);

    if (existingGoal.length === 0) {
      return NextResponse.json(
        { error: 'Goal not found', code: 'GOAL_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updatedGoal = await db
      .update(wellnessGoal)
      .set({
        completed: body.completed,
      })
      .where(eq(wellnessGoal.id, goalId))
      .returning();

    if (updatedGoal.length === 0) {
      return NextResponse.json(
        { error: 'Goal not found', code: 'GOAL_NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedGoal[0], { status: 200 });
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}