
// src/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { userAgent } from 'next/server'

export function middleware(req: NextRequest) {
  const ua = userAgent(req)
  const deviceType = ua.device.type ?? 'desktop'
  
  // Safely access geolocation data
  const country = req.nextUrl.searchParams.get('country') ?? 'US'
  const hour = new Date().getUTCHours()

  // Attach lightweight context for downstream handlers
  const res = NextResponse.next()
  res.headers.set('x-device-type', deviceType)
  res.headers.set('x-geo-country', country)
  res.headers.set('x-hour', String(hour))
  return res
}

export const config = { matcher: ['/r/:path*', '/mini/:path*'] }
