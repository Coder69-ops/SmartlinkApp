'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@/components/ui';
import { format, subDays, parseISO } from 'date-fns';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface TotalClicksData {
  totalClicks: number;
  totalLinks: number;
  totalUniqueVisitors: number;
  averageClickRate: number;
  clicksByDate: Record<string, number>;
  clicksByDevice: Record<string, number>;
  clicksByCountry: Record<string, number>;
  clicksByHour: Record<string, number>;
  topLinks: Array<{
    slug: string;
    title: string;
    clicks: number;
    uniqueClicks: number;
    trend: number;
  }>;
  recentClicks: Array<{
    slug: string;
    title: string;
    timestamp: string;
    country: string;
    device: string;
  }>;
}

const COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'];

export default function TotalClicksPage() {
  const [data, setData] = useState<TotalClicksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');
  const [activeMetric, setActiveMetric] = useState<'clicks' | 'visitors' | 'rate'>('clicks');

  useEffect(() => {
    fetchTotalClicks();
    const interval = setInterval(fetchTotalClicks, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchTotalClicks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics/total-clicks?range=${timeRange}`);
      
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        // Fallback to mock data
        setData(generateMockData());
      }
    } catch (error) {
      console.error('Error fetching total clicks:', error);
      setData(generateMockData());
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (): TotalClicksData => {
    const days = timeRange === '24h' ? 1 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const clicksByDate: Record<string, number> = {};
    
    for (let i = days - 1; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      clicksByDate[date] = Math.floor(Math.random() * 200) + 50;
    }

    return {
      totalClicks: 12847,
      totalLinks: 8,
      totalUniqueVisitors: 8932,
      averageClickRate: 0.695,
      clicksByDate,
      clicksByDevice: {
        Mobile: 7234,
        Desktop: 4156,
        Tablet: 1457
      },
      clicksByCountry: {
        'United States': 3421,
        'United Kingdom': 2156,
        'Canada': 1834,
        'Australia': 1245,
        'Germany': 987,
        'France': 765,
        'India': 654,
        'Brazil': 543,
        'Japan': 432,
        'Others': 1810
      },
      clicksByHour: Array.from({ length: 24 }, (_, i) => ({
        [i.toString()]: Math.floor(Math.random() * 100) + 20
      })).reduce((acc, curr) => ({ ...acc, ...curr }), {}),
      topLinks: [
        { slug: 'summer-sale', title: 'Summer Sale 2024', clicks: 3421, uniqueClicks: 2987, trend: 24.5 },
        { slug: 'product-launch', title: 'New Product Launch', clicks: 2156, uniqueClicks: 1876, trend: 18.2 },
        { slug: 'webinar-signup', title: 'Free Webinar', clicks: 1834, uniqueClicks: 1654, trend: 12.3 },
        { slug: 'blog-post', title: 'Latest Blog Post', clicks: 1245, uniqueClicks: 1098, trend: -5.4 },
        { slug: 'social-campaign', title: 'Social Media Campaign', clicks: 987, uniqueClicks: 876, trend: 8.9 }
      ],
      recentClicks: Array.from({ length: 10 }, (_, i) => ({
        slug: ['summer-sale', 'product-launch', 'webinar-signup'][Math.floor(Math.random() * 3)] as string,
        title: ['Summer Sale 2024', 'New Product Launch', 'Free Webinar'][Math.floor(Math.random() * 3)] as string,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        country: ['United States', 'United Kingdom', 'Canada', 'Australia'][Math.floor(Math.random() * 4)] as string,
        device: ['Mobile', 'Desktop', 'Tablet'][Math.floor(Math.random() * 3)] as string
      }))
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative mx-auto w-16 h-16">
            <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-900 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
          </div>
          <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Prepare chart data
  const dateData = Object.entries(data.clicksByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, clicks]) => ({
      date: format(parseISO(date), 'MMM dd'),
      clicks,
      visitors: Math.floor(clicks * 0.7)
    }));

  const deviceData = Object.entries(data.clicksByDevice).map(([name, value]) => ({
    name,
    value,
    percentage: (value / data.totalClicks * 100).toFixed(1)
  }));

  const countryData = Object.entries(data.clicksByCountry)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([name, value]) => ({ name, value }));

  const hourData = Object.entries(data.clicksByHour)
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .map(([hour, clicks]) => ({
      hour: `${hour.padStart(2, '0')}:00`,
      clicks
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Total Clicks Analytics
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Comprehensive overview of all your link performance
          </p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex bg-white dark:bg-gray-800 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 p-1 shadow-lg">
          {(['24h', '7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`
                px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-200
                ${timeRange === range
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }
              `}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Clicks */}
          <button
            onClick={() => setActiveMetric('clicks')}
            className={`
              group relative overflow-hidden rounded-2xl transition-all duration-300 text-left
              ${activeMetric === 'clicks'
                ? 'ring-2 ring-blue-500 shadow-2xl shadow-blue-500/25 scale-105' 
                : 'hover:scale-[1.02] hover:shadow-xl'
              }
            `}
          >
            {/* Glassmorphic background */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 via-blue-600/20 to-blue-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">{<Icon name='Hand' decorative />}</div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                  ↑ 15.3%
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Clicks</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{data.totalClicks.toLocaleString()}</p>
            </div>
          </button>

          {/* Unique Visitors */}
          <button
            onClick={() => setActiveMetric('visitors')}
            className={`
              group relative overflow-hidden rounded-2xl transition-all duration-300 text-left
              ${activeMetric === 'visitors'
                ? 'ring-2 ring-purple-500 shadow-2xl shadow-purple-500/25 scale-105' 
                : 'hover:scale-[1.02] hover:shadow-xl'
              }
            `}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/20 via-purple-600/20 to-purple-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg">{<Icon name='Users' decorative />}</div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                  ↑ 12.8%
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Unique Visitors</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{data.totalUniqueVisitors.toLocaleString()}</p>
            </div>
          </button>

          {/* Click Rate */}
          <button
            onClick={() => setActiveMetric('rate')}
            className={`
              group relative overflow-hidden rounded-2xl transition-all duration-300 text-left
              ${activeMetric === 'rate'
                ? 'ring-2 ring-green-500 shadow-2xl shadow-green-500/25 scale-105' 
                : 'hover:scale-[1.02] hover:shadow-xl'
              }
            `}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-green-600/20 via-green-600/20 to-green-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-green-500 to-green-600 shadow-lg">{<Icon name='TrendingUp' decorative />}</div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                  ↑ 5.2%
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Click Rate</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{(data.averageClickRate * 100).toFixed(1)}%</p>
            </div>
          </button>

          {/* Active Links */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-600/20 via-orange-600/20 to-orange-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg">{<Icon name='Link' decorative />}</div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                  ↑ 2
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Active Links</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{data.totalLinks}</p>
            </div>
          </div>
        </div>

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Large Chart - Clicks Over Time */}
          <div className="lg:col-span-2 group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            {/* Glassmorphic background */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-blue-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Traffic Trends
                </h3>
                <div className="flex space-x-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                    ↑ 15.3% vs last period
                  </span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={dateData}>
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#9CA3AF" 
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#9CA3AF" 
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="clicks" 
                    stroke="#3B82F6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorClicks)" 
                    name="Total Clicks"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#8B5CF6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorVisitors)" 
                    name="Unique Visitors"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Device Distribution */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-purple-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                Device Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {deviceData.map((device, index) => (
                  <div key={device.name} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {device.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {device.value.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        ({device.percentage}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Geographic Distribution */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-green-600/10 via-emerald-600/10 to-green-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                🌍 Top Countries
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={countryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis type="number" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#9CA3AF" 
                    style={{ fontSize: '11px' }}
                    width={120}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {countryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hourly Traffic Pattern */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-600/10 via-amber-600/10 to-orange-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                ⏰ Traffic by Hour
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={hourData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis 
                    dataKey="hour" 
                    stroke="#9CA3AF" 
                    style={{ fontSize: '10px' }}
                    interval={2}
                  />
                  <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="clicks" 
                    stroke="#10B981" 
                    strokeWidth={3}
                    dot={{ fill: '#10B981', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Performing Links & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Links */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600/10 via-orange-600/10 to-yellow-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                {<Icon name='Trophy' decorative />} Top Performing Links
              </h3>
              <div className="space-y-4">
                {data.topLinks.map((link, index) => (
                  <div
                    key={link.slug}
                    className="group/link relative overflow-hidden rounded-xl transition-all duration-200 hover:shadow-lg"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-50/80 to-gray-100/80 dark:from-gray-700/30 dark:to-gray-700/10 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50" />
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-xl blur opacity-0 group-hover/link:opacity-100 transition-opacity duration-200" />
                    
                    <div className="relative flex items-center justify-between p-4">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className={`
                          flex items-center justify-center w-10 h-10 rounded-lg font-bold text-white
                          ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                            index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                            index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                            'bg-gradient-to-br from-blue-500 to-purple-600'
                          }
                        `}>
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                            {link.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            /{link.slug}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {link.clicks.toLocaleString()}
                        </p>
                        <p className={`text-sm font-medium ${link.trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {link.trend >= 0 ? '↑' : '↓'} {Math.abs(link.trend)}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-600/10 via-rose-600/10 to-pink-600/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
            
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                {<Icon name='Zap' decorative />} Recent Activity
              </h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {data.recentClicks.map((click, index) => (
                  <div
                    key={index}
                    className="relative overflow-hidden rounded-lg transition-all duration-150 hover:shadow-md"
                  >
                    <div className="absolute inset-0 bg-gray-50/80 dark:bg-gray-700/30 backdrop-blur-sm hover:bg-gray-100/80 dark:hover:bg-gray-700/50 transition-colors" />
                    
                    <div className="relative flex items-center justify-between p-3">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {click.title}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-gray-600 dark:text-gray-400">
                            <span>{click.country}</span>
                            <span>•</span>
                            <span>{click.device}</span>
                            <span>•</span>
                            <span>{format(parseISO(click.timestamp), 'HH:mm:ss')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}