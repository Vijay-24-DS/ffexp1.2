import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  try {
    const notifications = readData('notifications');
    const userNotifications = notifications.filter(n => n.userId === userId).reverse();
    return NextResponse.json(userNotifications);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, type, fromUser, postId, text } = body;

    // Don't notify yourself
    if (userId === fromUser) {
       return NextResponse.json({ success: true, ignored: true });
    }

    const notifications = readData('notifications');
    const newNotification = {
      id: Date.now().toString(),
      userId,
      type,
      fromUser,
      postId,
      text,
      createdAt: new Date().toISOString()
    };

    notifications.push(newNotification);
    writeData('notifications', notifications);

    return NextResponse.json(newNotification, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
  }
}
