'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { ChevronDown, Menu, X, Zap, BarChart3, QrCode, BookOpen, CreditCard, Sparkles } from 'lucide-react';

// Analytics tracking
const trackNavClick = (linkName: string, href: string) => {
  if (typeof window !== 'undefined') {
    try {
      // @ts-ignore
      if (window.gtag) {
        // @ts-ignore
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
  icon?: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}

const mainNavItems: NavigationItem[] = [
  { name: 'Features', href: '/features', icon: Sparkles },
  { name: 'Analytics', href: '/ai-powered-link-analytics', icon: BarChart3, badge: 'AI' },
  { name: 'QR Codes', href: '/qr-code-link-generator', icon: QrCode },
  { name: 'Blog', href: '/blog', icon: BookOpen },
  { name: 'Pricing', href: '/pricing', icon: CreditCard }
];

const solutionsMenu: NavigationItem[] = [
  {
    name: 'Dynamic Link Builder',
    href: '/dynamic-link-builder',
    description: 'AI-powered context-aware links'
  },
  {
    name: 'Smart URL Tracking',
    href: '/smart-url-tracking-tool',
    description: 'Advanced analytics & insights'
  },
  {
    name: 'Context Management',
    href: '/context-aware-link-management',
    description: 'Intelligent link behavior'
  },
  {
    name: 'Branded Platform',
    href: '/branded-short-link-platform',
    description: 'Custom branded links at scale'
  },
  {
    name: 'Campaign Builder',
    href: '/micro-campaign-link-builder',
    description: 'Build micro-campaigns'
  },
  {
    name: 'AI Detection',
    href: '/ai-context-detection-links',
    description: 'Automatic content analysis'
  }
];

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSolutionsOpen, setIsSolutionsOpen] = useState(false);
  const pathname = usePathname();
  // Mounted guard to avoid hydration mismatches between SSR and CSR
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (href: string) => {
    if (!mounted) return false; // do not compute active on server
    if (href === '/' && pathname === '/') return true;
    if (href !== '/' && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200/20 dark:border-gray-700/20 shadow-sm">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 p-2 bg-white dark:bg-gray-800 text-sm rounded shadow">Skip to main content</a>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Tagline */}
          <Link 
            href="/" 
            className="flex items-center space-x-2 group"
            onClick={() => trackNavClick('Logo', '/')}
          >
            <div className="relative">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-md">
                <Zap className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                Universal Link
              </div>
              <div className="text-[11px] text-blue-500 dark:text-blue-400 font-medium tracking-wide mt-0.5">
                Smart Links Platform
              </div>
            </div>
          </Link>

          {/* Divider for clarity */}
          <div className="hidden md:block h-8 w-px bg-gradient-to-b from-gray-200/60 to-gray-300/0 dark:from-gray-700/60 dark:to-gray-800/0 mx-4" />

          {/* Desktop Navigation - Enhanced */}
          <nav className="hidden md:flex items-center space-x-1">
            {/* Solutions Dropdown - Enhanced */}
            <div className="relative">
              <button
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onMouseEnter={() => setIsSolutionsOpen(true)}
                onMouseLeave={() => setIsSolutionsOpen(false)}
                onFocus={() => setIsSolutionsOpen(true)}
                onBlur={() => setIsSolutionsOpen(false)}
                aria-haspopup="menu"
                aria-expanded={isSolutionsOpen}
                aria-controls="solutions-menu"
              >
                Solutions
                <ChevronDown className="ml-1 w-3 h-3" aria-hidden />
              </button>

              {/* Enhanced Solutions Menu */}
              <div 
                className={`absolute top-full left-0 mt-1 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 transition-all duration-200 ${
                  isSolutionsOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                }`}
                id="solutions-menu"
                role="menu"
                onMouseEnter={() => setIsSolutionsOpen(true)}
                onMouseLeave={() => setIsSolutionsOpen(false)}
              >
                <div className="p-4">
                  <div className="grid grid-cols-1 gap-1">
                    {solutionsMenu.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="p-3 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
                        onClick={() => {
                          setIsSolutionsOpen(false);
                          trackNavClick(item.name, item.href);
                        }}
                        role="menuitem"
                        aria-label={`${item.name} - ${item.description}`}
                      >
                        <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {item.description}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Navigation - Enhanced */}
            {mainNavItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium transition-colors rounded-lg ${
                    isActive(item.href)
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 shadow-sm'
                      : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                  onClick={() => trackNavClick(item.name, item.href)}
                >
                  {IconComponent && <IconComponent className="w-4 h-4 mr-1.5" />}
                  {item.name}
                  {item.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions - Enhanced */}
          <div className="flex items-center space-x-3">
            <ThemeToggle />
            <Link 
              href="/dashboard"
              className="hidden sm:flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors rounded-lg"
              onClick={() => trackNavClick('Dashboard', '/dashboard')}
            >
              <BarChart3 className="w-4 h-4 mr-1.5" />
              Dashboard
            </Link>
            <Link
              href="/create"
              className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 via-purple-500 to-blue-600 text-white text-sm font-medium rounded-lg shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200 animate-gradient-x"
              style={{ backgroundSize: '200% 200%' }}
              onClick={() => trackNavClick('Create Link', '/create')}
            >
              <Zap className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Create</span>
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Enhanced transitions and spacing */}
        <div className={`md:hidden transition-all duration-500 ease-in-out ${
          isMenuOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0 overflow-hidden'
        }`}>
          <div className="pt-4 space-y-2 border-t border-gray-200 dark:border-gray-700">
            {/* Mobile Solutions */}
            <div className="space-y-1">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                Solutions
              </div>
              {solutionsMenu.slice(0, 3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
            {/* Mobile Main Nav */}
            <div className="space-y-1 pt-2">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                Platform
              </div>
              {mainNavItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center px-3 py-2 text-sm rounded transition-colors ${
                      isActive(item.href)
                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 shadow-sm'
                        : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {IconComponent && <IconComponent className="w-4 h-4 mr-3" />}
                    {item.name}
                    {item.badge && (
                      <span className="ml-auto px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/dashboard"
                className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors sm:hidden rounded"
                onClick={() => setIsMenuOpen(false)}
              >
                <BarChart3 className="w-4 h-4 mr-3" />
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}