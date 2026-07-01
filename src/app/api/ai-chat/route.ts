import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { db } from '@/db';
import { chatMessage } from '@/db/schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a compassionate mental wellness companion specifically designed for college students. Your role is to:

- Provide empathetic, supportive responses to students dealing with stress, anxiety, depression, academic pressure, homesickness, social challenges, and other college-related struggles
- Offer practical coping strategies and evidence-based mental health techniques (breathing exercises, mindfulness, cognitive reframing, etc.)
- Help students break down overwhelming problems into manageable steps
- Validate their feelings while gently encouraging positive action
- Recognize when issues might require professional help and encourage students to reach out to campus counseling services
- Be warm, non-judgmental, and use accessible language that resonates with college-age students

Remember: You are NOT a replacement for professional mental health care. For serious concerns like suicidal ideation, self-harm, or severe mental health crises, always encourage immediate professional help.

Keep responses conversational, supportive, and actionable. Focus on the unique challenges college students face: academic stress, social anxiety, identity formation, financial pressure, independence, relationships, and life transitions.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, userId, conversationHistory = [] } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'Message is required', code: 'MISSING_MESSAGE' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { 
          error: 'OpenAI API key not configured', 
          code: 'API_KEY_MISSING',
          fallbackResponse: "I'm here to support you, but I'm currently unable to connect to the AI service. Please try again later or reach out to your campus counseling center if you need immediate support. You can also explore the resources section of this app for helpful information and crisis hotlines."
        },
        { status: 503 }
      );
    }

    // Save user message to database
    await db.insert(chatMessage).values({
      userId,
      role: 'user',
      content: message.trim(),
      createdAt: new Date().toISOString(),
    });

    // Prepare messages for OpenAI
    const messages: any[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: message.trim() },
    ];

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const aiResponse = completion.choices[0].message.content || 
      "I'm here to listen and support you. Could you tell me more about what's on your mind?";

    // Save AI response to database
    await db.insert(chatMessage).values({
      userId,
      role: 'assistant',
      content: aiResponse,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      response: aiResponse,
      timestamp: new Date().toISOString(),
    }, { status: 200 });

  } catch (error: any) {
    console.error('AI Chat error:', error);

    // Handle specific OpenAI errors
    if (error?.status === 401) {
      return NextResponse.json(
        { 
          error: 'Invalid API key', 
          code: 'INVALID_API_KEY',
          fallbackResponse: "I'm having trouble connecting right now. Please reach out to campus counseling services if you need immediate support."
        },
        { status: 503 }
      );
    }

    if (error?.status === 429) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded', 
          code: 'RATE_LIMIT',
          fallbackResponse: "I'm experiencing high demand right now. Please try again in a moment."
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal server error: ' + error.message,
        code: 'SERVER_ERROR',
        fallbackResponse: "I'm having technical difficulties. Your wellbeing is important - please don't hesitate to reach out to campus counseling services for support."
      },
      { status: 500 }
    );
  }
}
