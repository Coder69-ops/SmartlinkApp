// src/app/api/ai/suggest/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Link } from '@/models';
import { detectContentType } from '@/lib/link';

export async function GET(req: Request) {
  await dbConnect();
  const url = new URL(req.url);
  const slug = url.searchParams.get('slug');
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 });

  const link = await Link.findOne({ slug });
  if (!link) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const detection = detectContentType(link.target, link.meta || {});
  // Add a couple dynamic suggestions based on naive traffic skew signals
  const suggestions = new Set<string>(detection.suggestedExpansions);
  if (link.clickCount > 20) suggestions.add('affiliate-consent');
  if ((link.meta?.title || '').toLowerCase().includes('deal')) suggestions.add('affiliate-consent');

  return NextResponse.json({
    slug,
    type: detection.type,
    suggestedExpansions: Array.from(suggestions)
  });
}
