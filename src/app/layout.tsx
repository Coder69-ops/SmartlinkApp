import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Poppins } from "next/font/google";
import "./globals.css";
import { LocalizationProvider } from "@/components/LocalizationProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { ToastProvider } from "@/components/ui/Toast";
import { FacebookPixel } from "@/components/FacebookPixel";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: 'swap',
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: 'swap',
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://universallink.ai';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Smart Link Platform – AI Dynamic Link Builder",
    template: "%s | Universal Link Platform"
  },
  description: "Create smart links with AI context, dynamic behavior, QR codes, and real-time analytics.",
  keywords: [
    // Primary focus keywords (Tier 1)
    "dynamic link builder",
    "AI-powered link analytics", 
    "context-aware link management",
    // Tier 2 strategic keywords
    "smart URL tracking tool",
    "branded short link platform",
    "QR code link generator",
    // Tier 3 blue ocean opportunities
    "ephemeral link creator",
    "micro campaign link builder", 
    "AI context detection links",
    // Supporting keywords
    "smart link platform",
    "intelligent URL shortener",
    "link analytics dashboard",
    "real-time link tracking",
    "AI URL management",
    "context-aware URLs",
    "dynamic QR codes",
    "smart link campaigns",
    "link performance analytics",
    "URL expansion modules"
  ],
  authors: [{ name: "Universal Link Platform", url: baseUrl }],
  creator: "Universal Link Platform",
  publisher: "Universal Link Platform",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  category: 'technology',
  classification: 'Business Application',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: baseUrl,
    siteName: 'Universal Link Platform',
    title: 'Smart Link Platform – AI Dynamic Link Builder',
    description: 'Create smart links with AI context, dynamic behavior, QR codes, and real-time analytics.',
    images: [
      {
        url: `${baseUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'Universal Link - Smart Link Platform',
        type: 'image/png',
      },
      {
        url: `${baseUrl}/og-image-square.png`,
        width: 800,
        height: 800,
        alt: 'Universal Link - Smart Link Platform',
        type: 'image/png',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@UniversalLink',
    creator: '@UniversalLink',
    title: 'Smart Link Platform – AI Dynamic Link Builder',
    description: 'Create smart links with AI context, dynamic behavior, QR codes, and real-time analytics.',
    images: [`${baseUrl}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#3b82f6' },
    ],
  },
  manifest: '/site.webmanifest',
  alternates: {
    canonical: baseUrl,
    languages: {
      'en': baseUrl,
      'bn-BD': `${baseUrl}/bn`,
      'x-default': baseUrl,
    },
    types: {
      'application/rss+xml': `${baseUrl}/feed.xml`,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: {
      'msvalidate.01': process.env.BING_SITE_VERIFICATION || '',
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Universal Link',
  },
  applicationName: 'Universal Link Platform',
  appLinks: {
    web: {
      url: baseUrl,
      should_fallback: true,
    },
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#111827" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Critical resource hints for mobile performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Conditional DNS prefetch for analytics */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        )}
        
        {/* Optimized Bengali font loading - async */}
        <link 
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
        
        {/* Social media integrations (conditional) */}
        {process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID && (
          <link rel="preconnect" href="https://connect.facebook.net" />
        )}
        
        {/* Structured Data for Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Universal Link Platform",
              "alternateName": "Universal Link",
              "url": baseUrl,
              "logo": `${baseUrl}/logo.png`,
              "sameAs": [
                "https://twitter.com/UniversalLink",
                "https://linkedin.com/company/universal-link-platform",
                "https://github.com/universallink"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "customer service",
                "areaServed": "Worldwide",
                "availableLanguage": ["English", "Bengali"]
              },
              "description": "Leading smart link platform providing AI-powered dynamic link building, context-aware link management, and comprehensive analytics.",
              "foundingDate": "2024",
              "industry": "Software",
              "numberOfEmployees": "10-50",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "US"
              }
            })
          }}
        />
  {/* Google AdSense: async client script - set NEXT_PUBLIC_ADSENSE_CLIENT in env to override */}
  <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-6259536428730275'}`} crossOrigin="anonymous"></script>
        
        {/* WebSite Structured Data for Search Box */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "Universal Link Platform",
              "url": baseUrl,
              "potentialAction": {
                "@type": "SearchAction",
                "target": {
                  "@type": "EntryPoint",
                  "urlTemplate": `${baseUrl}/search?q={search_term_string}`
                },
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />
        
        {/* Breadcrumb Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {
                  "@type": "ListItem",
                  "position": 1,
                  "name": "Home",
                  "item": baseUrl
                }
              ]
            })
          }}
        />
      </head>
      <body suppressHydrationWarning className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
        <ThemeProvider>
          <ToastProvider>
            <LocalizationProvider>
              <TooltipProvider>
                {children}
              </TooltipProvider>
            </LocalizationProvider>
          </ToastProvider>
        </ThemeProvider>
        
        {/* Conditional Facebook Pixel */}
        {process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID && (
          <FacebookPixel pixelId={process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID} />
        )}
      </body>
    </html>
  );
}

