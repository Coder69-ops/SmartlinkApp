'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import SmartLinkCard from '@/components/SmartLinkCard';
import FloatingNav from '@/components/FloatingNav';
import AnalyticsChart from '@/components/AnalyticsChart';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import DashboardOverview from '@/components/DashboardOverview';
import TotalClicksAnalytics from '@/components/TotalClicksAnalytics';
import ExpansionWidget from '@/components/ExpansionWidget';
import GrowthFeatures from '@/components/GrowthFeatures';
import { ThemeSelector } from '@/components/LocalizationProvider';
import { 
  ResponsiveLayout, 
  ResponsiveGrid, 
  ResponsiveText, 
  ResponsiveButton, 
  TimeGreeting, 
  CampusFeatures,
  ContextSpacing
} from '@/components/ResponsiveComponents';
import { useLocalization } from '@/components/LocalizationProvider';

interface LinkData {
  _id: string;
  slug: string;
  target: string;
  targetType: string;
  meta?: {
    title?: string;
    image?: string;
    description?: string;
  };
  qr?: {
    svgUrl?: string;
    pngUrl?: string;
  };
  clickCount: number;
  status: string;
  createdAt: string;
  expansions?: Record<string, { enabled: boolean; config?: any }>;
  suggestedExpansions?: string[];
  sparklineData?: number[];
}

interface AnalyticsData {
  totalClicks: number;
  uniqueClicks: number;
  clicksByCountry: Record<string, number>;
  clicksByDevice: Record<string, number>;
}

export default function Dashboard() {
  const { t, device, theme, region } = useLocalization();
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLink, setSelectedLink] = useState<LinkData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showProfile, setShowProfile] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchLinks();
    // Refresh analytics every 30 seconds
    const interval = setInterval(fetchLinks, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await fetch('/api/links');
      if (response.ok) {
        const data = await response.json();
        // Handle both mock data and real API response
        const linksArray = data.links || data;
        const links = Array.isArray(linksArray) ? linksArray : [];
        
        // Fetch sparkline data for each link
        const linksWithSparklines = await Promise.all(
          links.map(async (link: LinkData) => {
            try {
              const analyticsRes = await fetch(`/api/analytics/${link.slug}?range=7d`);
              if (analyticsRes.ok) {
                const analyticsData = await analyticsRes.json();
                const clicksByDate = analyticsData.analytics?.clicksByDate || {};
                const sparklineData = Object.values(clicksByDate).slice(-7) as number[];
                return { ...link, sparklineData };
              }
            } catch (err) {
              console.error(`Error fetching analytics for ${link.slug}:`, err);
            }
            // Generate mock sparkline if analytics fetch fails
            return { 
              ...link, 
              sparklineData: Array.from({ length: 7 }, () => Math.floor(Math.random() * 30) + 5)
            };
          })
        );
        
        setLinks(linksWithSparklines);
      }
    } catch (error) {
      console.error('Error fetching links:', error);
      // Fallback mock data for demo
      setLinks([
        {
          _id: '1',
          slug: 'demo-link',
          target: 'https://example.com',
          targetType: 'url',
          meta: {
            title: 'Demo Smart Link',
            description: 'A demonstration of smart link capabilities'
          },
          clickCount: 145,
          status: 'active',
          createdAt: new Date().toISOString(),
          expansions: {
            'affiliate-consent': { enabled: true },
            'poll': { enabled: false }
          },
          suggestedExpansions: ['event-rsvp', 'feedback-gate'],
          sparklineData: [12, 19, 15, 25, 22, 30, 28]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLink = async (linkId: string, updatedLink: Partial<LinkData>) => {
    try {
      const response = await fetch(`/api/links/${linkId}/update`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedLink),
      });

      if (response.ok) {
        const data = await response.json();
        setLinks(links.map(l => l._id === linkId ? { ...l, ...data.link } : l));
        // Show success toast or notification
        console.log('Link updated successfully');
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update link');
      }
    } catch (error) {
      console.error('Error updating link:', error);
      alert(error instanceof Error ? error.message : 'Failed to update link');
    }
  };

  const filteredLinks = links.filter(link => {
    const matchesFilter = filter === 'all' || link.status === filter;
    const matchesSearch = link.meta?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         link.slug.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Sidebar content
  const sidebar = (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">UL</span>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {t('dashboard.title')}
            </h3>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {[
            { id: 'dashboard', icon: '📊', label: t('dashboard.title') },
            { id: 'total-clicks', icon: '📈', label: t('analytics.totalClicks') },
            { id: 'analytics', icon: '📉', label: 'Link Analytics' },
            { id: 'growth', icon: '🚀', label: t('growth.leaderboard') },
            { id: 'settings', icon: '⚙️', label: t('profile.settings') }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200
                ${activeTab === item.id 
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="space-y-3">
            <ResponsiveButton 
              variant="primary" 
              className="w-full"
              onClick={() => {/* TODO: Open create modal */}}
            >
              ➕ {t('dashboard.create')}
            </ResponsiveButton>
            
            <button
              onClick={() => setShowThemeSelector(!showThemeSelector)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <span>{<Icon name='Palette' decorative />}</span>
              <span>Themes</span>
            </button>
          </div>
        </div>

        {/* Campus Features for Bangladesh */}
        {region === 'BD' && (
          <div className="mt-6">
            <CampusFeatures />
          </div>
        )}
      </nav>
    </div>
  );

  // Header content
  const header = (
    <div className="flex items-center justify-between bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
            <div className="flex items-center space-x-6">
        <TimeGreeting />
        
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder={t('dashboard.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-80 px-4 py-2 pl-10 bg-white dark:bg-gray-800 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
          <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <FloatingNav 
        context={{
          device: device,
          country: region === 'BD' ? 'Bangladesh' : 'Global',
          hour: new Date().getHours(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }}
        teamStats={{
          totalLinks: links.length,
          totalClicks: links.reduce((sum, link) => sum + link.clickCount, 0),
          activeMembers: 1247,
          planType: 'pro'
        }}
        onProfileClick={() => setShowProfile(true)}
        onUpgradeClick={() => setShowUpgrade(true)}
      />
    </div>
  );

  // Main content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'total-clicks':
        return (
          <ContextSpacing>
            <TotalClicksAnalytics />
          </ContextSpacing>
        );

      case 'analytics':
        return (
          <ContextSpacing>
            <AnalyticsDashboard selectedLink={selectedLink} />
          </ContextSpacing>
        );

      case 'growth':
        return (
          <ContextSpacing>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {t('growth.leaderboard')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Grow your reach and earn rewards
            </p>
            
            <GrowthFeatures 
              currentUser={{
                id: '1',
                name: 'Demo User',
                avatar: undefined
              }}
              onShare={(platform) => console.log('Sharing to:', platform)}
              onInvite={() => console.log('Opening invite modal')}
            />
          </ContextSpacing>
        );

      case 'settings':
        return (
          <ContextSpacing>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {t('profile.settings')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Customize your experience
            </p>
            
            <div className="max-w-2xl">
              <ThemeSelector />
            </div>
          </ContextSpacing>
        );

      default:
        return (
          <ContextSpacing>
            {/* Overview Stats */}
            <DashboardOverview />

            {/* Header */}
            <div className="flex items-center justify-between mt-8 mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {t('dashboard.title')}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {t('dashboard.subtitle')}
                </p>
              </div>

              {/* View Controls */}
              <div className="flex items-center space-x-4">
                {/* Filter */}
                <div className="flex bg-white dark:bg-gray-800 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 p-1">
                  {[
                    { value: 'all', label: t('dashboard.filter.all') },
                    { value: 'active', label: t('dashboard.filter.active') },
                    { value: 'expired', label: t('dashboard.filter.expired') }
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => setFilter(option.value)}
                      className={`
                        px-4 py-2 rounded-lg font-medium transition-all duration-200
                        ${filter === option.value 
                          ? 'bg-blue-500 text-white shadow-sm' 
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                        }
                      `}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                {/* View Mode */}
                <div className="flex bg-white dark:bg-gray-800 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Links */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : filteredLinks.length > 0 ? (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                  {filteredLinks.map((linkData) => (
                    <SmartLinkCard 
                      key={linkData._id} 
                      link={linkData}
                      isSelected={selectedLink?._id === linkData._id}
                      onSelect={setSelectedLink}
                      onUpdateExpansions={(linkId, expansions) => {
                        // Update the link expansions
                        setLinks(links.map(l => 
                          l._id === linkId ? { ...l, expansions } : l
                        ));
                      }}
                      onUpdate={handleUpdateLink}
                      sparklineData={linkData.sparklineData}
                      className={viewMode === 'list' ? 'flex-row' : ''}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">{<Icon name='Link' decorative />}</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {t('dashboard.noLinks')}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {t('dashboard.noLinksDescription')}
                </p>
                <ResponsiveButton variant="primary">
                  {t('dashboard.create')}
                </ResponsiveButton>
              </div>
            )}

            {/* Expansion Widgets */}
            {selectedLink && selectedLink.expansions && (
              <div className="mt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(selectedLink.expansions).map(([key, expansion]) => (
                    <ExpansionWidget 
                      key={key}
                      expansionKey={key as any}
                      isEnabled={expansion.enabled}
                      config={expansion.config}
                      onToggle={(enabled) => {
                        const updatedExpansions = {
                          ...selectedLink.expansions,
                          [key]: { ...expansion, enabled }
                        };
                        setLinks(links.map(l => 
                          l._id === selectedLink._id ? { ...l, expansions: updatedExpansions } : l
                        ));
                        setSelectedLink({ ...selectedLink, expansions: updatedExpansions });
                      }}
                      onConfigChange={(config) => {
                        const updatedExpansions = {
                          ...selectedLink.expansions,
                          [key]: { ...expansion, config }
                        };
                        setLinks(links.map(l => 
                          l._id === selectedLink._id ? { ...l, expansions: updatedExpansions } : l
                        ));
                        setSelectedLink({ ...selectedLink, expansions: updatedExpansions });
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </ContextSpacing>
        );
    }
  };

  return (
    <ResponsiveLayout
      sidebar={sidebar}
      header={header}
    >
      {renderContent()}

      {/* Theme Selector Modal */}
      {showThemeSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Customize Theme</h3>
              <button
                onClick={() => setShowThemeSelector(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <ThemeSelector />
            </div>
          </div>
        </div>
      )}
    </ResponsiveLayout>
  );
}