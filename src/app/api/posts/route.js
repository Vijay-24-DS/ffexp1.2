import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';
import path from 'path';
import fs from 'fs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const archived = searchParams.get('archived') === 'true';

  const posts = readData('posts');
  const filteredPosts = posts.filter(p => !!p.isArchived === archived);
  return NextResponse.json(filteredPosts);
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const caption = formData.get('caption');
    const userId = formData.get('userId');

    if (!file || !userId) {
      return NextResponse.json({ error: 'File and userId are required' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const filename = `post-${Date.now()}-${userId}${ext}`;
    const filepath = path.join(process.cwd(), 'public/uploads', filename);
    fs.writeFileSync(filepath, buffer);

    const imageUrl = `/uploads/${filename}`;

    const newPost = {
      id: Date.now().toString(),
      userId,
      imageUrl,
      caption: caption || '',
      likes: 0,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };

    const posts = readData('posts');
    posts.unshift(newPost);
    writeData('posts', posts);

    return NextResponse.json({ post: newPost, message: 'Post created' }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
