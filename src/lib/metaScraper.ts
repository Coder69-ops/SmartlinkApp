import { URL } from 'url';
import { JSDOM } from 'jsdom';

export interface Metadata {
  title: string;
  description: string;
  image: string;
  type: string;
  provider: string;
  author: string;
  duration: string;
  price: string;
  currency: string;
}

export async function scrapeMetadata(url: string): Promise<Metadata> {
  const defaultMetadata: Metadata = {
    title: '',
    description: '',
    image: '',
    type: '',
    provider: '',
    author: '',
    duration: '',
    price: '',
    currency: ''
  };

  try {
    // Parse and validate URL
    const parsedUrl = new URL(url);
    
    // Handle known platforms differently
    if (parsedUrl.hostname.includes('youtube.com')) {
      return await scrapeYouTube(url, parsedUrl);
    }

    // General scraping
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; UniversalLinkBot/1.0; +https://universallink.dev/bot)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Cache-Control': 'no-cache'
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      console.warn(`Failed to fetch ${url}: ${response.status}`);
      return getBasicMetadata(url, parsedUrl);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return getBasicMetadata(url, parsedUrl);
    }

    const html = await response.text();
    return extractMetadata(html, url, parsedUrl);
  } catch (error) {
    console.error('Error scraping metadata:', error);
    // Return basic metadata instead of empty object
    return getBasicMetadata(url);
  }
}

async function scrapeYouTube(url: string, parsedUrl: URL): Promise<Metadata> {
  const videoId = parsedUrl.searchParams.get('v');
  if (!videoId) {
    return getBasicMetadata(url, parsedUrl);
  }

  try {
    const response = await fetch(`https://www.youtube.com/oembed?url=${url}&format=json`);
    if (!response.ok) {
      return getBasicMetadata(url, parsedUrl);
    }

    const data = await response.json();
    return {
      title: data.title || '',
      description: '',
      image: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      type: 'video',
      provider: 'YouTube',
      author: data.author_name || '',
      duration: '',
      price: '',
      currency: ''
    };
  } catch {
    return getBasicMetadata(url, parsedUrl);
  }
}

function getBasicMetadata(url: string, parsedUrl?: URL): Metadata {
  try {
    const urlObj = parsedUrl || new URL(url);
    return {
      title: urlObj.hostname,
      description: url,
      image: `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${url}&size=128`,
      type: 'url',
      provider: urlObj.hostname.replace(/^www\./, ''),
      author: '',
      duration: '',
      price: '',
      currency: ''
    };
  } catch {
    return {
      title: url,
      description: '',
      image: '',
      type: 'url',
      provider: '',
      author: '',
      duration: '',
      price: '',
      currency: ''
    };
  }
}

function extractMetadata(html: string, url: string, parsedUrl: URL): Metadata {
  // Use jsdom to parse HTML
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const getMetaContent = (name: string): string => {
    const element = doc.querySelector(`meta[property="${name}"], meta[name="${name}"]`);
    return element?.getAttribute('content') || '';
  };

  return {
    title: getMetaContent('og:title') || 
           getMetaContent('twitter:title') || 
           doc.title || 
           parsedUrl.hostname,
    description: getMetaContent('og:description') || 
                getMetaContent('twitter:description') || 
                getMetaContent('description') || '',
    image: getMetaContent('og:image') || 
           getMetaContent('twitter:image') || '',
    type: getMetaContent('og:type') || 'website',
    provider: getMetaContent('og:site_name') || 
              parsedUrl.hostname.replace(/^www\./, ''),
    author: getMetaContent('author') || '',
    duration: getMetaContent('video:duration') || '',
    price: getMetaContent('product:price:amount') || '',
    currency: getMetaContent('product:price:currency') || ''
  };
}