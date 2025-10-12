'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { TimeGreeting } from './ResponsiveComponents';

// Analytics tracking
const trackNavClick = (linkName: string, href: string) => {
  if (typeof window !== 'undefined') {
    // Track navigation clicks for SEO analytics
    try {
      if (window.gtag) {
        window.gtag('event', 'navigation_click', {
          event_category: 'Navigation',
          event_label: linkName,
          link_url: href,
        });
      }
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }
};

interface NavigationItem {
  name: string;
  href: string;
  description?: string;
  badge?: string;
  icon?: string;
  featured?: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    name: 'Features',
    href: '/features',
    description: 'All platform capabilities',
    icon: '✨'
  },
  {
    name: 'Dynamic Links',
    href: '/dynamic-link-builder', 
    description: 'AI-powered context-aware links',
    icon: '🔗',
    badge: 'Popular',
    featured: true
  },
  {
    name: 'AI Analytics',
    href: '/ai-powered-link-analytics',
    description: 'Smart tracking & insights',
    icon: '📊',
    badge: 'New',
    featured: true
  },
  {
    name: 'QR Generator',
    href: '/qr-code-link-generator',
    description: 'Smart QR codes with analytics',
    icon: '📱'
  },
  {
    name: 'Blog',
    href: '/blog',
    description: 'Tips & industry insights',
    icon: '📚'
  },
  {
    name: 'Pricing',
    href: '/pricing',
    description: 'Simple, transparent pricing',
    icon: '💳'
  }
];

const solutionsMenu: NavigationItem[] = [
  {
    name: 'Context-Aware Management',
    href: '/context-aware-link-management',
    description: 'Intelligent link behavior based on user context',
    icon: '🎯'
  },
  {
    name: 'Smart URL Tracking',
    href: '/smart-url-tracking-tool', 
    description: 'Advanced analytics for URL performance',
    icon: '📈'
  },
  {
    name: 'Branded Platform',
    href: '/branded-short-link-platform',
    description: 'Custom branded short links at scale',
    icon: '🏷️'
  },
  {
    name: 'Ephemeral Links',
    href: '/ephemeral-link-creator',
    description: 'Time-limited links for campaigns',
    icon: '⏰'
  },
  {
    name: 'Campaign Builder',
    href: '/micro-campaign-link-builder',
    description: 'Build micro-campaigns with smart links',
    icon: '🚀'
  },
  {
    name: 'AI Context Detection',
    href: '/ai-context-detection-links',
    description: 'Automatic content and context analysis',
    icon: '🤖'
  }
];

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSolutionsOpen, setIsSolutionsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/' && pathname === '/') return true;
    if (href !== '/' && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center space-x-3 group"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold text-lg">UL</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                Universal Link
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                Smart Links Platform
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {/* Solutions Dropdown */}
            <div className="relative group">
              <button
                className="flex items-center px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                onMouseEnter={() => setIsSolutionsOpen(true)}
                onMouseLeave={() => setIsSolutionsOpen(false)}
              >
                Solutions
                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Solutions Mega Menu */}
              <div 
                className={`absolute top-full left-0 w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 transition-all duration-200 ${
                  isSolutionsOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-2'
                }`}
                onMouseEnter={() => setIsSolutionsOpen(true)}
                onMouseLeave={() => setIsSolutionsOpen(false)}
              >
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      AI-Powered Solutions
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Advanced link management tools powered by artificial intelligence
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {solutionsMenu.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-start p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                        onClick={() => {
                          setIsSolutionsOpen(false);
                          trackNavClick(item.name, item.href);
                        }}
                      >
                        <div className="text-2xl mr-3 group-hover:scale-110 transition-transform">
                          {item.icon}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {item.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Navigation Items */}
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center px-4 py-2 font-medium transition-all duration-200 rounded-lg ${
                  isActive(item.href)
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {item.icon && <span className="mr-2">{item.icon}</span>}
                {item.name}
                {item.badge && (
                  <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                    item.badge === 'New' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            <TimeGreeting className="hidden xl:flex" />
            <ThemeToggle />
            
            <Link 
              href="/dashboard"
              className="hidden md:flex items-center px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white font-medium transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span className="mr-2">📊</span>
              Dashboard
            </Link>
            
            <Link
              href="/create"
              className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <span className="mr-2">🔗</span>
              <span className="hidden sm:inline">Create Link</span>
              <span className="sm:hidden">Create</span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden transition-all duration-300 ${
          isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
        }`}>
          <div className="py-4 space-y-2 border-t border-gray-200 dark:border-gray-700">
            {/* Featured Solutions */}
            <div className="mb-4">
              <div className="px-4 py-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                AI Solutions
              </div>
              {solutionsMenu.slice(0, 3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center px-4 py-3 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="mr-3 text-xl">{item.icon}</span>
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{item.description}</div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Main Navigation */}
            <div className="mb-4">
              <div className="px-4 py-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Platform
              </div>
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-4 py-3 font-medium transition-colors ${
                    isActive(item.href)
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                      : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.icon && <span className="mr-3 text-xl">{item.icon}</span>}
                  <div>
                    <div>{item.name}</div>
                    {item.description && (
                      <div className="text-sm text-gray-500 dark:text-gray-400">{item.description}</div>
                    )}
                  </div>
                  {item.badge && (
                    <span className={`ml-auto px-2 py-1 text-xs font-medium rounded-full ${
                      item.badge === 'New' 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Mobile Actions */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <Link
                href="/dashboard"
                className="flex items-center px-4 py-3 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="mr-3 text-xl">📊</span>
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}