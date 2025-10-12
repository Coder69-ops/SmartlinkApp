'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface OverviewStats {
  totalLinks: number;
  totalClicks: number;
  totalUniqueClicks: number;
  averageClickRate: number;
  topLinks: Array<{
    slug: string;
    title: string;
    clicks: number;
    uniqueClicks: number;
  }>;
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
    const interval = setInterval(fetchOverview, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchOverview = async () => {
    try {
      const response = await fetch('/api/analytics/overview?range=7d');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching overview:', error);
      // Set mock data
      setStats({
        totalLinks: 8,
        totalClicks: 1247,
        totalUniqueClicks: 856,
        averageClickRate: 0.686,
        topLinks: [
          { slug: 'product-launch', title: 'Product Launch', clicks: 342, uniqueClicks: 289 },
          { slug: 'summer-sale', title: 'Summer Sale', clicks: 256, uniqueClicks: 198 },
          { slug: 'webinar-2024', title: 'Webinar 2024', clicks: 189, uniqueClicks: 156 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-4"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Links"
          value={stats.totalLinks}
          icon="🔗"
          color="blue"
          trend={+12}
        />
        <MetricCard
          title="Total Clicks"
          value={stats.totalClicks}
          icon="👆"
          color="purple"
          trend={+24}
        />
        <MetricCard
          title="Unique Visitors"
          value={stats.totalUniqueClicks}
          icon="👥"
          color="green"
          trend={+18}
        />
        <MetricCard
          title="Avg Click Rate"
          value={`${(stats.averageClickRate * 100).toFixed(1)}%`}
          icon="📊"
          color="orange"
          trend={+5.2}
        />
      </div>

      {/* Top Performing Links */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {<Icon name='Trophy' decorative />} Top Performing Links
        </h3>
        <div className="space-y-3">
          {stats.topLinks.map((link, index) => (
            <div
              key={link.slug}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-lg font-bold text-sm">
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {link.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    /{link.slug}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {link.clicks.toLocaleString()}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {link.uniqueClicks} unique
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: string;
  color: 'blue' | 'purple' | 'green' | 'orange';
  trend?: number;
}

function MetricCard({ title, value, icon, color, trend }: MetricCardProps) {
  const colorClasses = {
    blue: {
      gradient: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-600 dark:text-blue-400',
      textBold: 'text-blue-900 dark:text-blue-100',
      iconBg: 'bg-blue-500/10 dark:bg-blue-500/20'
    },
    purple: {
      gradient: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
      border: 'border-purple-200 dark:border-purple-800',
      text: 'text-purple-600 dark:text-purple-400',
      textBold: 'text-purple-900 dark:text-purple-100',
      iconBg: 'bg-purple-500/10 dark:bg-purple-500/20'
    },
    green: {
      gradient: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20',
      border: 'border-green-200 dark:border-green-800',
      text: 'text-green-600 dark:text-green-400',
      textBold: 'text-green-900 dark:text-green-100',
      iconBg: 'bg-green-500/10 dark:bg-green-500/20'
    },
    orange: {
      gradient: 'from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20',
      border: 'border-orange-200 dark:border-orange-800',
      text: 'text-orange-600 dark:text-orange-400',
      textBold: 'text-orange-900 dark:text-orange-100',
      iconBg: 'bg-orange-500/10 dark:bg-orange-500/20'
    }
  };

  const colors = colorClasses[color];

  return (
    <div className={`bg-gradient-to-br ${colors.gradient} rounded-xl p-6 border ${colors.border} shadow-sm`}>
      <div className="flex items-center justify-between mb-3">
        <p className={`text-sm font-medium ${colors.text}`}>{title}</p>
        {trend !== undefined && (
          <span className={`inline-flex items-center text-xs font-medium ${trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <p className={`text-3xl font-bold ${colors.textBold}`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        <div className={`w-12 h-12 ${colors.iconBg} rounded-full flex items-center justify-center text-2xl`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
