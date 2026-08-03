import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, text } = body;

    if (!userId || !text) {
      return NextResponse.json({ error: 'Missing userId or text' }, { status: 400 });
    }

    const posts = readData('posts');
    const postIndex = posts.findIndex(p => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const newComment = {
      id: Date.now().toString(),
      userId,
      text,
      createdAt: new Date().toISOString()
    };

    if (!posts[postIndex].comments) {
      posts[postIndex].comments = [];
    }

    posts[postIndex].comments.push(newComment);
    writeData('posts', posts);

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
