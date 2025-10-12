'use client';

import { useLocalization } from './LocalizationProvider';
import { useState, useEffect } from 'react';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
}

export function ResponsiveLayout({ children, sidebar, header, className = '' }: ResponsiveLayoutProps) {
  const { device, theme } = useLocalization();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isMobile = device === 'mobile';
  const isTablet = device === 'tablet';

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 ${className}`}>
      {/* Mobile Header */}
      {isMobile && header && (
        <div className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between p-4">
            {header}
            {sidebar && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex">
        {/* Sidebar */}
        {sidebar && (
          <>
            {/* Mobile Sidebar Overlay */}
            {isMobile && sidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            {/* Sidebar Content */}
            <div className={`
              ${isMobile 
                ? `fixed left-0 top-0 h-full w-80 z-50 transform transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                  }`
                : isTablet 
                  ? 'w-64 flex-shrink-0'
                  : 'w-72 flex-shrink-0'
              }
              bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-r border-gray-200 dark:border-gray-800
            `}>
              {sidebar}
            </div>
          </>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen">
          {/* Desktop Header */}
          {!isMobile && header && (
            <div className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
              <div className="px-6 py-4">
                {header}
              </div>
            </div>
          )}
          
          {/* Content */}
          <main className={`
            flex-1 p-4 overflow-x-hidden bg-gradient-to-br from-gray-50/50 via-transparent to-gray-50/50 dark:from-gray-800/20 dark:via-transparent dark:to-gray-800/20
            ${isMobile ? 'pb-20' : isTablet ? 'p-6' : 'p-8'}
          `}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

// Device-aware card grid
export function ResponsiveGrid({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { device } = useLocalization();
  
  const gridCols = {
    mobile: 'grid-cols-1',
    tablet: 'grid-cols-2',
    desktop: 'grid-cols-3'
  }[device];

  return (
    <div className={`grid ${gridCols} gap-4 md:gap-6 ${className}`}>
      {children}
    </div>
  );
}

// Context-aware spacing
export function ContextSpacing({ children, size = 'md' }: { children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  const { device } = useLocalization();
  
  const spacing = {
    mobile: {
      sm: 'space-y-2',
      md: 'space-y-4',
      lg: 'space-y-6'
    },
    tablet: {
      sm: 'space-y-3',
      md: 'space-y-6',
      lg: 'space-y-8'
    },
    desktop: {
      sm: 'space-y-4',
      md: 'space-y-8',
      lg: 'space-y-12'
    }
  }[device][size];

  return (
    <div className={spacing}>
      {children}
    </div>
  );
}

// Device-aware typography
export function ResponsiveText({ 
  children, 
  variant = 'body',
  className = '' 
}: { 
  children: React.ReactNode; 
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption';
  className?: string;
}) {
  const { device } = useLocalization();
  
  const textSizes = {
    mobile: {
      h1: 'text-2xl font-bold',
      h2: 'text-xl font-semibold',
      h3: 'text-lg font-medium',
      body: 'text-sm',
      caption: 'text-xs'
    },
    tablet: {
      h1: 'text-3xl font-bold',
      h2: 'text-2xl font-semibold',
      h3: 'text-xl font-medium',
      body: 'text-base',
      caption: 'text-sm'
    },
    desktop: {
      h1: 'text-4xl font-bold',
      h2: 'text-3xl font-semibold',
      h3: 'text-2xl font-medium',
      body: 'text-base',
      caption: 'text-sm'
    }
  }[device][variant];

  const Element = variant.startsWith('h') ? variant as 'h1' | 'h2' | 'h3' : 'div';

  return (
    <Element className={`${textSizes} ${className}`}>
      {children}
    </Element>
  );
}

// Context-aware button sizes
export function ResponsiveButton({
  children,
  variant = 'primary',
  size = 'auto',
  onClick,
  disabled = false,
  className = ''
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'auto';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const { device, contextualTheme } = useLocalization();
  
  const autoSize = {
    mobile: 'md',
    tablet: 'md',
    desktop: 'lg'
  }[device];
  
  const actualSize = size === 'auto' ? autoSize : size;
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  }[actualSize];

  const variantClasses = {
    primary: `bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700`,
    secondary: `bg-white/80 text-gray-700 border border-gray-200 hover:bg-white`,
    ghost: `text-gray-600 hover:bg-gray-100`
  }[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${sizeClasses} ${variantClasses}
        rounded-xl font-medium transition-all duration-200
        ${device === 'mobile' ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'transform hover:scale-105 active:scale-95'}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

// Geo-aware content
export function GeoContent({ region, children }: { region: string; children: React.ReactNode }) {
  const { region: currentRegion } = useLocalization();
  
  if (region === 'all' || region === currentRegion) {
    return <>{children}</>;
  }
  
  return null;
}

// Time-aware greeting
export function TimeGreeting({ className = '' }: { className?: string }) {
  const { t, language } = useLocalization();
  const [greeting, setGreeting] = useState('');
  const [timeEmoji, setTimeEmoji] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      setGreeting(t('time.morning'));
      setTimeEmoji('🌅');
    } else if (hour >= 12 && hour < 17) {
      setGreeting(t('time.afternoon'));
      setTimeEmoji('☀️');
    } else {
      setGreeting(t('time.evening'));
      setTimeEmoji('🌙');
    }
  }, [t]);

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <span className="text-2xl">{timeEmoji}</span>
      <span className="text-lg font-medium text-gray-700">{greeting}</span>
    </div>
  );
}

// Campus-specific features for Bangladesh
export function CampusFeatures() {
  const { region, t } = useLocalization();
  
  if (region !== 'BD') return null;

  const campusStats = [
    { name: 'BUET', users: 1247, growth: '+12%' },
    { name: 'DU', users: 856, growth: '+8%' },
    { name: 'NSU', users: 432, growth: '+15%' },
    { name: 'BRAC', users: 389, growth: '+9%' }
  ];

  return (
    <div className="bg-gradient-to-br from-green-50 to-red-50 rounded-2xl p-6 border border-green-200">
      <div className="flex items-center space-x-2 mb-4">
        <span className="text-2xl">🏫</span>
        <h3 className="text-lg font-semibold text-green-800">Campus Activity</h3>
      </div>
      
      <div className="space-y-3">
        {campusStats.map((campus, index) => (
          <div key={campus.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium text-gray-800">{campus.name}</span>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">{campus.users}</div>
              <div className="text-xs text-green-600">{campus.growth}</div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-green-200">
        <button className="w-full py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors">
          🇧🇩 Join Campus Network
        </button>
      </div>
    </div>
  );
}

// Device capability detection
export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    touchscreen: false,
    camera: false,
    geolocation: false,
    notifications: false,
    clipboard: false
  });

  useEffect(() => {
    setCapabilities({
      touchscreen: 'ontouchstart' in window,
      camera: navigator.mediaDevices && 'getUserMedia' in navigator.mediaDevices,
      geolocation: 'geolocation' in navigator,
      notifications: 'Notification' in window,
      clipboard: navigator.clipboard && 'writeText' in navigator.clipboard
    });
  }, []);

  return capabilities;
}