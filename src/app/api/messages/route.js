import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  try {
    const messages = readData('messages');
    const userMessages = messages.filter(m => m.senderId === userId || m.receiverId === userId);
    return NextResponse.json(userMessages);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { senderId, receiverId, text } = body;

    if (!senderId || !receiverId || !text) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const messages = readData('messages');
    const newMessage = {
      id: Date.now().toString(),
      senderId,
      receiverId,
      text,
      createdAt: new Date().toISOString()
    };

    messages.push(newMessage);
    writeData('messages', messages);

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create message' }, { status: 500 });
  }
}
