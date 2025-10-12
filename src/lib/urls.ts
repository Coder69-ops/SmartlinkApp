export function getEnvBaseUrlServer() {
  const vercel = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    vercel ||
    'http://localhost:3000'
  );
}

export function getEnvBaseUrlClient() {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
  }
  return getEnvBaseUrlServer();
}

export function getBaseUrlFromHeaders(headers?: Headers | Record<string, string> | null) {
  if (!headers) return getEnvBaseUrlServer();
  const get = (k: string) => (headers instanceof Headers ? headers.get(k) : (headers as any)[k]) || '';
  const host = get('x-forwarded-host') || get('host');
  const proto = get('x-forwarded-proto') || 'https';
  if (host) return `${proto}://${host}`;
  return getEnvBaseUrlServer();
}

export function buildShortUrl(slug: string, headers?: Headers | Record<string, string> | null) {
  const base = headers
    ? getBaseUrlFromHeaders(headers)
    : typeof window !== 'undefined'
    ? getEnvBaseUrlClient()
    : getEnvBaseUrlServer();
  return `${base.replace(/\/$/, '')}/r/${slug}`;
}
