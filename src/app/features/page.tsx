import { Metadata } from 'next';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import SEOHead from '@/components/SEOHead';

export const metadata: Metadata = {
  title: 'Smart Link Platform Features - Complete AI-Powered Solution | Universal Link',
  description: 'Explore all Universal Link platform features: dynamic link builder, AI analytics, QR generator, context-aware management, and more. Complete smart link ecosystem.',
  keywords: [
    'smart link platform features',
    'dynamic link builder',
    'AI-powered link analytics',
    'context-aware link management',
    'QR code generator',
    'branded short links',
    'ephemeral links',
    'micro campaigns'
  ],
  openGraph: {
    title: 'Complete Smart Link Platform Features - AI-Powered Solutions',
    description: 'Discover all the advanced features of Universal Link platform for creating intelligent, context-aware smart links.',
    type: 'website',
  },
};

const aiFeatures = [
  {
    title: 'Dynamic Link Builder',
    href: '/dynamic-link-builder',
    description: 'Create context-aware smart links that adapt to user device, location, and behavior with AI-powered intelligence.',
    icon: '🔗',
    gradient: 'from-blue-500 to-blue-600',
    features: ['Context Detection', 'Device Adaptation', 'Behavioral Triggers', 'Smart Redirects'],
    badge: 'Most Popular'
  },
  {
    title: 'AI-Powered Analytics',
    href: '/ai-powered-link-analytics',
    description: 'Advanced analytics with predictive insights, automated optimization, and machine learning-driven recommendations.',
    icon: '📊',
    gradient: 'from-purple-500 to-purple-600',
    features: ['Predictive Analytics', 'Anomaly Detection', 'Smart Segmentation', 'AI Optimization'],
    badge: 'Advanced AI'
  },
  {
    title: 'Context-Aware Management',
    href: '/context-aware-link-management',
    description: 'Intelligent link behavior management based on user context, preferences, and real-time conditions.',
    icon: '🎯',
    gradient: 'from-green-500 to-green-600',
    features: ['Smart Rules', 'User Preferences', 'Conditional Logic', 'Auto-Optimization']
  },
  {
    title: 'AI Context Detection',
    href: '/ai-context-detection-links',
    description: 'Automatically detect content context and suggest optimal micro-expansions using advanced AI algorithms.',
    icon: '🤖',
    gradient: 'from-orange-500 to-orange-600',
    features: ['Content Analysis', 'Auto-Suggestions', 'Pattern Recognition', 'Smart Recommendations']
  }
];

const platformFeatures = [
  {
    title: 'Smart URL Tracking Tool',
    href: '/smart-url-tracking-tool',
    description: 'Comprehensive URL tracking with real-time analytics, conversion tracking, and performance insights.',
    icon: '📈',
    gradient: 'from-indigo-500 to-indigo-600',
    features: ['Real-time Tracking', 'Conversion Analytics', 'Performance Metrics', 'Custom Events']
  },
  {
    title: 'Branded Short Link Platform',
    href: '/branded-short-link-platform',
    description: 'Create branded short links at scale with custom domains, white-label solutions, and enterprise features.',
    icon: '🏷️',
    gradient: 'from-pink-500 to-pink-600',
    features: ['Custom Domains', 'White Label', 'Bulk Creation', 'Team Management']
  },
  {
    title: 'QR Code Link Generator',
    href: '/qr-code-link-generator',
    description: 'Generate smart QR codes with analytics, customization, and dynamic content capabilities.',
    icon: '📱',
    gradient: 'from-teal-500 to-teal-600',
    features: ['Custom Design', 'Dynamic Content', 'Analytics Integration', 'High Resolution']
  },
  {
    title: 'Ephemeral Link Creator',
    href: '/ephemeral-link-creator',
    description: 'Create time-limited links perfect for campaigns, exclusive content, and limited-time offers.',
    icon: '⏰',
    gradient: 'from-red-500 to-red-600',
    features: ['Time Limits', 'Click Limits', 'Auto-Expiry', 'Campaign Integration']
  },
  {
    title: 'Micro Campaign Builder',
    href: '/micro-campaign-link-builder',
    description: 'Build targeted micro-campaigns with UTM tracking, audience segmentation, and conversion optimization.',
    icon: '🚀',
    gradient: 'from-cyan-500 to-cyan-600',
    features: ['UTM Tracking', 'Audience Targeting', 'A/B Testing', 'Conversion Tracking']
  }
];

const integrationFeatures = [
  { name: 'REST API', icon: '⚡', description: 'Comprehensive API for all platform features' },
  { name: 'Webhooks', icon: '🔔', description: 'Real-time event notifications' },
  { name: 'SDKs', icon: '🛠️', description: 'JavaScript, Python, PHP, and more' },
  { name: 'Zapier', icon: '🔗', description: 'Connect with 5000+ apps' },
  { name: 'Analytics Export', icon: '📊', description: 'CSV, JSON, and database exports' },
  { name: 'Custom Integrations', icon: '🎯', description: 'Enterprise-grade custom solutions' }
];

export default function FeaturesPage() {
  return (
    <>
      <SEOHead
        title="Smart Link Platform Features - Complete AI-Powered Solution | Universal Link"
        description="Explore all Universal Link platform features: dynamic link builder, AI analytics, QR generator, context-aware management, and more. Complete smart link ecosystem."
        keywords="smart link platform features, dynamic link builder, AI-powered link analytics, context-aware link management"
        canonical="/features"
      />

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
        <Navigation />

        {/* Hero Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <div className="inline-block px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium mb-6">
                {<Icon name='Rocket' decorative />} Complete Smart Link Ecosystem
              </div>
              
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
                All Platform <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Features</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto mb-8 leading-relaxed">
                Discover the complete suite of AI-powered tools for creating, managing, and optimizing smart links. 
                From dynamic link building to advanced analytics, we've got everything you need.
              </p>
            </div>
          </div>
        </section>

        {/* AI-Powered Features */}
        <section className="py-20 bg-white/50 dark:bg-gray-800/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                AI-Powered Intelligence
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Advanced artificial intelligence features that make your links smarter and more effective.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {aiFeatures.map((feature, index) => (
                <Link
                  key={feature.href}
                  href={feature.href}
                  className="group relative bg-white dark:bg-gray-800 rounded-3xl p-8 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-gray-200/50 dark:border-gray-700/50"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`absolute -inset-1 bg-gradient-to-r ${feature.gradient} rounded-3xl blur-2xl opacity-0 group-hover:opacity-20 transition duration-1000`}></div>
                  
                  <div className="relative">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center">
                        <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center text-white text-2xl mr-4 group-hover:scale-110 transition-transform`}>
                          {feature.icon}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all">
                            {feature.title}
                          </h3>
                          {feature.badge && (
                            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${
                              feature.badge === 'Most Popular' 
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                                : 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
                            }`}>
                              {feature.badge}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 leading-relaxed">
                      {feature.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      {feature.features.map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${feature.gradient}`}></span>
                          <span className="text-gray-700 dark:text-gray-300 text-sm">{item}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold group-hover:gap-2 transition-all">
                      Explore Feature <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Platform Capabilities
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Comprehensive tools for every aspect of smart link management and optimization.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {platformFeatures.map((feature, index) => (
                <Link
                  key={feature.href}
                  href={feature.href}
                  className="group bg-white dark:bg-gray-800 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200/50 dark:border-gray-700/50"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white text-xl mb-6 group-hover:scale-110 transition-transform`}>
                    {feature.icon}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-2 mb-6">
                    {feature.features.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${feature.gradient}`}></span>
                        <span className="text-gray-700 dark:text-gray-300 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 font-medium text-sm transition-colors">
                    Learn More <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Integrations */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Seamless Integrations
              </h2>
              <p className="text-xl text-blue-100 max-w-3xl mx-auto">
                Connect Universal Link with your existing tools and workflows for maximum productivity.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {integrationFeatures.map((integration, index) => (
                <div
                  key={integration.name}
                  className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-center text-white hover:bg-white/20 transition-all duration-300 hover:scale-105"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="text-3xl mb-4">{integration.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{integration.name}</h3>
                  <p className="text-blue-100 text-sm">{integration.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-white dark:bg-gray-900">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Ready to Explore All Features?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Start with our most popular features or dive deep into the complete platform capabilities.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                href="/dynamic-link-builder"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                <span className="mr-2">{<Icon name='Link' decorative />}</span>
                Try Dynamic Links
                <span className="ml-2">→</span>
              </Link>
              <Link
                href="/ai-powered-link-analytics"
                className="inline-flex items-center px-8 py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-semibold rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300"
              >
                <span className="mr-2">{<Icon name='BarChart3' decorative />}</span>
                Explore AI Analytics
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
              <Link href="/create" className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm">
                Create First Link
              </Link>
              <Link href="/dashboard" className="text-purple-600 dark:text-purple-400 hover:underline font-medium text-sm">
                View Dashboard
              </Link>
              <Link href="/blog" className="text-green-600 dark:text-green-400 hover:underline font-medium text-sm">
                Read Blog
              </Link>
              <Link href="/pricing" className="text-orange-600 dark:text-orange-400 hover:underline font-medium text-sm">
                See Pricing
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}