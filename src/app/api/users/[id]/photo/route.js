import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/db';
import path from 'path';
import fs from 'fs';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }

    const users = readData('users');
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const filename = `profile-${id}-${Date.now()}${ext}`;
    const filepath = path.join(process.cwd(), 'public/uploads', filename);
    fs.writeFileSync(filepath, buffer);

    const imageUrl = `/uploads/${filename}`;

    // Delete old profile pic if exists and not default
    if (users[userIndex].profilePic) {
      try {
        const oldFilename = path.basename(users[userIndex].profilePic);
        const oldFilepath = path.join(process.cwd(), 'public/uploads', oldFilename);
        if (fs.existsSync(oldFilepath)) {
          fs.unlinkSync(oldFilepath);
        }
      } catch (e) {
        console.error("Error deleting old profile pic", e);
      }
    }

    users[userIndex].profilePic = imageUrl;
    writeData('users', users);

    return NextResponse.json({ profilePic: imageUrl, message: 'Profile photo updated' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
