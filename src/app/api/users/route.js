import { NextResponse } from 'next/server';
import { readData } from '@/lib/db';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  
  try {
    const users = readData('users');
    let results = users.map(u => {
      const { password, ...rest } = u;
      return rest;
    });

    if (q) {
      const lowerQ = q.toLowerCase();
      results = results.filter(u => 
        u.username?.toLowerCase().includes(lowerQ) || 
        u.fullName?.toLowerCase().includes(lowerQ)
      );
    }

    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
