import { Metadata } from 'next';
import Link from 'next/link';
import { BlogSEO } from '@/components/SEOHead';

// Blog categories targeting different keyword clusters
const blogCategories = [
  {
    name: 'Dynamic Link Building',
    slug: 'dynamic-link-building',
    description: 'Master the art of creating intelligent, context-aware links',
    color: 'blue',
    keywords: ['dynamic link builder', 'context-aware links', 'smart link creation']
  },
  {
    name: 'AI Analytics',
    slug: 'ai-analytics', 
    description: 'Leverage AI-powered insights for link performance optimization',
    color: 'purple',
    keywords: ['AI-powered link analytics', 'smart URL tracking', 'link intelligence']
  },
  {
    name: 'Campaign Management',
    slug: 'campaign-management',
    description: 'Build and optimize micro-campaigns with smart link technology',
    color: 'green',
    keywords: ['micro campaign builder', 'ephemeral links', 'campaign analytics']
  },
  {
    name: 'QR Code Marketing',
    slug: 'qr-code-marketing',
    description: 'Transform QR codes into powerful marketing tools',
    color: 'pink',
    keywords: ['QR code generator', 'branded QR codes', 'QR analytics']
  },
  {
    name: 'Link Optimization',
    slug: 'link-optimization',
    description: 'Best practices for link performance and user experience',
    color: 'indigo',
    keywords: ['link optimization', 'URL performance', 'conversion tracking']
  }
];

// Featured blog posts targeting primary SEO keywords
const featuredPosts = [
  {
    title: 'The Complete Guide to Dynamic Link Building in 2025',
    slug: 'complete-guide-dynamic-link-building',
    excerpt: 'Master the art of creating dynamic links that adapt to user context, device, and behavior. Learn advanced techniques for building intelligent link experiences.',
    category: 'dynamic-link-building',
    readTime: '12 min read',
    publishedAt: '2024-12-10',
    author: 'Sarah Johnson',
    image: '/blog/dynamic-link-building-guide.jpg',
    featured: true,
    keywords: ['dynamic link builder', 'context-aware link management', 'smart link creation'],
    tags: ['dynamic links', 'link building', 'smart links', 'AI links']
  },
  {
    title: 'How AI Context Detection Transforms URL Management',
    slug: 'ai-context-detection-transforms-url-management',
    excerpt: 'Discover how artificial intelligence revolutionizes link management by automatically detecting content context and suggesting optimal micro-expansions.',
    category: 'ai-analytics',
    readTime: '10 min read',
    publishedAt: '2024-12-09',
    author: 'David Chen',
    image: '/blog/ai-context-detection.jpg',
    featured: true,
    keywords: ['AI context detection links', 'AI-powered link analytics', 'smart URL tracking tool'],
    tags: ['AI links', 'context detection', 'link analytics', 'machine learning']
  },
  {
    title: 'QR Code Generator Best Practices for Marketing Success',
    slug: 'qr-code-generator-best-practices-2025',
    excerpt: 'Learn professional strategies for creating, customizing, and tracking QR codes that drive engagement and conversions in your marketing campaigns.',
    category: 'qr-code-marketing',
    readTime: '8 min read',
    publishedAt: '2024-12-08',
    author: 'Maria Rodriguez',
    image: '/blog/qr-code-best-practices.jpg',
    featured: true,
    keywords: ['QR code link generator', 'branded short link platform', 'QR code marketing'],
    tags: ['QR codes', 'mobile marketing', 'branded links', 'conversion tracking']
  }
];

export const metadata: Metadata = {
  title: 'Smart Link Blog - AI-Powered Link Building & Analytics Insights',
  description: 'Expert insights on dynamic link building, AI-powered analytics, QR code marketing, and smart URL tracking. Learn from industry professionals.',
  keywords: [
    'smart link blog',
    'dynamic link building',
    'AI link analytics',
    'QR code marketing',
    'URL shortener tips',
    'link optimization',
    'campaign management',
    'branded links',
    'micro campaigns'
  ],
  openGraph: {
    title: 'Smart Link Blog - Expert Insights & Best Practices',
    description: 'Latest trends and expert advice on smart link technology, AI analytics, and digital marketing optimization.',
    type: 'website',
  },
};

export default function BlogPage() {
  return (
    <>
      <BlogSEO
        title="Smart Link Blog - AI-Powered Link Building & Analytics Insights"
        description="Expert insights on dynamic link building, AI-powered analytics, QR code marketing, and smart URL tracking. Learn from industry professionals."
        publishedTime="2024-12-10T00:00:00Z"
        author="Universal Link Team"
        category="Technology"
        canonical="/blog"
        tags={['smart links', 'AI analytics', 'link building', 'QR codes']}
      />
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
        {/* Header */}
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
                Smart Link <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Blog</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Expert insights on <strong>dynamic link building</strong>, <strong>AI-powered analytics</strong>, 
                and cutting-edge strategies for smart link management.
              </p>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-12">
          {/* Categories */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              Explore by Category
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogCategories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/blog/category/${category.slug}`}
                  className="group block p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  <div className={`w-12 h-12 bg-gradient-to-br from-${category.color}-500 to-${category.color}-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <span className="text-white text-xl font-bold">
                      {category.name.charAt(0)}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                    {category.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {category.keywords.slice(0, 2).map((keyword) => (
                      <span
                        key={keyword}
                        className={`px-2 py-1 text-xs font-medium bg-${category.color}-100 dark:bg-${category.color}-900/30 text-${category.color}-700 dark:text-${category.color}-300 rounded-lg`}
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Featured Posts */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              Featured Articles
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {featuredPosts.map((post, index) => (
                <article
                  key={post.slug}
                  className={`group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 ${
                    index === 0 ? 'lg:col-span-2 xl:col-span-1' : ''
                  }`}
                >
                  <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="inline-block px-3 py-1 text-xs font-medium bg-white/20 backdrop-blur-sm text-white rounded-full mb-2">
                        {blogCategories.find(cat => cat.slug === post.category)?.name}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                      <span>{post.author}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                      <span>•</span>
                      <time dateTime={post.publishedAt}>
                        {new Date(post.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </time>
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      <Link href={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium text-sm hover:gap-3 transition-all duration-200"
                    >
                      Read More
                      <span>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Newsletter Signup */}
          <section className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Stay Updated with Smart Link Insights
            </h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Get weekly insights on <strong>dynamic link building</strong>, <strong>AI analytics</strong>, 
              and the latest trends in smart link technology.
            </p>
            <form className="max-w-md mx-auto flex gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-xl text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"
                required
              />
              <button
                type="submit"
                className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </section>
        </main>
      </div>
    </>
  );
}