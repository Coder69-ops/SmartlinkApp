// src/app/api/files/route.ts
// Minimal upload stub that returns a fake signed URL and a public URL
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { filename, mime } = await req.json();
    if (!filename) return NextResponse.json({ error: 'filename required' }, { status: 400 });

    const fakeKey = `uploads/${Date.now()}-${encodeURIComponent(filename)}`;
    const signedUrl = `https://example-bucket.local/${fakeKey}?signature=fake`;
    const publicUrl = `https://example-bucket.local/${fakeKey}`;

    return NextResponse.json({ key: fakeKey, signedUrl, publicUrl, mime: mime || 'application/octet-stream' });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
