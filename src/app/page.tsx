"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLocalization } from '@/components/LocalizationProvider';
import Navigation from '@/components/Navigation';
import { 
  ResponsiveText, 
  ResponsiveButton, 
  TimeGreeting,
  CampusFeatures,
  GeoContent 
} from '@/components/ResponsiveComponents';

export default function Home() {
  const { t, theme, region, device } = useLocalization();
  const [target, setTarget] = useState('');
  const [link, setLink] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggested, setSuggested] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setLink(null);
    setShowSuccess(false);

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Something went wrong' }));
        throw new Error(errorData.error || 'Something went wrong');
      }

      const newLink = await res.json();
      setLink(newLink);
      setShowSuccess(true);
      
      // Set suggested expansions from the response
      if (newLink.suggestedExpansions) {
        setSuggested(newLink.suggestedExpansions);
      }
      
      // Trigger confetti effect
      setTimeout(() => {
        const confetti = document.createElement('div');
        confetti.innerHTML = '🎉';
        confetti.className = 'fixed top-1/2 left-1/2 text-4xl animate-confetti pointer-events-none z-50';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 600);
      }, 200);

      // Clear the input
      setTarget('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (link) {
      try {
        await navigator.clipboard.writeText(`${window.location.origin}/r/${link.slug}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20"></div>
        <div className="absolute -inset-10 opacity-50 dark:opacity-30">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-400 to-cyan-300 dark:from-blue-600 dark:to-cyan-700 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-gradient-to-br from-purple-400 to-pink-300 dark:from-purple-600 dark:to-pink-700 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-gradient-to-br from-pink-400 to-rose-300 dark:from-pink-600 dark:to-rose-700 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="relative z-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center pt-12 pb-16">
            {/* Hero Section */}
            <div className="max-w-5xl mx-auto mb-20">
              <div className="mb-8 text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 border border-blue-500/20 dark:border-blue-500/30 mb-6 backdrop-blur-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  <span className="text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                    Powered by AI • Trusted by 10,000+ creators
                  </span>
                </div>

                {/* Main Heading - SEO Optimized */}
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  <span className="text-gray-900 dark:text-white">AI-Powered </span>
                  <span className="relative inline-block">
                    <span className="relative z-10 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                      Dynamic Link Builder
                    </span>
                    <span className="absolute -bottom-2 left-0 w-full h-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 dark:from-blue-500/30 dark:to-purple-500/30 blur-sm"></span>
                  </span>
                  <br />
                  <span className="text-gray-900 dark:text-white">for Smart Link Platform</span>
                </h1>

                {/* Subtitle - Keyword Rich */}
                <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-8">
                  Create intelligent links with{' '}
                  <span className="font-semibold text-blue-600 dark:text-blue-400">AI context detection</span>,{' '}
                  <span className="font-semibold text-purple-600 dark:text-purple-400">context-aware link management</span>, and{' '}
                  <span className="font-semibold text-pink-600 dark:text-pink-400">real-time analytics</span>.{' '}
                  Build dynamic QR codes, ephemeral links, and micro-campaigns.
                </p>

                {/* Stats */}
                <div className="flex flex-wrap justify-center gap-8 mb-10">
                  <div className="text-center">
                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">10K+</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">1M+</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Links Created</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 dark:from-pink-400 dark:to-rose-400 bg-clip-text text-transparent">99.9%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Uptime</div>
                  </div>
                </div>
              </div>

              {/* Features Preview */}
              <div className="flex flex-wrap justify-center gap-3 mb-12">
                {[
                  { icon: '🤖', text: 'AI-Powered', gradient: 'from-blue-500 to-cyan-500' },
                  { icon: '📊', text: 'Analytics', gradient: 'from-purple-500 to-pink-500' },
                  { icon: '🔗', text: 'Smart Links', gradient: 'from-pink-500 to-rose-500' },
                  { icon: '🌍', text: 'Global', gradient: 'from-green-500 to-emerald-500' },
                  { icon: '⚡', text: 'Lightning Fast', gradient: 'from-yellow-500 to-orange-500' },
                  { icon: '🎨', text: 'Beautiful UI', gradient: 'from-indigo-500 to-purple-500' }
                ].map((feature, index) => (
                  <div 
                    key={feature.text}
                    className="group flex items-center space-x-2 px-5 py-2.5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-full border border-gray-200/50 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <span className="text-xl">{feature.icon}</span>
                    <span className={`text-sm font-semibold bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent`}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Link Creation Form */}
            <div className="max-w-3xl mx-auto">
              <div className="relative group">
                {/* Glow effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition duration-1000"></div>
                
                <div className="relative bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-2xl border border-gray-200/50 dark:border-gray-700/50">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                      Create Your Smart Link
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 text-lg">
                      Enter any URL and watch the magic happen ✨
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative">
                      <label htmlFor="url" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        🔗 Paste your URL here
                      </label>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-focus-within:opacity-20 blur transition duration-300"></div>
                        <input
                          id="url"
                          type="url"
                          required
                          value={target}
                          onChange={(e) => setTarget(e.target.value)}
                          className="relative w-full px-6 py-5 text-lg border-2 border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200 bg-white dark:bg-gray-700 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                          placeholder="https://example.com"
                          disabled={loading}
                        />
                        {target && !loading && (
                          <div className="absolute right-5 top-1/2 transform -translate-y-1/2">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                              <span className="text-xs text-green-600 dark:text-green-400 font-medium">Ready</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative w-full py-5 px-8 rounded-2xl font-bold text-lg text-white bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        {loading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Creating Magic...</span>
                          </>
                        ) : (
                          <>
                            <span className="text-xl">✨</span>
                            <span>Create Smart Link</span>
                            <span className="text-xl group-hover:translate-x-1 transition-transform">→</span>
                          </>
                        )}
                      </span>
                      
                      {/* Animated gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </button>
                  </form>

                {/* Error State */}
                {error && (
                  <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl animate-slide-up">
                    <div className="flex items-center space-x-2">
                      <span className="text-red-500">⚠️</span>
                      <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                    </div>
                  </div>
                )}

                {/* Success State */}
                {link && showSuccess && (
                  <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-2xl border border-green-200 dark:border-green-800 animate-slide-up">
                    <div className="text-center mb-4">
                      <div className="text-4xl mb-2">🎉</div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        Your Smart Link is Ready!
                      </h3>
                    </div>

                    <div className="bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm rounded-2xl p-4 mb-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 mr-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Your smart link:</p>
                          <div className="font-mono text-blue-600 dark:text-blue-400 font-semibold break-all">
                            {`${window.location.origin}/r/${link.slug}`}
                          </div>
                        </div>
                        <button
                          onClick={copyToClipboard}
                          className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                            copied 
                              ? 'bg-green-500 text-white' 
                              : 'bg-blue-500 hover:bg-blue-600 text-white hover:scale-105'
                          }`}
                        >
                          {copied ? '✓ Copied!' : '📋 Copy'}
                        </button>
                      </div>
                    </div>

                    {/* Suggested Expansions */}
                    {suggested.length > 0 && (
                      <div className="mb-6">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">🤖 AI Suggested Features:</p>
                        <div className="flex flex-wrap gap-2">
                          {suggested.map((key) => (
                            <span 
                              key={key} 
                              className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 hover:scale-105 transition-transform cursor-pointer"
                            >
                              ✨ {key.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quick Actions */}
                    <div className="flex flex-wrap gap-3">
                      <Link 
                        href={`/r/${link.slug}`}
                        target="_blank"
                        className="flex-1 min-w-0 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium text-center transition-colors hover:scale-105 transform duration-200"
                      >
                        🔗 Test Link
                      </Link>
                      <Link 
                        href={`/dashboard`}
                        className="flex-1 min-w-0 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-medium text-center transition-colors hover:scale-105 transform duration-200"
                      >
                        📊 View Analytics
                      </Link>
                    </div>
                  </div>
                )}
                </div>
              </div>
            </div>

            {/* Region-specific content */}
            <GeoContent region="BD">
              <div className="mt-12 max-w-md mx-auto">
                <CampusFeatures />
              </div>
            </GeoContent>
          </div>

            {/* AI Solutions Showcase */}
          <section className="py-20 bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-900/10 dark:to-purple-900/10">
            <div className="max-w-7xl mx-auto px-6">
              <div className="text-center mb-16">
                <div className="inline-block px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium mb-6">
                  🤖 AI-Powered Solutions
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                  Smart URL Tracking Tool with AI-Powered Link Analytics
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto mb-12">
                  The most advanced <strong>branded short link platform</strong> with{' '}
                  <strong>ephemeral link creator</strong> capabilities and{' '}
                  <strong>micro campaign link builder</strong> features. 
                  Transform your marketing with our intelligent QR code link generator.
                </p>
              </div>

              {/* Featured Solutions Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
                {/* Dynamic Link Builder */}
                <Link 
                  href="/dynamic-link-builder"
                  className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-blue-200/50 dark:border-blue-700/50"
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-2xl opacity-0 group-hover:opacity-20 transition duration-1000"></div>
                  <div className="relative">
                    <div className="flex items-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl mr-4 group-hover:scale-110 transition-transform">
                        🔗
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          Dynamic Link Builder
                        </h3>
                        <div className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium mt-2">
                          Most Popular
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 leading-relaxed">
                      Create <strong>context-aware smart links</strong> that automatically adapt to user device, location, 
                      and behavior. Build intelligent URLs with AI-powered micro-expansions.
                    </p>
                    <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold group-hover:gap-2 transition-all">
                      Learn More <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </Link>

                {/* AI Analytics */}
                <Link 
                  href="/ai-powered-link-analytics"
                  className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-purple-200/50 dark:border-purple-700/50"
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-0 group-hover:opacity-20 transition duration-1000"></div>
                  <div className="relative">
                    <div className="flex items-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl mr-4 group-hover:scale-110 transition-transform">
                        📊
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          AI-Powered Analytics
                        </h3>
                        <div className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium mt-2">
                          Advanced AI
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 leading-relaxed">
                      Advanced <strong>AI-powered link analytics</strong> with predictive insights, automated optimization, 
                      and intelligent reporting. Get 94% accurate predictions.
                    </p>
                    <div className="flex items-center text-purple-600 dark:text-purple-400 font-semibold group-hover:gap-2 transition-all">
                      Explore AI Features <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Additional Solutions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Link 
                  href="/context-aware-link-management"
                  className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50"
                >
                  <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">🎯</div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Context-Aware Management
                  </h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Intelligent link behavior based on user context and preferences
                  </p>
                </Link>

                <Link 
                  href="/qr-code-link-generator"
                  className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50"
                >
                  <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">📱</div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                    Smart QR Generator
                  </h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Create branded QR codes with advanced analytics and tracking
                  </p>
                </Link>

                <Link 
                  href="/ephemeral-link-creator"
                  className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50"
                >
                  <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">⏰</div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    Ephemeral Links
                  </h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Time-limited links perfect for campaigns and exclusive content
                  </p>
                </Link>
              </div>

              {/* View All Solutions CTA */}
              <div className="text-center mt-12">
                <Link
                  href="/features"
                  className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  <span className="mr-2">✨</span>
                  Explore All Solutions
                  <span className="ml-2">→</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Features Section - SEO Optimized */}
          <section className="py-20">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Why Choose Universal Link Platform?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
                The complete smart link ecosystem with AI-powered intelligence, 
                advanced analytics, and seamless integrations.
              </p>
            </div>            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: '🎨',
                  title: 'Beautiful Design',
                  description: 'Glassmorphic UI with smooth animations and modern interactions',
                  gradient: 'from-pink-500 to-rose-500'
                },
                {
                  icon: '🤖',
                  title: 'AI Context Detection',
                  description: 'Automatically detects content and suggests intelligent micro-expansions for enhanced user engagement',
                  gradient: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: '📊',
                  title: 'Smart URL Tracking',
                  description: 'Real-time analytics dashboard with click tracking, conversion metrics, and performance insights',
                  gradient: 'from-purple-500 to-pink-500'
                },
                {
                  icon: '🔗',
                  title: 'Dynamic Link Builder',
                  description: 'Create context-aware links that adapt behavior based on device, location, and user preferences',
                  gradient: 'from-green-500 to-emerald-500'
                },
                {
                  icon: '⚡',
                  title: 'Ephemeral Link Creator',
                  description: 'Generate time-limited links for campaigns, events, and exclusive content distribution',
                  gradient: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: '🎯',
                  title: 'Micro Campaign Builder',
                  description: 'Launch targeted campaigns with UTM tracking and audience segmentation capabilities',
                  gradient: 'from-indigo-500 to-purple-500'
                }
              ].map((feature, index) => (
                <div 
                  key={feature.title}
                  className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-8 hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 rounded-2xl transition-opacity duration-300" 
                       style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }}></div>
                  <div className="relative">
                    <div className={`text-5xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Customer Success Stories */}
          <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20">
            <div className="max-w-7xl mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                  Success Stories from Smart Link Users
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                  See how businesses use our AI-powered solutions to drive growth and engagement
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
                {/* E-commerce Success */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                  <div className="text-4xl mb-4">🛒</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    E-commerce Growth
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    "Using the <Link href="/dynamic-link-builder" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">dynamic link builder</Link>, 
                    we increased mobile conversions by 45% through context-aware redirects."
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                      S
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">Sarah Johnson</div>
                      <div className="text-gray-500 dark:text-gray-400 text-sm">Marketing Director, ShopFlow</div>
                    </div>
                  </div>
                </div>

                {/* Analytics Success */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                  <div className="text-4xl mb-4">📊</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Data-Driven Results
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    "The <Link href="/ai-powered-link-analytics" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">AI-powered analytics</Link> 
                    helped us identify peak engagement times and optimize our campaign timing."
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                      M
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">Michael Chen</div>
                      <div className="text-gray-500 dark:text-gray-400 text-sm">Analytics Manager, GrowthTech</div>
                    </div>
                  </div>
                </div>

                {/* Campaign Success */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                  <div className="text-4xl mb-4">🚀</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Campaign Excellence
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    "Our <Link href="/micro-campaign-link-builder" className="text-green-600 dark:text-green-400 font-semibold hover:underline">micro-campaigns</Link> 
                    now have 60% higher engagement thanks to the smart link automation."
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                      E
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">Emily Rodriguez</div>
                      <div className="text-gray-500 dark:text-gray-400 text-sm">Digital Strategist, Creative Agency</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Industry Solutions */}
              <div className="text-center mb-12">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
                  Industry-Specific Solutions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Link 
                    href="/branded-short-link-platform"
                    className="p-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 text-center group"
                  >
                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">🏢</div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">Enterprise</div>
                  </Link>
                  <Link 
                    href="/qr-code-link-generator"
                    className="p-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 text-center group"
                  >
                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">🍕</div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">Restaurants</div>
                  </Link>
                  <Link 
                    href="/ephemeral-link-creator"
                    className="p-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 text-center group"
                  >
                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">🎪</div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">Events</div>
                  </Link>
                  <Link 
                    href="/context-aware-link-management"
                    className="p-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 text-center group"
                  >
                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">📚</div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">Education</div>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-20 text-center">
            <div className="relative group max-w-5xl mx-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition duration-1000"></div>
              <div className="relative bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-12 md:p-16 border border-gray-200/50 dark:border-gray-700/50">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                  Ready to Transform Your Links?
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
                  Join thousands of creators and businesses using our <strong>smart link platform</strong> 
                  to create more engaging experiences with AI-powered intelligence.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                  <Link
                    href="/create"
                    className="group px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <span>🚀</span>
                      <span>Start Building Smart Links</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </span>
                  </Link>
                  <Link 
                    href="/dashboard"
                    className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-2xl font-bold text-lg hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <span>📊</span>
                    <span>View Analytics</span>
                  </Link>
                </div>

                {/* Popular Solutions Links */}
                <div className="flex flex-wrap justify-center gap-4 text-sm">
                  <Link href="/dynamic-link-builder" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                    Dynamic Link Builder
                  </Link>
                  <span className="text-gray-400">•</span>
                  <Link href="/ai-powered-link-analytics" className="text-purple-600 dark:text-purple-400 hover:underline font-medium">
                    AI Analytics
                  </Link>
                  <span className="text-gray-400">•</span>
                  <Link href="/qr-code-link-generator" className="text-green-600 dark:text-green-400 hover:underline font-medium">
                    QR Generator
                  </Link>
                  <span className="text-gray-400">•</span>
                  <Link href="/blog" className="text-orange-600 dark:text-orange-400 hover:underline font-medium">
                    Learn More
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <Link href="/" className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">UL</span>
                </div>
                <div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">Universal Link</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Smart Links Platform</div>
                </div>
              </Link>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                Transform any URL into an intelligent, AI-powered smart link with advanced analytics and context-aware behavior.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <span className="sr-only">Twitter</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <span className="sr-only">GitHub</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <span className="sr-only">LinkedIn</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.711zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z" clipRule="evenodd"></path>
                  </svg>
                </a>
              </div>
            </div>

            {/* AI Solutions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
                AI Solutions
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/dynamic-link-builder" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    Dynamic Link Builder
                  </Link>
                </li>
                <li>
                  <Link href="/ai-powered-link-analytics" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors text-sm">
                    AI-Powered Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/context-aware-link-management" className="text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors text-sm">
                    Context-Aware Management
                  </Link>
                </li>
                <li>
                  <Link href="/ai-context-detection-links" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">
                    AI Context Detection
                  </Link>
                </li>
              </ul>
            </div>

            {/* Platform Features */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
                Platform
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/smart-url-tracking-tool" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    Smart URL Tracking
                  </Link>
                </li>
                <li>
                  <Link href="/branded-short-link-platform" className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors text-sm">
                    Branded Platform
                  </Link>
                </li>
                <li>
                  <Link href="/qr-code-link-generator" className="text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors text-sm">
                    QR Code Generator
                  </Link>
                </li>
                <li>
                  <Link href="/ephemeral-link-creator" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">
                    Ephemeral Links
                  </Link>
                </li>
                <li>
                  <Link href="/micro-campaign-link-builder" className="text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm">
                    Campaign Builder
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
                Resources
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/blog" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    Blog & Insights
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/features" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    All Features
                  </Link>
                </li>
                <li>
                  <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm">
                    API Reference
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                &copy; 2025 Universal Link Platform. Made with ❤️ for smart creators worldwide.
              </p>
              <div className="mt-4 md:mt-0 flex space-x-6">
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm">
                  Privacy Policy
                </a>
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm">
                  Terms of Service
                </a>
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm">
                  Contact Support
                </a>
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm">
                  Status
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}