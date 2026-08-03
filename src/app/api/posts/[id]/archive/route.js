import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isArchived } = body;

    const posts = readData('posts');
    const postIndex = posts.findIndex(p => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    posts[postIndex].isArchived = isArchived;
    writeData('posts', posts);

    return NextResponse.json({ message: 'Post archive status updated' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
