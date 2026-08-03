import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const users = readData('users');
    const user = users.find(u => u.id === id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { fullName, bio, username } = body;

    const users = readData('users');
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if new username is taken
    if (username && username !== users[userIndex].username) {
      const taken = users.find(u => u.username === username);
      if (taken) {
        return NextResponse.json({ error: 'Username already taken' }, { status: 400 });
      }
      users[userIndex].username = username;
    }

    if (fullName !== undefined) users[userIndex].fullName = fullName;
    if (bio !== undefined) users[userIndex].bio = bio;

    writeData('users', users);

    const { password: _, ...userWithoutPassword } = users[userIndex];
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
