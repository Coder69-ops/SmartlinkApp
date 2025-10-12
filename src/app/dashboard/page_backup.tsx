'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import SmartLinkCard from '@/components/SmartLinkCard';
import FloatingNav from '@/components/FloatingNav';
import AnalyticsChart from '@/components/AnalyticsChart';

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
}

interface AnalyticsData {
  totalClicks: number;
  uniqueClicks: number;
  clicksByCountry: Record<string, number>;
  clicksByDevice: Record<string, number>;
}

export default function Dashboard() {
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLink, setSelectedLink] = useState<LinkData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showProfile, setShowProfile] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await fetch('/api/links');
      const data = await response.json();
      setLinks(data.links || []);
    } catch (error) {
      console.error('Error fetching links:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (slug: string) => {
    try {
      const response = await fetch(`/api/analytics/${slug}?range=7d`);
      const data = await response.json();
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleLinkClick = (link: LinkData) => {
    setSelectedLink(link);
    fetchAnalytics(link.slug);
  };

  const handleUpdateExpansions = async (linkId: string, expansions: Record<string, { enabled: boolean; config?: any }>) => {
    const link = links.find(l => l._id === linkId);
    if (!link) return;

    try {
      const response = await fetch(`/api/links/${link.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expansions })
      });

      if (response.ok) {
        const updated = await response.json();
        setLinks(prev => prev.map(l => l._id === linkId ? { ...l, expansions: updated.expansions } : l));
        if (selectedLink?._id === linkId) {
          setSelectedLink(prev => prev ? { ...prev, expansions: updated.expansions } : null);
        }
      }
    } catch (error) {
      console.error('Error updating expansions:', error);
    }
  };

  const filteredLinks = links.filter(link => {
    const matchesFilter = filter === 'all' || 
      (filter === 'active' && link.status === 'active') ||
      (filter === 'expired' && link.status === 'expired') ||
      (filter === 'event' && link.targetType === 'event') ||
      (filter === 'url' && link.targetType === 'url');
    
    const matchesSearch = !searchQuery || 
      link.meta?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.slug.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Mock context and team data
  const mockContext = {
    device: 'desktop' as const,
    country: 'BD',
    hour: new Date().getHours(),
    timezone: 'Asia/Dhaka'
  };

  const mockTeamStats = {
    totalLinks: links.length,
    totalClicks: links.reduce((sum, link) => sum + link.clickCount, 0),
    activeMembers: 3,
    planType: 'free' as const
  };

  const mockUser = {
    name: 'Ahmed Rahman',
    email: 'ahmed@university.edu.bd',
    avatar: undefined
  };

  // Generate mock sparkline data for cards
  const generateSparklineData = (clickCount: number) => {
    return Array.from({ length: 7 }, (_, i) => 
      Math.floor(Math.random() * (clickCount / 3)) + Math.floor(clickCount / 7)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your smart links...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Floating Navigation */}
      <FloatingNav
        user={mockUser}
        context={mockContext}
        teamStats={mockTeamStats}
        onProfileClick={() => setShowProfile(true)}
        onUpgradeClick={() => setShowUpgrade(true)}
      />

      {/* Main Content */}
      <div className="pt-24 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with filters */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Smart Links</h1>
                <p className="text-gray-600">Manage and analyze your intelligent links</p>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Search */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search links..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                  />
                  <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Filter */}
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                >
                  <option value="all">All Links</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="event">Events</option>
                  <option value="url">URLs</option>
                </select>

                {/* View Mode */}
                <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white/80 backdrop-blur-sm">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-3 py-2 text-sm transition-colors ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-transparent text-gray-700 hover:bg-gray-100'}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-2 text-sm transition-colors ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-transparent text-gray-700 hover:bg-gray-100'}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                </div>

                {/* Create Link */}
                <Link
                  href="/"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg"
                >
                  + Create Link
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Links Grid */}
            <div className="lg:col-span-2">
              {filteredLinks.length === 0 ? (
                <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
                  <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <h3 className="mt-4 text-xl font-medium text-gray-900">No links found</h3>
                  <p className="mt-2 text-gray-500">
                    {searchQuery || filter !== 'all' 
                      ? 'Try adjusting your search or filter criteria' 
                      : 'Get started by creating your first smart link'
                    }
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/"
                      className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg transition-all duration-200"
                    >
                      Create Your First Link
                    </Link>
                  </div>
                </div>
              ) : (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-4'}>
                  {filteredLinks.map((link) => (
                    <SmartLinkCard
                      key={link._id}
                      link={link}
                      isSelected={selectedLink?._id === link._id}
                      onSelect={handleLinkClick}
                      onUpdateExpansions={handleUpdateExpansions}
                      sparklineData={generateSparklineData(link.clickCount)}
                      className={viewMode === 'list' ? 'max-w-none' : ''}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Analytics Panel */}
            <div className="space-y-6">
              {selectedLink ? (
                <>
                  {/* Quick Stats */}
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
                      <span className="text-sm text-gray-500">Last 7 days</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                        <div className="text-2xl font-bold text-blue-600">{selectedLink.clickCount}</div>
                        <div className="text-sm text-blue-700">Total Clicks</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                        <div className="text-2xl font-bold text-green-600">
                          {analytics?.uniqueClicks || Math.floor(selectedLink.clickCount * 0.8)}
                        </div>
                        <div className="text-sm text-green-700">Unique Visitors</div>
                      </div>
                    </div>

                    {/* Sparkline Chart */}
                    <div className="mt-6">
                      <AnalyticsChart
                        title=""
                        data={generateSparklineData(selectedLink.clickCount).map((value, index) => ({
                          label: `Day ${index + 1}`,
                          value
                        }))}
                        type="sparkline"
                        showTooltip={false}
                      />
                    </div>
                  </div>

                  {/* Detailed Analytics */}
                  {analytics && (
                    <>
                      {/* Country Distribution */}
                      {Object.keys(analytics.clicksByCountry).length > 0 && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6">
                          <AnalyticsChart
                            title="Clicks by Country"
                            data={Object.entries(analytics.clicksByCountry).map(([country, clicks]) => ({
                              label: country,
                              value: clicks
                            }))}
                            type="pie"
                            height={200}
                          />
                        </div>
                      )}

                      {/* Device Distribution */}
                      {Object.keys(analytics.clicksByDevice).length > 0 && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6">
                          <AnalyticsChart
                            title="Device Types"
                            data={Object.entries(analytics.clicksByDevice).map(([device, clicks]) => ({
                              label: device.charAt(0).toUpperCase() + device.slice(1),
                              value: clicks
                            }))}
                            type="bar"
                            height={150}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Link Details */}
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Link Details</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Title</label>
                        <p className="text-sm text-gray-900 break-words">
                          {selectedLink.meta?.title || 'Untitled Link'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Target URL</label>
                        <p className="text-sm text-gray-900 break-all">{selectedLink.target}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Short URL</label>
                        <div className="flex items-center space-x-2">
                          <p className="text-sm text-gray-900 break-all flex-1">
                            {window.location.origin}/r/{selectedLink.slug}
                          </p>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/r/${selectedLink.slug}`);
                            }}
                            className="p-1 text-blue-600 hover:text-blue-700 transition-colors"
                            title="Copy to clipboard"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Link</h3>
                  <p className="text-gray-500">Choose a link from the grid to view detailed analytics and insights.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Profile Settings</h3>
              <button
                onClick={() => setShowProfile(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">{mockUser.name.charAt(0)}</span>
              </div>
              <h4 className="text-lg font-medium">{mockUser.name}</h4>
              <p className="text-gray-500">{mockUser.email}</p>
              <p className="text-sm text-gray-400 mt-2">University Student • Bangladesh</p>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      {showUpgrade && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Upgrade to Pro</h3>
              <button
                onClick={() => setShowUpgrade(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">{<Icon name='Zap' decorative />}</span>
              </div>
              <h4 className="text-lg font-medium mb-2">Unlock Advanced Features</h4>
              <ul className="text-left space-y-2 mb-6">
                <li className="flex items-center text-sm">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Unlimited smart links
                </li>
                <li className="flex items-center text-sm">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Advanced analytics & insights
                </li>
                <li className="flex items-center text-sm">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Custom branding & domains
                </li>
                <li className="flex items-center text-sm">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Team collaboration tools
                </li>
              </ul>
              <button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-3 px-6 rounded-lg font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200">
                Upgrade Now - $9/month
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}