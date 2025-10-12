import { NextResponse } from 'next/server';

// Define your static pages
const staticPages = [
  {
    url: '/',
    changeFreq: 'weekly',
    priority: 1.0,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/dashboard',
    changeFreq: 'weekly', 
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/create',
    changeFreq: 'monthly',
    priority: 0.9,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/analytics',
    changeFreq: 'weekly',
    priority: 0.7,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/features',
    changeFreq: 'monthly',
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/pricing',
    changeFreq: 'monthly',
    priority: 0.7,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/blog',
    changeFreq: 'weekly',
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/docs',
    changeFreq: 'monthly',
    priority: 0.6,
    lastMod: new Date().toISOString().split('T')[0]
  },
  // SEO Landing Pages for Primary Keywords
  {
    url: '/dynamic-link-builder',
    changeFreq: 'monthly',
    priority: 0.9,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/ai-powered-link-analytics',
    changeFreq: 'monthly',
    priority: 0.9,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/context-aware-link-management',
    changeFreq: 'monthly',
    priority: 0.9,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/smart-url-tracking-tool',
    changeFreq: 'monthly',
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/branded-short-link-platform',
    changeFreq: 'monthly',
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/qr-code-link-generator',
    changeFreq: 'monthly',
    priority: 0.8,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/ephemeral-link-creator',
    changeFreq: 'monthly',
    priority: 0.7,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/micro-campaign-link-builder',
    changeFreq: 'monthly',
    priority: 0.7,
    lastMod: new Date().toISOString().split('T')[0]
  },
  {
    url: '/ai-context-detection-links',
    changeFreq: 'monthly',
    priority: 0.7,
    lastMod: new Date().toISOString().split('T')[0]
  }
];

// Function to get dynamic blog posts (you'll need to implement this based on your blog structure)
async function getBlogPosts() {
  // This is a placeholder - you'll need to implement based on your blog system
  // For now, returning example blog posts for SEO keywords
  return [
    {
      slug: 'complete-guide-dynamic-link-building',
      lastMod: '2024-12-10',
      changeFreq: 'monthly',
      priority: 0.8
    },
    {
      slug: 'ai-context-detection-transforms-url-management',
      lastMod: '2024-12-09',
      changeFreq: 'monthly', 
      priority: 0.8
    },
    {
      slug: 'qr-code-generator-best-practices-2025',
      lastMod: '2024-12-08',
      changeFreq: 'monthly',
      priority: 0.7
    },
    {
      slug: 'smart-url-tracking-beyond-basic-analytics',
      lastMod: '2024-12-07',
      changeFreq: 'monthly',
      priority: 0.7
    },
    {
      slug: 'creating-ephemeral-links-drive-urgency',
      lastMod: '2024-12-06',
      changeFreq: 'monthly',
      priority: 0.6
    },
    {
      slug: 'context-aware-link-management-strategies',
      lastMod: '2024-12-05',
      changeFreq: 'monthly',
      priority: 0.6
    },
    {
      slug: 'building-micro-campaigns-that-convert',
      lastMod: '2024-12-04',
      changeFreq: 'monthly',
      priority: 0.6
    },
    {
      slug: 'ai-powered-link-analytics-what-to-track',
      lastMod: '2024-12-03',
      changeFreq: 'monthly',
      priority: 0.6
    }
  ];
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://universallink.ai';
  
  try {
    // Get dynamic blog posts
    const blogPosts = await getBlogPosts();
    const dynamicPages = blogPosts.map(post => ({
      url: `/blog/${post.slug}`,
      changeFreq: post.changeFreq,
      priority: post.priority,
      lastMod: post.lastMod
    }));

    // Combine static and dynamic pages
    const allPages = [...staticPages, ...dynamicPages];

    // Generate XML sitemap with hreflang support
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${allPages.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${page.lastMod}</lastmod>
    <changefreq>${page.changeFreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}${page.url}" />
    <xhtml:link rel="alternate" hreflang="bn-BD" href="${baseUrl}/bn${page.url}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${page.url}" />
  </url>`).join('\n')}
</urlset>`;

    return new NextResponse(sitemap, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400', // 24 hours
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}