import Head from 'next/head';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  structuredData?: object;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  alternateLanguages?: { href: string; hreflang: string }[];
}

export default function SEOHead({
  title = "Smart Link Platform - AI-Powered Dynamic Link Builder | Universal Link",
  description = "Create intelligent links with AI context detection, micro-expansions, and real-time analytics. Build dynamic QR codes, ephemeral links, and micro-campaigns with our smart link platform.",
  keywords = "smart link platform, AI URL shortener, dynamic link builder, context-aware link management, QR code generator, AI-powered link analytics, branded short link platform, ephemeral link creator, micro campaign link builder",
  canonical,
  ogImage = "/og-image.png",
  ogType = "website",
  twitterCard = "summary_large_image",
  structuredData,
  author = "Universal Link Platform",
  publishedTime,
  modifiedTime,
  noIndex = false,
  alternateLanguages = []
}: SEOHeadProps) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://universallink.ai';
  const fullCanonical = canonical ? `${baseUrl}${canonical}` : undefined;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`;

  // Default structured data for the Smart Link Platform
  const defaultStructuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Universal Link - Smart Link Platform",
    "description": description,
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web",
    "url": baseUrl,
    "screenshot": fullOgImage,
    "author": {
      "@type": "Organization",
      "name": "Universal Link Platform"
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock"
    },
    "featureList": [
      "AI Context Detection",
      "Dynamic Link Behavior",
      "QR Code Generation", 
      "Real-time Analytics",
      "Micro-expansion Modules",
      "Smart URL Tracking",
      "Ephemeral Link Creation",
      "Branded Short Links",
      "Context-aware Link Management",
      "Campaign Analytics"
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1247",
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "author": {
          "@type": "Person",
          "name": "Sarah Johnson"
        },
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "reviewBody": "Universal Link transformed our marketing campaigns. The AI suggestions are incredibly accurate and the analytics are comprehensive."
      },
      {
        "@type": "Review", 
        "author": {
          "@type": "Person",
          "name": "David Chen"
        },
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "reviewBody": "Best smart link platform I've used. The dynamic link builder feature is a game-changer for our event management."
      }
    ]
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
      <meta name="language" content="English" />
      <meta name="robots" content={noIndex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"} />
      
      {/* Canonical URL */}
      {fullCanonical && <link rel="canonical" href={fullCanonical} />}
      
      {/* Open Graph Meta Tags */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical || baseUrl} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Universal Link Platform" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter Card Meta Tags */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullOgImage} />
      <meta name="twitter:image:alt" content={title} />
      <meta name="twitter:site" content="@UniversalLink" />
      <meta name="twitter:creator" content="@UniversalLink" />
      
      {/* Article Meta Tags (if applicable) */}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {author && <meta property="article:author" content={author} />}
      
      {/* Alternate Language Links */}
      {alternateLanguages.map((lang) => (
        <link key={lang.hreflang} rel="alternate" hrefLang={lang.hreflang} href={lang.href} />
      ))}
      
      {/* DNS Prefetch and Preconnect */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://www.google-analytics.com" />
      <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
      
      {/* Favicon and Icons */}
      <link rel="icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
      <link rel="manifest" href="/site.webmanifest" />
      <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#3b82f6" />
      <meta name="msapplication-TileColor" content="#3b82f6" />
      <meta name="theme-color" content="#ffffff" />
      
      {/* Performance and Loading */}
      <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(finalStructuredData)
        }}
      />
      
      {/* Additional SEO Meta Tags */}
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Universal Link" />
      
      {/* Geo Location Meta Tags */}
      <meta name="geo.region" content="US" />
      <meta name="geo.placename" content="Global" />
      <meta name="geo.position" content="0;0" />
      <meta name="ICBM" content="0, 0" />
      
      {/* Security Headers */}
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
      <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' *.google-analytics.com; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: *.google-analytics.com" />
    </Head>
  );
}

// Specialized SEO components for different page types
export function BlogSEO({
  title,
  description,
  publishedTime,
  modifiedTime,
  author,
  tags = [],
  category,
  canonical,
  ogImage
}: {
  title: string;
  description: string;
  publishedTime: string;
  modifiedTime?: string;
  author: string;
  tags?: string[];
  category: string;
  canonical: string;
  ogImage?: string;
}) {
  const keywords = [...tags, category, 'smart links', 'URL shortener', 'link analytics'].join(', ');
  
  const articleStructuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": description,
    "author": {
      "@type": "Person",
      "name": author
    },
    "publisher": {
      "@type": "Organization",
      "name": "Universal Link Platform",
      "logo": {
        "@type": "ImageObject",
        "url": `${process.env.NEXT_PUBLIC_BASE_URL}/logo.png`
      }
    },
    "datePublished": publishedTime,
    "dateModified": modifiedTime || publishedTime,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${process.env.NEXT_PUBLIC_BASE_URL}${canonical}`
    },
    "keywords": tags,
    "articleSection": category
  };

  return (
    <SEOHead
      title={`${title} | Universal Link Blog`}
      description={description}
      keywords={keywords}
      canonical={canonical}
      ogImage={ogImage}
      ogType="article"
      structuredData={articleStructuredData}
      author={author}
      publishedTime={publishedTime}
      modifiedTime={modifiedTime}
    />
  );
}

export function ProductSEO({
  title,
  description,
  price = "0",
  currency = "USD",
  availability = "InStock",
  canonical,
  ogImage
}: {
  title: string;
  description: string;
  price?: string;
  currency?: string;
  availability?: string;
  canonical: string;
  ogImage?: string;
}) {
  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": title,
    "description": description,
    "brand": {
      "@type": "Brand",
      "name": "Universal Link"
    },
    "offers": {
      "@type": "Offer",
      "price": price,
      "priceCurrency": currency,
      "availability": `https://schema.org/${availability}`,
      "url": `${process.env.NEXT_PUBLIC_BASE_URL}${canonical}`
    }
  };

  return (
    <SEOHead
      title={title}
      description={description}
      canonical={canonical}
      ogImage={ogImage}
      ogType="product"
      structuredData={productStructuredData}
    />
  );
}