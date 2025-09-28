import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, position, context } = body;

    // Forward to FastAPI backend
    const response = await fetch('http://localhost:8000/api/completion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        position,
        context,
      }),
    });

    if (!response.ok) {
      throw new Error('Backend request failed');
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Completion API error:', error);
    return NextResponse.json(
      { suggestion: "" },
      { status: 500 }
    );
  }
}