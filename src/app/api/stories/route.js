import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';
import path from 'path';
import fs from 'fs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const archived = searchParams.get('archived') === 'true';

  const stories = readData('stories');
  const now = new Date();
  const validStories = stories.filter(s => {
    if (!!s.isArchived !== archived) return false;
    // Expire unarchived stories after 24 hours, but keep archived ones regardless
    if (archived) return true;
    
    const storyDate = new Date(s.createdAt);
    const diffHours = (now - storyDate) / (1000 * 60 * 60);
    return diffHours < 24;
  });
  return NextResponse.json(validStories);
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const userId = formData.get('userId');

    if (!file || !userId) {
      return NextResponse.json({ error: 'File and userId are required' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const filename = `story-${Date.now()}-${userId}${ext}`;
    const filepath = path.join(process.cwd(), 'public/uploads', filename);
    fs.writeFileSync(filepath, buffer);

    const imageUrl = `/uploads/${filename}`;

    const newStory = {
      id: Date.now().toString(),
      userId,
      imageUrl,
      isArchived: false,
      createdAt: new Date().toISOString(),
    };

    const stories = readData('stories');
    stories.unshift(newStory);
    writeData('stories', stories);

    return NextResponse.json({ story: newStory, message: 'Story created' }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
