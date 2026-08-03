import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isArchived } = body;

    const stories = readData('stories');
    const storyIndex = stories.findIndex(s => s.id === id);

    if (storyIndex === -1) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    stories[storyIndex].isArchived = isArchived;
    writeData('stories', stories);

    return NextResponse.json({ message: 'Story archive status updated' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
