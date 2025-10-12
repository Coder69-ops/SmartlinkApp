import { z } from 'zod';

const envSchema = z.object({
  // Database
  MONGODB_URI: z.string().min(1),
  
  // App config
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_BASE_URL: z.string().url().default('http://localhost:3000'),
  
  // Redis (optional)
  REDIS_URL: z.string().optional(),
  
  // File storage (optional)
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  
  // AI services (optional)
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  
  // Analytics (optional)
  ANALYTICS_TOKEN: z.string().optional(),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional(),
  
  // Social & Tracking (optional)
  NEXT_PUBLIC_FACEBOOK_PIXEL_ID: z.string().optional(),
  FACEBOOK_APP_ID: z.string().optional(),
  
  // SEO Verification (optional)
  GOOGLE_SITE_VERIFICATION: z.string().optional(),
  BING_SITE_VERIFICATION: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.issues
        .filter((e) => e.message === 'Required')
        .map((e) => e.path.join('.'))
        .join(', ');
      
      throw new Error(
        `❌ Invalid environment variables: ${missingVars}\n` +
        'Please check your .env file and ensure all required variables are set.'
      );
    }
    throw error;
  }
}

export const env = validateEnv();