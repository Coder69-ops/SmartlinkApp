import { Metadata } from 'next';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import SEOHead from '@/components/SEOHead';

export const metadata: Metadata = {
  title: 'Dynamic Link Builder - Create Context-Aware Smart Links | Universal Link',
  description: 'Build intelligent links that adapt to user context, device, and behavior with our AI-powered dynamic link builder. Create smart URLs with micro-expansions and real-time analytics.',
  keywords: [
    'dynamic link builder',
    'context-aware links',
    'smart link creation',
    'adaptive URLs',
    'intelligent link building',
    'context-sensitive links',
    'dynamic URL generator',
    'smart link platform'
  ],
  openGraph: {
    title: 'Dynamic Link Builder - AI-Powered Smart Link Creation',
    description: 'Transform any URL into an intelligent, context-aware link that adapts to your audience and drives results.',
    type: 'website',
  },
};

const features = [
  {
    icon: '🎯',
    title: 'Context Detection',
    description: 'Automatically detects user context including device, location, time, and referrer to optimize link behavior.'
  },
  {
    icon: '🔄',
    title: 'Dynamic Behavior',
    description: 'Links adapt their destination and content based on real-time conditions and user preferences.'
  },
  {
    icon: '📊',
    title: 'Smart Analytics',
    description: 'Track performance across different contexts with detailed insights into user behavior patterns.'
  },
  {
    icon: '⚡',
    title: 'Instant Optimization',
    description: 'AI-powered optimization suggests the best link variations for maximum engagement.'
  },
  {
    icon: '🌐',
    title: 'Multi-Platform Support',
    description: 'Works seamlessly across web, mobile, email, social media, and QR code campaigns.'
  },
  {
    icon: '🔒',
    title: 'Enterprise Security',
    description: 'Advanced security features including link expiration, password protection, and access control.'
  }
];

const useCases = [
  {
    title: 'E-commerce Marketing',
    description: 'Show different products based on user location, device, or previous browsing history.',
    example: 'Redirect mobile users to app store, desktop users to website checkout.'
  },
  {
    title: 'Event Promotion',
    description: 'Display timezone-appropriate event information and localized registration forms.',
    example: 'Show event times in user\'s local timezone with region-specific tickets.'
  },
  {
    title: 'Content Personalization',
    description: 'Serve personalized content based on user preferences and engagement history.',
    example: 'Show beginner tutorials to new users, advanced content to returning visitors.'
  },
  {
    title: 'A/B Testing',
    description: 'Automatically split traffic between different landing pages for optimization.',
    example: 'Test different pricing pages and automatically route to highest-converting version.'
  }
];

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Marketing Director',
    company: 'TechFlow Inc.',
    content: 'The dynamic link builder increased our conversion rates by 35%. The context-aware features are incredible.',
    rating: 5
  },
  {
    name: 'Michael Chen',
    role: 'E-commerce Manager',
    company: 'Retail Plus',
    content: 'Game-changer for our mobile campaigns. Links automatically adapt to show the right content for each device.',
    rating: 5
  },
  {
    name: 'Emily Rodriguez',
    role: 'Digital Strategist',
    company: 'Growth Agency',
    content: 'Best dynamic link builder we\'ve used. The AI suggestions are spot-on and save us hours of testing.',
    rating: 5
  }
];

export default function DynamicLinkBuilderPage() {
  return (
    <>
      <SEOHead
        title="Dynamic Link Builder - Create Context-Aware Smart Links | Universal Link"
        description="Build intelligent links that adapt to user context, device, and behavior with our AI-powered dynamic link builder. Create smart URLs with micro-expansions and real-time analytics."
        keywords="dynamic link builder, context-aware links, smart link creation, adaptive URLs, intelligent link building"
        canonical="/dynamic-link-builder"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Dynamic Link Builder",
          "description": "AI-powered dynamic link builder that creates context-aware smart links",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "featureList": [
            "Context Detection",
            "Dynamic Behavior",
            "Smart Analytics",
            "AI Optimization",
            "Multi-Platform Support"
          ]
        }}
      />

  <div id="main-content" className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
          <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-24">
            <div className="text-center mb-16">
              <div className="inline-block px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium mb-6">
                {<Icon name='Rocket' decorative />} AI-Powered Link Intelligence
              </div>
              
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
                <span className="block">Dynamic Link Builder</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  That Thinks & Adapts
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto mb-8 leading-relaxed">
                Create <strong>context-aware smart links</strong> that automatically adapt to user device, location, 
                time, and behavior. Build intelligent URLs with AI-powered micro-expansions and real-time optimization.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <Link
                  href="/create"
                  className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  aria-label="Create dynamic link"
                >
                  <span className="mr-2">{<Icon name='Link' decorative />}</span>
                  Build Dynamic Link Now
                  <span className="ml-2">→</span>
                </Link>
                <Link
                  href="#demo"
                  className="inline-flex items-center px-8 py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-semibold rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300"
                  aria-label="Watch demo"
                >
                  <span className="mr-2">{<Icon name='Play' decorative />}</span>
                  Watch Demo
                </Link>
              </div>

              {/* Social Proof */}
              <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⭐</span>
                  <span><strong>4.9/5</strong> from 1,200+ users</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{<Icon name='Rocket' decorative />}</span>
                  <span><strong>50M+</strong> smart links created</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{<Icon name='TrendingUp' decorative />}</span>
                  <span><strong>35%</strong> avg. conversion increase</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-white/50 dark:bg-gray-800/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Why Choose Our Dynamic Link Builder?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                The most advanced <strong>context-aware link creation</strong> platform with AI-powered optimization 
                and intelligent behavior adaptation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Real-World Dynamic Link Applications
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                See how businesses use our <strong>dynamic link builder</strong> to create 
                context-aware experiences that drive results.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {useCases.map((useCase, index) => (
                <div
                  key={useCase.title}
                  className="bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/20 p-8 rounded-2xl shadow-lg"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    {useCase.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {useCase.description}
                  </p>
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-xl">
                    <p className="text-blue-800 dark:text-blue-300 font-medium">
                      <strong>Example:</strong> {useCase.example}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                What Our Users Say
              </h2>
              <p className="text-xl text-blue-100 max-w-3xl mx-auto">
                Join thousands of marketers and businesses who trust our dynamic link builder.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.name}
                  className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl text-white"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-xl">⭐</span>
                    ))}
                  </div>
                  <p className="text-lg mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-bold text-lg">{testimonial.name}</div>
                    <div className="text-blue-200">{testimonial.role}</div>
                    <div className="text-blue-300 text-sm">{testimonial.company}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-white dark:bg-gray-900">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Ready to Build Dynamic Links?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Start creating <strong>context-aware smart links</strong> that adapt to your audience 
              and maximize conversions. No credit card required.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link
                href="/create"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                <span className="mr-2">{<Icon name='Rocket' decorative />}</span>
                Start Building Free
                <span className="ml-2">→</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center px-8 py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-semibold rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300"
              >
                <span className="mr-2">{<Icon name='BarChart3' decorative />}</span>
                View Dashboard
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <span>✓ Free forever plan</span>
              <span>✓ No setup fees</span>
              <span>✓ Cancel anytime</span>
              <span>✓ 24/7 support</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}