import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, identifier, password, fullName } = body; // identifier is email or phone

    if (!username || !identifier || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const users = readData('users');

    // Check if user already exists
    const existingUser = users.find(u => u.username === username || u.identifier === identifier);
    if (existingUser) {
      return NextResponse.json({ error: 'User with this username or email/phone already exists' }, { status: 400 });
    }

    const newUser = {
      id: Date.now().toString(),
      username,
      identifier,
      fullName: fullName || '',
      password, // In a real app, hash this!
      profilePic: null,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeData('users', users);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    return NextResponse.json({ user: userWithoutPassword, message: 'Registration successful' }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
