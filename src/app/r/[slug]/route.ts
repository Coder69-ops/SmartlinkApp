
// app/r/[slug]/route.ts
import { NextResponse } from 'next/server'
import { getLinkBySlug, evaluateRules, applyExpansions, type LinkContext } from '@/lib/link'
import { recordClickAsync, checkRateLimit } from '@/lib/analytics'

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const startTime = Date.now();
  const url = new URL(req.url);
  
  // Build context from headers and request
  const deviceHeader = req.headers.get('x-device-type');
  const ctx: LinkContext = {
    device: (deviceHeader === 'mobile' || deviceHeader === 'desktop' || deviceHeader === 'tablet') ? deviceHeader : undefined,
    country: req.headers.get('x-geo-country') || undefined,
    hour: Number(req.headers.get('x-hour')) || new Date().getUTCHours(),
    ref: url.searchParams.get('ref') || req.headers.get('referer') || undefined,
    ua: req.headers.get('user-agent') || '',
    sessionId: url.searchParams.get('sid') || undefined
  };

  // Rate limiting check
  const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const rateLimit = await checkRateLimit(`clicks:${clientIP}`, 100, 60000); // 100 requests per minute
  
  if (!rateLimit.allowed) {
    const response = NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString());
    response.headers.set('X-RateLimit-Reset', new Date(rateLimit.resetTime).toISOString());
    return response;
  }

  // Get link
  const { slug } = await params;
  let link;
  
  try {
    link = await getLinkBySlug(slug);
  } catch (error) {
    console.error('Error fetching link:', error);
    
    // In development mode, check for common test slugs
    if (process.env.NODE_ENV === 'development') {
      // Handle demo/test links
      if (slug.startsWith('mock-') || slug === 'demo-link') {
        return NextResponse.redirect('https://example.com', 302);
      }
    }
    
    return NextResponse.redirect(new URL('/not-found', req.url));
  }
  
  if (!link) {
    try {
      await recordClickAsync({ 
        linkId: 'not-found', 
        ctx, 
        result: 'blocked',
        latencyMs: Date.now() - startTime 
      });
    } catch (error) {
      console.error('Error recording click:', error);
    }
    return NextResponse.redirect(new URL('/not-found', req.url));
  }

  // Evaluate rules
  const decision = evaluateRules(link, ctx);
  
  if (decision.blocked) {
    await recordClickAsync({ 
      linkId: link._id.toString(), 
      ctx, 
      result: 'blocked',
      latencyMs: Date.now() - startTime 
    });
    
    if (decision.reason === 'expired') {
      return NextResponse.redirect(new URL('/expired', req.url));
    } else {
      return NextResponse.redirect(new URL('/blocked', req.url));
    }
  }

  // Handle geo/device redirects
  if (decision.redirect) {
    await recordClickAsync({ 
      linkId: link._id.toString(), 
      ctx, 
      result: 'redirect',
      latencyMs: Date.now() - startTime 
    });
    
    try {
      const redirectTarget = new URL(decision.redirect);
      if (['http:', 'https:', 'mailto:', 'tel:'].includes(redirectTarget.protocol)) {
        return NextResponse.redirect(redirectTarget, 302);
      }
    } catch (error) {
      console.error('Invalid redirect URL:', decision.redirect);
    }
  }

  // Apply expansions
  const result = applyExpansions(link);
  
  // Determine result type for analytics
  const analyticsResult = result.contentType === 'redirect' ? 'redirect' : 'miniPage';
  
  // Record the click and increment counter
  try {
    await recordClickAsync({ 
      linkId: link._id.toString(), 
      ctx, 
      result: analyticsResult,
      latencyMs: Date.now() - startTime 
    });
  } catch (recordError) {
    console.error('Failed to record click:', recordError);
  }

  // Check if we need to show a mini page
  if (result.contentType !== 'redirect') {
    const miniUrl = new URL(`/mini/${slug}`, req.url);
    // Pass context as query parameters for the mini page
    if (ctx.sessionId) miniUrl.searchParams.set('sid', ctx.sessionId);
    if (ctx.ref) miniUrl.searchParams.set('ref', ctx.ref);
    return NextResponse.redirect(miniUrl, 307);
  }

  // Default redirect to target
  try {
    const target = new URL(link.target);
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(target.protocol)) {
      throw new Error('Invalid protocol');
    }
    
    // Add UTM parameters if this is a campaign link
    if (link.expansions?.['mini-campaign']?.enabled) {
      const campaign = link.expansions['mini-campaign'].config;
      if (campaign?.utmDefaults) {
        Object.entries(campaign.utmDefaults).forEach(([key, value]) => {
          if (value && !target.searchParams.has(key)) {
            target.searchParams.set(key, value as string);
          }
        });
      }
    }
    
    return NextResponse.redirect(target, 302);
  } catch (error) {
    console.error('Invalid target URL:', link.target);
    return NextResponse.redirect(new URL('/blocked', req.url));
  }
}
