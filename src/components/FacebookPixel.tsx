'use client';

import { useEffect } from 'react';
import Script from 'next/script';

interface FacebookPixelProps {
  pixelId: string;
}

declare global {
  interface Window {
    fbq: any;
  }
}

export function FacebookPixel({ pixelId }: FacebookPixelProps) {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.fbq) {
      // Track page view
      window.fbq('track', 'PageView');
    }
  }, []);

  return (
    <>
      <Script
        id="facebook-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}

// Utility functions for tracking specific events
export const trackFacebookEvent = (eventName: string, parameters?: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', eventName, parameters);
  }
};

export const trackLinkClick = (linkUrl: string, linkType: 'smart_link' | 'qr_code' | 'dynamic_link') => {
  trackFacebookEvent('ViewContent', {
    content_type: linkType,
    content_ids: [linkUrl],
    value: 1,
    currency: 'USD'
  });
};

export const trackLinkCreation = (linkType: string) => {
  trackFacebookEvent('CompleteRegistration', {
    content_name: `Link Created - ${linkType}`,
    value: 1,
    currency: 'USD'
  });
};

export const trackAnalyticsView = () => {
  trackFacebookEvent('Search', {
    search_string: 'analytics_dashboard'
  });
};