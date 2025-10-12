const REDIS_URL = process.env.REDIS_URL;
let rateLimitStore: Map<string, { count: number; resetAt: number }> = new Map();

// Rate limit configuration
const WINDOW_SIZE_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 60; // 60 requests per minute

export async function rateLimit(key: string) {
  // Use in-memory store if Redis not configured
  if (!REDIS_URL) {
    return memoryRateLimit(key);
  }

  // TODO: Implement Redis-based rate limiting when Redis is configured
  return memoryRateLimit(key);
}

function memoryRateLimit(key: string) {
  const now = Date.now();
  const windowData = rateLimitStore.get(key);

  // Clean up expired windows
  if (windowData && now > windowData.resetAt) {
    rateLimitStore.delete(key);
  }

  // Create new window if none exists
  if (!rateLimitStore.has(key)) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + WINDOW_SIZE_MS
    });
    return { success: true, remaining: MAX_REQUESTS - 1 };
  }

  // Update existing window
  const data = rateLimitStore.get(key)!;
  if (data.count >= MAX_REQUESTS) {
    return { 
      success: false, 
      remaining: 0,
      resetAt: data.resetAt 
    };
  }

  // Increment counter
  data.count++;
  rateLimitStore.set(key, data);

  return { 
    success: true, 
    remaining: MAX_REQUESTS - data.count 
  };
}

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now > data.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, WINDOW_SIZE_MS);