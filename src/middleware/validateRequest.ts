import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { rateLimit } from './rateLimit';

interface ValidationOptions {
  rateLimit?: boolean;
  requiredBody?: string[];
  requiredQuery?: string[];
}

export async function validateRequest(
  req: NextRequest,
  options: ValidationOptions = {}
) {
  // Rate limiting
  if (options.rateLimit) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 
               req.headers.get('x-real-ip') || 
               'anonymous';
    const rateLimitResult = await rateLimit(ip);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }
  }

  // Required body fields
  if (options.requiredBody?.length && req.method !== 'GET') {
    try {
      const clonedReq = req.clone();
      const body = await clonedReq.json();
      const missing = options.requiredBody.filter(field => !body[field]);
      
      if (missing.length) {
        return NextResponse.json(
          { error: `Missing required fields: ${missing.join(', ')}` },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      );
    }
  }

  // Required query parameters
  if (options.requiredQuery?.length) {
    const url = new URL(req.url);
    const missing = options.requiredQuery.filter(param => !url.searchParams.get(param));
    
    if (missing.length) {
      return NextResponse.json(
        { error: `Missing required query parameters: ${missing.join(', ')}` },
        { status: 400 }
      );
    }
  }

  // Request passed validation
  return null;
}