"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLocalization } from '@/components/LocalizationProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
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

      {/* Header */}
      <header className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link 
            href="/" 
            className="flex items-center space-x-3 group"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold text-lg">UL</span>
            </div>
            <div>
              <ResponsiveText variant="h3" className="text-gray-900 dark:text-white font-bold">
                Universal Link
              </ResponsiveText>
              <div className="text-xs text-gray-500 dark:text-gray-400 -mt-1">Smart Links Platform</div>
            </div>
          </Link>

          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <TimeGreeting className="hidden md:flex" />
            <Link 
              href="/dashboard"
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white font-medium transition-colors"
            >
              Dashboard
            </Link>
            <ResponsiveButton variant="primary" size="sm">
              Sign In
            </ResponsiveButton>
          </div>
        </div>
      </header>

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

                {/* Main Heading */}
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  <span className="text-gray-900 dark:text-white">Transform Your Links</span>
                  <br />
                  <span className="text-gray-900 dark:text-white">into </span>
                  <span className="relative inline-block">
                    <span className="relative z-10 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                      Smart Experiences
                    </span>
                    <span className="absolute -bottom-2 left-0 w-full h-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 dark:from-blue-500/30 dark:to-purple-500/30 blur-sm"></span>
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-8">
                  Create intelligent links with{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">AI-powered insights</span>,{' '}
                  beautiful analytics, and seamless user experiences.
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

          {/* Features Section */}
          <section className="py-20">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Why Choose Universal Link?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Everything you need to create, manage, and optimize your links with intelligence and style.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: '🎨',
                  title: 'Beautiful Design',
                  description: 'Glassmorphic UI with smooth animations and modern interactions',
                  gradient: 'from-pink-500 to-rose-500'
                },
                {
                  icon: '🤖',
                  title: 'AI-Powered',
                  description: 'Smart suggestions and insights powered by artificial intelligence',
                  gradient: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: '📊',
                  title: 'Advanced Analytics',
                  description: 'Real-time tracking with beautiful charts and detailed metrics',
                  gradient: 'from-purple-500 to-pink-500'
                },
                {
                  icon: '🌍',
                  title: 'Global Ready',
                  description: 'Multi-language support with cultural adaptations',
                  gradient: 'from-green-500 to-emerald-500'
                },
                {
                  icon: '⚡',
                  title: 'Lightning Fast',
                  description: 'Optimized for speed with instant redirects and caching',
                  gradient: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: '🔧',
                  title: 'Extensible',
                  description: 'Plug-and-play expansions for endless customization',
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

          {/* CTA Section */}
          <section className="py-20 text-center">
            <div className="relative group max-w-5xl mx-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition duration-1000"></div>
              <div className="relative bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-12 md:p-16 border border-gray-200/50 dark:border-gray-700/50">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                  Ready to Transform Your Links?
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
                  Join thousands of creators and businesses who are already using Universal Link 
                  to create smarter, more engaging experiences.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button className="group px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105">
                    <span className="flex items-center justify-center gap-2">
                      <span>🚀</span>
                      <span>Get Started Free</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </span>
                  </button>
                  <Link 
                    href="/dashboard"
                    className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-2xl font-bold text-lg hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <span>📊</span>
                    <span>View Dashboard</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400">
              &copy; 2025 Universal Link Platform. Made with ❤️ for smart creators.
            </p>
            <div className="mt-4 flex justify-center gap-6">
              <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Privacy</a>
              <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Terms</a>
              <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}