import Link from 'next/link';
import { Facebook, Instagram, Youtube, Twitter, Linkedin, Github } from 'lucide-react';

interface SocialLinksProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'hover-scale';
}

const socialMedia = [
  {
    name: 'Facebook',
    href: 'https://facebook.com/universallink',
    icon: Facebook,
    color: 'hover:text-blue-600',
    bgColor: 'hover:bg-blue-50 dark:hover:bg-blue-900/20'
  },
  {
    name: 'Instagram', 
    href: 'https://instagram.com/universallink',
    icon: Instagram,
    color: 'hover:text-pink-600',
    bgColor: 'hover:bg-pink-50 dark:hover:bg-pink-900/20'
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@universallink',
    icon: Youtube,
    color: 'hover:text-red-600',
    bgColor: 'hover:bg-red-50 dark:hover:bg-red-900/20'
  },
  {
    name: 'Twitter',
    href: 'https://twitter.com/universallink',
    icon: Twitter,
    color: 'hover:text-blue-500',
    bgColor: 'hover:bg-blue-50 dark:hover:bg-blue-900/20'
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com/company/universal-link-platform',
    icon: Linkedin,
    color: 'hover:text-blue-700',
    bgColor: 'hover:bg-blue-50 dark:hover:bg-blue-900/20'
  },
  {
    name: 'GitHub',
    href: 'https://github.com/universallink',
    icon: Github,
    color: 'hover:text-gray-900 dark:hover:text-gray-100',
    bgColor: 'hover:bg-gray-50 dark:hover:bg-gray-800'
  }
];

export function SocialLinks({ 
  className = '',
  size = 'md',
  variant = 'default'
}: SocialLinksProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5', 
    lg: 'w-6 h-6'
  };

  const containerSizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-2.5'
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {socialMedia.map((social) => {
        const Icon = social.icon;
        return (
          <Link
            key={social.name}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              ${containerSizeClasses[size]}
              ${social.bgColor}
              ${social.color}
              text-gray-600 dark:text-gray-400
              rounded-lg
              transition-all duration-200
              ${variant === 'hover-scale' ? 'hover:scale-110' : ''}
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            `}
            aria-label={`Follow us on ${social.name}`}
          >
            <Icon className={sizeClasses[size]} />
          </Link>
        );
      })}
    </div>
  );
}

// Structured data for social media profiles
export const socialMediaStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Universal Link Platform",
  "sameAs": socialMedia.map(social => social.href)
};