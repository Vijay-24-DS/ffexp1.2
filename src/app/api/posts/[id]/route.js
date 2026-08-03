import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';
import path from 'path';
import fs from 'fs';

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const posts = readData('posts');
    const postIndex = posts.findIndex(p => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const post = posts[postIndex];

    // Remove file if exists
    if (post.imageUrl) {
      const filename = path.basename(post.imageUrl);
      const filepath = path.join(process.cwd(), 'public/uploads', filename);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }

    // Remove post
    posts.splice(postIndex, 1);
    writeData('posts', posts);

    return NextResponse.json({ message: 'Post deleted' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
