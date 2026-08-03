import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { id: targetUserId } = await params;
    const body = await request.json();
    const { currentUserId } = body;

    if (!currentUserId || !targetUserId) {
      return NextResponse.json({ error: 'Missing user IDs' }, { status: 400 });
    }

    if (currentUserId === targetUserId) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 });
    }

    const users = readData('users');
    const targetUserIndex = users.findIndex(u => u.id === targetUserId || u.username === targetUserId);
    const currentUserIndex = users.findIndex(u => u.id === currentUserId || u.username === currentUserId);

    if (targetUserIndex === -1 || currentUserIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const targetUser = users[targetUserIndex];
    const currentUser = users[currentUserIndex];

    if (!targetUser.followers) targetUser.followers = [];
    if (!currentUser.following) currentUser.following = [];

    const isFollowing = targetUser.followers.includes(currentUser.username);

    if (isFollowing) {
      // Unfollow
      targetUser.followers = targetUser.followers.filter(username => username !== currentUser.username);
      currentUser.following = currentUser.following.filter(username => username !== targetUser.username);
    } else {
      // Follow
      targetUser.followers.push(currentUser.username);
      currentUser.following.push(targetUser.username);
      
      // Also add a notification
      const notifications = readData('notifications');
      notifications.push({
        id: Date.now().toString(),
        userId: targetUser.username,
        type: 'follow',
        fromUser: currentUser.username,
        createdAt: new Date().toISOString()
      });
      writeData('notifications', notifications);
    }

    users[targetUserIndex] = targetUser;
    users[currentUserIndex] = currentUser;
    writeData('users', users);

    return NextResponse.json({ 
      isFollowing: !isFollowing,
      followersCount: targetUser.followers.length
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
