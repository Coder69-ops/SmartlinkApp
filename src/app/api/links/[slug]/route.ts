// src/app/api/links/[slug]/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Link } from '@/models';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  await dbConnect();
  try {
    const { slug } = await params;
    const link = await Link.findOne({ slug });
    if (!link) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(link);
  } catch (error) {
    console.error('Error fetching link:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  await dbConnect();
  try {
    const { slug } = await params;
    const body = await req.json();
    const allowed = ['target', 'meta', 'rules', 'expansions', 'status'];
    const update: any = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }
    const link = await Link.findOneAndUpdate({ slug }, update, { new: true });
    if (!link) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(link);
  } catch (error) {
    console.error('Error updating link:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
