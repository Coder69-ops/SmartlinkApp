import { Metadata } from 'next';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import SEOHead from '@/components/SEOHead';

export const metadata: Metadata = {
  title: 'AI-Powered Link Analytics - Smart URL Tracking & Insights | Universal Link',
  description: 'Advanced AI-powered link analytics platform with real-time tracking, predictive insights, and intelligent reporting. Optimize your smart links with machine learning-driven analytics.',
  keywords: [
    'AI-powered link analytics',
    'smart URL tracking tool',
    'intelligent link analytics',
    'AI link insights',
    'predictive link analytics',
    'machine learning link tracking',
    'smart analytics dashboard',
    'AI URL performance'
  ],
  openGraph: {
    title: 'AI-Powered Link Analytics - Smart Tracking & Predictive Insights',
    description: 'Leverage artificial intelligence to analyze link performance, predict trends, and optimize your URL strategy with advanced machine learning.',
    type: 'website',
  },
};

const analyticsFeatures = [
  {
    icon: '🤖',
    title: 'AI Predictive Analytics',
    description: 'Machine learning algorithms predict click patterns, optimal posting times, and audience behavior trends.',
    metric: '94% accuracy in predictions'
  },
  {
    icon: '📊',
    title: 'Real-Time Intelligence',
    description: 'Instant AI-powered insights on click performance, conversion rates, and user engagement patterns.',
    metric: 'Sub-second data processing'
  },
  {
    icon: '🎯',
    title: 'Smart Audience Segmentation',
    description: 'AI automatically segments your audience based on behavior, demographics, and engagement patterns.',
    metric: '12+ automatic segments'
  },
  {
    icon: '📈',
    title: 'Conversion Optimization',
    description: 'AI suggests link optimizations to improve conversion rates and maximize ROI automatically.',
    metric: 'Average 40% improvement'
  },
  {
    icon: '🔍',
    title: 'Anomaly Detection',
    description: 'Advanced algorithms detect unusual traffic patterns, potential fraud, and performance anomalies.',
    metric: '99.9% fraud detection rate'
  },
  {
    icon: '🌐',
    title: 'Geographic Intelligence',
    description: 'AI-powered geo-analytics with location-based insights and regional performance optimization.',
    metric: '200+ countries tracked'
  }
];

const aiCapabilities = [
  {
    title: 'Predictive Traffic Modeling',
    description: 'AI forecasts traffic patterns up to 30 days ahead with 94% accuracy',
    features: ['Peak time prediction', 'Seasonal trend analysis', 'Audience growth forecasting']
  },
  {
    title: 'Behavioral Pattern Recognition',
    description: 'Machine learning identifies user behavior patterns and engagement trends',
    features: ['Click sequence analysis', 'User journey mapping', 'Engagement scoring']
  },
  {
    title: 'Automated A/B Testing',
    description: 'AI automatically tests link variations and optimizes for best performance',
    features: ['Smart variant generation', 'Statistical significance', 'Auto-winner selection']
  },
  {
    title: 'Content Performance AI',
    description: 'Analyzes content effectiveness and suggests optimization strategies',
    features: ['Content scoring', 'Engagement prediction', 'Optimization recommendations']
  }
];

const analyticsMetrics = [
  { label: 'Click Accuracy', value: '99.99%', icon: '🎯' },
  { label: 'Data Processing Speed', value: '<100ms', icon: '⚡' },
  { label: 'Prediction Accuracy', value: '94%', icon: '🔮' },
  { label: 'Countries Tracked', value: '200+', icon: '🌍' },
  { label: 'Daily Events', value: '50M+', icon: '📊' },
  { label: 'AI Models', value: '12+', icon: '🤖' }
];

const testimonials = [
  {
    name: 'Dr. Jennifer Walsh',
    role: 'Data Scientist',
    company: 'Analytics Pro',
    content: 'The AI predictions are incredibly accurate. We\'ve improved our campaign performance by 60% using the smart insights.',
    rating: 5
  },
  {
    name: 'Marcus Thompson',
    role: 'Marketing Analytics Manager',
    company: 'GrowthTech',
    content: 'Best AI-powered analytics platform we\'ve used. The anomaly detection saved us from a major bot attack.',
    rating: 5
  },
  {
    name: 'Lisa Chen',
    role: 'Performance Marketing Director',
    company: 'Digital Dynamics',
    content: 'The predictive analytics help us optimize campaigns before they even launch. Game-changing technology.',
    rating: 5
  }
];

export default function AIPoweredLinkAnalyticsPage() {
  return (
    <>
      <SEOHead
        title="AI-Powered Link Analytics - Smart URL Tracking & Insights | Universal Link"
        description="Advanced AI-powered link analytics platform with real-time tracking, predictive insights, and intelligent reporting. Optimize your smart links with machine learning-driven analytics."
        keywords="AI-powered link analytics, smart URL tracking tool, intelligent link analytics, AI link insights, predictive link analytics"
        canonical="/ai-powered-link-analytics"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "AI-Powered Link Analytics",
          "description": "Advanced AI-powered link analytics platform with predictive insights and machine learning-driven optimization",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "featureList": [
            "AI Predictive Analytics",
            "Real-Time Intelligence",
            "Smart Audience Segmentation",
            "Conversion Optimization",
            "Anomaly Detection"
          ]
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-pink-900/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>
          <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-24">
            <div className="text-center mb-16">
              <div className="inline-block px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium mb-6">
                {<Icon name='Robot' decorative />} Powered by Advanced AI & Machine Learning
              </div>
              
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
                <span className="block">AI-Powered</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  Link Analytics
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto mb-8 leading-relaxed">
                Transform your link tracking with <strong>artificial intelligence</strong>. Get predictive insights, 
                automated optimization, and <strong>smart URL tracking</strong> that learns from your data.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  aria-label="Try AI analytics"
                >
                  <span className="mr-2">{<Icon name='Rocket' decorative />}</span>
                  Try AI Analytics Free
                  <span className="ml-2">→</span>
                </Link>
                <Link
                  href="#demo"
                  className="inline-flex items-center px-8 py-4 border-2 border-purple-600 text-purple-600 dark:text-purple-400 font-semibold rounded-2xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-300"
                  aria-label="View live demo"
                >
                  <span className="mr-2">{<Icon name='BarChart3' decorative />}</span>
                  View Live Demo
                </Link>
              </div>

              {/* AI Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-4xl mx-auto">
                {analyticsMetrics.map((metric, index) => (
                  <div
                    key={metric.label}
                    className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-lg p-4 rounded-xl text-center"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="text-2xl mb-2">{metric.icon}</div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{metric.value}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Features Section */}
        <section className="py-20 bg-white/50 dark:bg-gray-800/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Advanced AI Analytics Features
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Experience the future of link tracking with our <strong>AI-powered analytics platform</strong> 
                that provides intelligent insights and automated optimization.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {analyticsFeatures.map((feature, index) => (
                <div
                  key={feature.title}
                  className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-purple-200/50 dark:border-purple-700/50"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {feature.description}
                  </p>
                  <div className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium">
                    {feature.metric}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Capabilities Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Intelligent Analytics Capabilities
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Our <strong>smart URL tracking tool</strong> uses multiple AI models to provide 
                comprehensive insights and automated optimizations.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {aiCapabilities.map((capability, index) => (
                <div
                  key={capability.title}
                  className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/20 p-8 rounded-2xl shadow-lg border border-purple-200/50 dark:border-purple-700/50"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    {capability.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {capability.description}
                  </p>
                  <div className="space-y-2">
                    {capability.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                        <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Section */}
        <section id="demo" className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                See AI Analytics in Action
              </h2>
              <p className="text-xl text-purple-100 max-w-3xl mx-auto">
                Watch how our AI-powered platform analyzes link performance and provides 
                intelligent recommendations in real-time.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12">
              <div className="aspect-video bg-gradient-to-br from-white/20 to-purple-600/20 rounded-2xl flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">{<Icon name='BarChart3' decorative />}</div>
                  <h3 className="text-2xl font-bold mb-2">Interactive Demo</h3>
                  <p className="text-purple-100 mb-6">
                    Experience real-time AI analytics with sample data
                  </p>
                  <button className="px-6 py-3 bg-white text-purple-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors">
                    Launch Demo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Trusted by Data-Driven Teams
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                See how teams use our AI-powered link analytics to make smarter decisions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.name}
                  className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-xl">⭐</span>
                    ))}
                  </div>
                  <p className="text-lg mb-6 leading-relaxed text-gray-700 dark:text-gray-300">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-bold text-lg text-gray-900 dark:text-white">{testimonial.name}</div>
                    <div className="text-purple-600 dark:text-purple-400">{testimonial.role}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-sm">{testimonial.company}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-purple-900/20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Start Using AI Analytics Today
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of marketers using <strong>AI-powered link analytics</strong> to 
              optimize their campaigns and maximize ROI.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link
                href="/dashboard"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                <span className="mr-2">{<Icon name='Robot' decorative />}</span>
                Start AI Analysis
                <span className="ml-2">→</span>
              </Link>
              <Link
                href="/create"
                className="inline-flex items-center px-8 py-4 border-2 border-purple-600 text-purple-600 dark:text-purple-400 font-semibold rounded-2xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-300"
              >
                <span className="mr-2">{<Icon name='Link' decorative />}</span>
                Create Smart Link
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <span>✓ Free AI insights</span>
              <span>✓ Real-time predictions</span>
              <span>✓ Automated optimization</span>
              <span>✓ Expert support</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}