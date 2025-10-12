"use client";

import { useState, useEffect } from 'react';
import { Icon } from './ui/Icon';

interface LeaderboardEntry {
  id: string;
  name: string;
  avatar?: string;
  clicks: number;
  links: number;
  rank: number;
  change: number; // +/- from last week
}

interface GrowthStats {
  totalReferrals: number;
  conversionRate: number;
  viralCoefficient: number;
  weeklyGrowth: number;
}

interface GrowthFeaturesProps {
  currentUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  onShare: (platform: string) => void;
  onInvite: () => void;
  className?: string;
}

export default function GrowthFeatures({ 
  currentUser, 
  onShare, 
  onInvite,
  className = '' 
}: GrowthFeaturesProps) {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'referrals' | 'achievements'>('leaderboard');
  const [showShareModal, setShowShareModal] = useState(false);
  const [referralCode, setReferralCode] = useState('AHMED2024');

  // Mock leaderboard data
  const leaderboard: LeaderboardEntry[] = [
    { id: '1', name: 'Sarah Ahmed', clicks: 15420, links: 89, rank: 1, change: 2 },
    { id: '2', name: 'Rafiq Hassan', clicks: 12350, links: 67, rank: 2, change: -1 },
    { id: '3', name: 'Fatima Khan', clicks: 10890, links: 78, rank: 3, change: 1 },
    { id: '4', name: currentUser.name, clicks: 8750, links: 45, rank: 4, change: 3 },
    { id: '5', name: 'Mahmud Ali', clicks: 7230, links: 34, rank: 5, change: -2 }
  ];

  const growthStats: GrowthStats = {
    totalReferrals: 23,
    conversionRate: 68.5,
    viralCoefficient: 1.2,
    weeklyGrowth: 15.3
  };

  const achievements = [
    { id: 1, title: 'First Link', description: 'Created your first smart link', completed: true, icon: 'Check' },
    { id: 2, title: 'Click Master', description: 'Reach 1000+ total clicks', completed: true, icon: 'ArrowUpRight' },
    { id: 3, title: 'Viral Sensation', description: 'Get 10+ shares in a day', completed: false, icon: 'Zap' },
    { id: 4, title: 'Team Player', description: 'Invite 5 friends to join', completed: false, icon: 'Users' },
    { id: 5, title: 'Analytics Pro', description: 'Use 5+ different expansions', completed: true, icon: 'BarChart3' },
  ];

  const copyReferralLink = () => {
    const referralLink = `${window.location.origin}/?ref=${referralCode}`;
    navigator.clipboard.writeText(referralLink);
    // Show success feedback
  };

  const shareOptions = [
    { platform: 'whatsapp', name: 'WhatsApp', color: 'bg-green-500', icon: 'Smartphone' },
    { platform: 'messenger', name: 'Messenger', color: 'bg-blue-500', icon: 'MessageCircle' },
    { platform: 'twitter', name: 'Twitter', color: 'bg-blue-400', icon: 'ExternalLink' },
    { platform: 'facebook', name: 'Facebook', color: 'bg-blue-600', icon: 'Users' },
    { platform: 'linkedin', name: 'LinkedIn', color: 'bg-blue-700', icon: 'Users' },
    { platform: 'email', name: 'Email', color: 'bg-gray-600', icon: 'Mail' }
  ];

  const renderLeaderboard = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Campus Leaderboard</h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">This week</span>
      </div>
      
      <div className="space-y-3">
        {leaderboard.map((entry, index) => {
          const isCurrentUser = entry.id === currentUser.id;
          return (
            <div
              key={entry.id}
              className={`
                flex items-center justify-between p-4 rounded-xl border transition-all duration-200 hover:shadow-lg
                ${isCurrentUser 
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800 shadow-md ring-2 ring-blue-500/20 dark:ring-blue-400/30' 
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:scale-[1.02]'
                }
              `}
            >
              <div className="flex items-center space-x-4">
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm
                  ${index === 0 ? 'bg-yellow-400 text-yellow-900' :
                    index === 1 ? 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300' :
                    index === 2 ? 'bg-orange-400 text-orange-900' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }
                `}>
                  #{entry.rank}
                </div>
                
                <div className="flex items-center space-x-3">
                  {entry.avatar ? (
                    <img src={entry.avatar} alt={entry.name} className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {entry.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                  )}
                  
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`font-medium ${isCurrentUser ? 'text-blue-900 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>
                        {entry.name}
                      </span>
                      {isCurrentUser && (
                        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded-full font-medium">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {entry.links} links • {entry.clicks.toLocaleString()} clicks
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`
                  flex items-center text-sm font-medium
                  ${entry.change > 0 ? 'text-green-600 dark:text-green-400' : entry.change < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}
                `}>
                  {entry.change > 0 && <Icon name="ArrowUpRight" size={14} aria-label="increased" />}
                  {entry.change < 0 && <Icon name="ArrowRight" size={14} aria-label="decreased" />}
                  {entry.change !== 0 && <span>{Math.abs(entry.change)}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderReferrals = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Invite Friends & Earn</h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm">Share SmartLink with friends and get premium features for every signup!</p>
      </div>

      {/* Growth stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{growthStats.totalReferrals}</div>
          <div className="text-sm text-green-700 dark:text-green-300">Referrals</div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{growthStats.conversionRate}%</div>
          <div className="text-sm text-blue-700 dark:text-blue-300">Conversion</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{growthStats.viralCoefficient}</div>
          <div className="text-sm text-purple-700 dark:text-purple-300">Viral K-Factor</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl text-center">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">+{growthStats.weeklyGrowth}%</div>
          <div className="text-sm text-orange-700 dark:text-orange-300">Weekly Growth</div>
        </div>
      </div>

      {/* Referral code */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Your Referral Code</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Share this code or link to earn rewards</p>
          </div>
          <div className="flex items-center space-x-3">
            <code className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg font-mono text-sm text-gray-900 dark:text-white">
              {referralCode}
            </code>
            <button
              onClick={copyReferralLink}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
            >
              Copy Link
            </button>
          </div>
        </div>
      </div>

      {/* Share buttons */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-gray-900">Share with Friends</h4>
          <button
            onClick={() => setShowShareModal(true)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            More options →
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {shareOptions.slice(0, 3).map((option) => (
            <button
              key={option.platform}
              onClick={() => onShare(option.platform)}
              className={`
                flex flex-col items-center p-4 rounded-xl text-white transition-all duration-200 hover:scale-105
                ${option.color}
              `}
            >
              <span className="text-2xl mb-2">{option.icon}</span>
              <span className="text-sm font-medium">{option.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Rewards preview */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-xl">
        <div className="flex items-center space-x-3">
          <div className="text-2xl"><Icon name="Tag" size={20} aria-label="reward" /></div>
          <div>
            <h4 className="font-semibold text-yellow-900 dark:text-yellow-300">Unlock Premium Features</h4>
            <p className="text-sm text-yellow-700 dark:text-yellow-400">Get 5 more referrals to unlock advanced analytics and custom branding!</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAchievements = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Achievements</h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {achievements.filter(a => a.completed).length}/{achievements.length} completed
        </span>
      </div>

      <div className="grid gap-4">
        {achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`
              flex items-center space-x-4 p-4 rounded-xl border transition-all duration-200
              ${achievement.completed 
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }
            `}
          >
            <div className={`
              text-3xl p-2 rounded-full
              ${achievement.completed ? 'bg-green-100 dark:bg-green-900/40' : 'bg-gray-100 dark:bg-gray-700'}
            `}>
              {achievement.icon}
            </div>
            
            <div className="flex-1">
              <h4 className={`font-semibold ${achievement.completed ? 'text-green-900 dark:text-green-300' : 'text-gray-900 dark:text-white'}`}>
                {achievement.title}
              </h4>
              <p className={`text-sm ${achievement.completed ? 'text-green-700 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                {achievement.description}
              </p>
            </div>

            {achievement.completed && (
              <div className="text-green-600 dark:text-green-400">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700/50 shadow-lg p-6 ${className}`}>
      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-900/50 p-1 rounded-xl">
        {[
          { key: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
          { key: 'referrals', label: 'Referrals', icon: '🚀' },
          { key: 'achievements', label: 'Achievements', icon: '🎯' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`
              flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200
              ${activeTab === tab.key 
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' 
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }
            `}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="min-h-[400px]">
        {activeTab === 'leaderboard' && renderLeaderboard()}
        {activeTab === 'referrals' && renderReferrals()}
        {activeTab === 'achievements' && renderAchievements()}
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Share SmartLink</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {shareOptions.map((option) => (
                <button
                  key={option.platform}
                  onClick={() => {
                    onShare(option.platform);
                    setShowShareModal(false);
                  }}
                  className={`
                    flex items-center space-x-3 p-3 rounded-xl text-white transition-all duration-200 hover:scale-105 hover:shadow-lg
                    ${option.color}
                  `}
                >
                  <span className="text-xl">{option.icon}</span>
                  <span className="text-sm font-medium">{option.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}