'use client';

// Google Analytics 4 Configuration
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

// Initialize Google Analytics
export const initGA = () => {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) return;

  // Load Google Analytics script
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script1);

  const script2 = document.createElement('script');
  script2.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_MEASUREMENT_ID}', {
      page_title: document.title,
      page_location: window.location.href,
      custom_map: {
        'custom_parameter_1': 'keyword',
        'custom_parameter_2': 'conversion_type',
        'custom_parameter_3': 'page_type'
      }
    });
  `;
  document.head.appendChild(script2);
};

// Track page views
export const trackPageView = (url: string, title?: string) => {
  if (typeof window === 'undefined' || !window.gtag) return;

  window.gtag('config', GA_MEASUREMENT_ID, {
    page_path: url,
    page_title: title || document.title,
  });
};

// SEO-specific event tracking
export const trackSEOEvent = (eventName: string, parameters: {
  keyword?: string;
  page_type?: string;
  conversion_type?: string;
  value?: number;
  [key: string]: any;
}) => {
  if (typeof window === 'undefined' || !window.gtag) return;

  window.gtag('event', eventName, {
    event_category: 'SEO',
    event_label: parameters.keyword || 'unknown',
    custom_parameter_1: parameters.keyword,
    custom_parameter_2: parameters.conversion_type,
    custom_parameter_3: parameters.page_type,
    value: parameters.value || 1,
    ...parameters,
  });

  // Also send to our custom analytics endpoint
  fetch('/api/analytics/seo-events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      event: eventName,
      timestamp: new Date().toISOString(),
      page: window.location.pathname,
      referrer: document.referrer,
      user_agent: navigator.userAgent,
      ...parameters,
    }),
  }).catch(console.error);
};

// Track keyword-specific conversions
export const trackKeywordConversion = (
  keyword: string, 
  conversionType: 'signup' | 'link_creation' | 'dashboard_view' | 'feature_usage' | 'blog_read',
  value?: number
) => {
  trackSEOEvent('keyword_conversion', {
    keyword,
    conversion_type: conversionType,
    page_type: getPageType(),
    value,
  });
};

// Track smart link creation (primary conversion)
export const trackLinkCreation = (linkData: {
  hasQR?: boolean;
  hasExpansions?: boolean;
  keyword?: string;
  source?: string;
}) => {
  trackSEOEvent('smart_link_created', {
    conversion_type: 'link_creation',
    keyword: linkData.keyword || extractKeywordFromPage(),
    has_qr: linkData.hasQR,
    has_expansions: linkData.hasExpansions,
    source: linkData.source || 'organic',
    value: 1,
  });
};

// Track feature usage for different keywords
export const trackFeatureUsage = (feature: string, keyword?: string) => {
  trackSEOEvent('feature_usage', {
    feature_name: feature,
    keyword: keyword || extractKeywordFromPage(),
    conversion_type: 'feature_usage',
    page_type: getPageType(),
  });
};

// Track blog engagement
export const trackBlogEngagement = (action: 'read' | 'share' | 'subscribe', data: {
  post_title?: string;
  category?: string;
  tags?: string[];
  read_time?: number;
}) => {
  trackSEOEvent('blog_engagement', {
    engagement_type: action,
    conversion_type: 'blog_read',
    post_title: data.post_title,
    category: data.category,
    tags: data.tags?.join(','),
    read_time: data.read_time,
    keyword: extractKeywordFromContent(data.post_title || ''),
  });
};

// Track search queries
export const trackSearch = (query: string, results_count: number) => {
  trackSEOEvent('site_search', {
    search_term: query,
    results_count,
    conversion_type: 'search',
    keyword: query,
  });
};

// Track CTA clicks with keyword context
export const trackCTAClick = (ctaText: string, targetUrl: string, keyword?: string) => {
  trackSEOEvent('cta_click', {
    cta_text: ctaText,
    target_url: targetUrl,
    keyword: keyword || extractKeywordFromPage(),
    conversion_type: 'cta_click',
    page_type: getPageType(),
  });
};

// Track user journey through keyword-focused pages
export const trackUserJourney = (step: string, keyword?: string) => {
  trackSEOEvent('user_journey', {
    journey_step: step,
    keyword: keyword || extractKeywordFromPage(),
    page_type: getPageType(),
    session_id: getSessionId(),
  });
};

// Utility functions
const getPageType = (): string => {
  const path = window.location.pathname;
  if (path === '/') return 'homepage';
  if (path.startsWith('/blog')) return 'blog';
  if (path.startsWith('/dashboard')) return 'dashboard';
  if (path.startsWith('/create')) return 'create';
  if (path.startsWith('/analytics')) return 'analytics';
  if (path.includes('dynamic-link-builder')) return 'landing_page';
  if (path.includes('ai-powered-link-analytics')) return 'landing_page';
  if (path.includes('context-aware-link-management')) return 'landing_page';
  return 'other';
};

const extractKeywordFromPage = (): string => {
  const path = window.location.pathname;
  const title = document.title.toLowerCase();
  
  // Map of paths/titles to primary keywords
  const keywordMap: { [key: string]: string } = {
    '/dynamic-link-builder': 'dynamic link builder',
    '/ai-powered-link-analytics': 'AI-powered link analytics',
    '/context-aware-link-management': 'context-aware link management',
    '/smart-url-tracking-tool': 'smart URL tracking tool',
    '/branded-short-link-platform': 'branded short link platform',
    '/qr-code-link-generator': 'QR code link generator',
    '/ephemeral-link-creator': 'ephemeral link creator',
    '/micro-campaign-link-builder': 'micro campaign link builder',
    '/ai-context-detection-links': 'AI context detection links',
  };

  // Check path first
  for (const [pathPattern, keyword] of Object.entries(keywordMap)) {
    if (path.includes(pathPattern)) return keyword;
  }

  // Check title for keywords
  for (const keyword of Object.values(keywordMap)) {
    if (title.includes(keyword.toLowerCase())) return keyword;
  }

  return 'generic';
};

const extractKeywordFromContent = (content: string): string => {
  const keywords = [
    'dynamic link builder',
    'AI-powered link analytics',
    'context-aware link management',
    'smart URL tracking tool',
    'branded short link platform',
    'QR code link generator',
    'ephemeral link creator',
    'micro campaign link builder',
    'AI context detection links',
  ];

  const lowerContent = content.toLowerCase();
  for (const keyword of keywords) {
    if (lowerContent.includes(keyword.toLowerCase())) {
      return keyword;
    }
  }
  
  return 'content_generic';
};

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('seo_session_id');
  if (!sessionId) {
    sessionId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    sessionStorage.setItem('seo_session_id', sessionId);
  }
  return sessionId;
};

// Scroll tracking for content engagement
export const initScrollTracking = () => {
  if (typeof window === 'undefined') return;

  let scrollDepths = [25, 50, 75, 90];
  let trackedDepths: number[] = [];

  const trackScrollDepth = () => {
    const scrollPercent = Math.round(
      (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
    );

    scrollDepths.forEach(depth => {
      if (scrollPercent >= depth && !trackedDepths.includes(depth)) {
        trackedDepths.push(depth);
        trackSEOEvent('scroll_depth', {
          scroll_depth: depth,
          page_type: getPageType(),
          keyword: extractKeywordFromPage(),
        });
      }
    });
  };

  let ticking = false;
  const scrollHandler = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        trackScrollDepth();
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', scrollHandler, { passive: true });
  
  return () => {
    window.removeEventListener('scroll', scrollHandler);
  };
};

// Time on page tracking
export const initTimeTracking = () => {
  if (typeof window === 'undefined') return;

  const startTime = Date.now();
  const keyword = extractKeywordFromPage();
  const pageType = getPageType();

  const trackTimeOnPage = () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    
    if (timeSpent > 10) { // Only track if user spent more than 10 seconds
      trackSEOEvent('time_on_page', {
        time_spent: timeSpent,
        page_type: pageType,
        keyword: keyword,
      });
    }
  };

  // Track on page unload
  window.addEventListener('beforeunload', trackTimeOnPage);
  
  // Track on visibility change (tab switching)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      trackTimeOnPage();
    }
  });

  return () => {
    window.removeEventListener('beforeunload', trackTimeOnPage);
  };
};

// Initialize all tracking
export const initSEOTracking = () => {
  if (typeof window === 'undefined') return;

  initGA();
  
  // Track initial page view
  trackPageView(window.location.pathname + window.location.search);
  
  // Initialize engagement tracking
  const cleanupScroll = initScrollTracking();
  const cleanupTime = initTimeTracking();
  
  // Track user journey start
  trackUserJourney('page_load');

  return () => {
    cleanupScroll?.();
    cleanupTime?.();
  };
};