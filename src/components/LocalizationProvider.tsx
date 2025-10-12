'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Icon } from './ui/Icon';

type Theme = 'default' | 'bangladesh' | 'campus' | 'business' | 'dark';
type Language = 'en' | 'bn';
type Region = 'BD' | 'US' | 'IN' | 'global';

interface ContextTheme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    muted: string;
  };
  fonts: {
    primary: string;
    secondary: string;
    mono: string;
  };
  borderRadius: string;
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
}

interface LocalizationContext {
  theme: Theme;
  language: Language;
  region: Region;
  device: 'mobile' | 'tablet' | 'desktop';
  isRTL: boolean;
  contextualTheme: ContextTheme;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  setRegion: (region: Region) => void;
  t: (key: string) => string;
}

const themes: Record<Theme, ContextTheme> = {
  default: {
    colors: {
      primary: '#3B82F6',
      secondary: '#8B5CF6',
      accent: '#10B981',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#1F2937',
      muted: '#6B7280'
    },
    fonts: {
      primary: 'Inter, system-ui, sans-serif',
      secondary: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace'
    },
    borderRadius: '0.75rem',
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
    }
  },
  bangladesh: {
    colors: {
      primary: '#006A4E', // Bangladesh green
      secondary: '#F42A41', // Bangladesh red
      accent: '#FFD700', // Golden yellow
      background: '#F0F9F5',
      surface: '#FFFFFF',
      text: '#1A202C',
      muted: '#4A5568'
    },
    fonts: {
      primary: 'Noto Sans Bengali, system-ui, sans-serif',
      secondary: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace'
    },
    borderRadius: '0.5rem',
    shadows: {
      sm: '0 2px 4px 0 rgb(0 106 78 / 0.1)',
      md: '0 4px 8px -1px rgb(0 106 78 / 0.15)',
      lg: '0 12px 20px -3px rgb(0 106 78 / 0.2)'
    }
  },
  campus: {
    colors: {
      primary: '#7C3AED',
      secondary: '#EC4899',
      accent: '#F59E0B',
      background: '#FAF5FF',
      surface: '#FFFFFF',
      text: '#581C87',
      muted: '#8B5CF6'
    },
    fonts: {
      primary: 'Poppins, system-ui, sans-serif',
      secondary: 'Inter, system-ui, sans-serif',
      mono: 'Fira Code, monospace'
    },
    borderRadius: '1rem',
    shadows: {
      sm: '0 2px 4px 0 rgb(124 58 237 / 0.1)',
      md: '0 6px 12px -2px rgb(124 58 237 / 0.15)',
      lg: '0 16px 24px -4px rgb(124 58 237 / 0.2)'
    }
  },
  business: {
    colors: {
      primary: '#1E40AF',
      secondary: '#059669',
      accent: '#DC2626',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      muted: '#475569'
    },
    fonts: {
      primary: 'Inter, system-ui, sans-serif',
      secondary: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace'
    },
    borderRadius: '0.375rem',
    shadows: {
      sm: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
    }
  },
  dark: {
    colors: {
      primary: '#60A5FA',
      secondary: '#A78BFA',
      accent: '#34D399',
      background: '#0F172A',
      surface: '#1E293B',
      text: '#F1F5F9',
      muted: '#94A3B8'
    },
    fonts: {
      primary: 'Inter, system-ui, sans-serif',
      secondary: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace'
    },
    borderRadius: '0.75rem',
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.5)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.4)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.3)'
    }
  }
};

// Localization strings
const translations = {
  en: {
    'dashboard.title': 'Smart Links',
    'dashboard.subtitle': 'Manage and analyze your intelligent links',
    'dashboard.create': 'Create Link',
    'dashboard.search': 'Search links...',
    'dashboard.filter.all': 'All Links',
    'dashboard.filter.active': 'Active',
    'dashboard.filter.expired': 'Expired',
    'dashboard.noLinks': 'No links found',
    'dashboard.noLinksDescription': 'Get started by creating your first smart link',
    'analytics.totalClicks': 'Total Clicks',
    'analytics.uniqueVisitors': 'Unique Visitors',
    'analytics.clicksByCountry': 'Clicks by Country',
    'analytics.deviceTypes': 'Device Types',
    'expansion.affiliateConsent': 'Affiliate Consent Shield',
    'expansion.eventRsvp': 'Event RSVP',
    'expansion.poll': 'Poll',
    'expansion.fileUpload': 'File Upload',
    'expansion.feedbackGate': 'Feedback Gate',
    'growth.leaderboard': 'Campus Leaderboard',
    'growth.referrals': 'Invite Friends & Earn',
    'growth.achievements': 'Achievements',
    'profile.settings': 'Profile Settings',
    'upgrade.title': 'Upgrade to Pro',
    'upgrade.description': 'Unlock advanced features',
    'time.morning': 'Good morning',
    'time.afternoon': 'Good afternoon',
    'time.evening': 'Good evening'
  },
  bn: {
    'dashboard.title': 'স্মার্ট লিঙ্ক',
    'dashboard.subtitle': 'আপনার বুদ্ধিমান লিঙ্কগুলি পরিচালনা এবং বিশ্লেষণ করুন',
    'dashboard.create': 'লিঙ্ক তৈরি করুন',
    'dashboard.search': 'লিঙ্ক অনুসন্ধান...',
    'dashboard.filter.all': 'সব লিঙ্ক',
    'dashboard.filter.active': 'সক্রিয়',
    'dashboard.filter.expired': 'মেয়াদ শেষ',
    'dashboard.noLinks': 'কোনো লিঙ্ক পাওয়া যায় নি',
    'dashboard.noLinksDescription': 'আপনার প্রথম স্মার্ট লিঙ্ক তৈরি করে শুরু করুন',
    'analytics.totalClicks': 'মোট ক্লিক',
    'analytics.uniqueVisitors': 'অনন্য দর্শক',
    'analytics.clicksByCountry': 'দেশ অনুযায়ী ক্লিক',
    'analytics.deviceTypes': 'ডিভাইসের ধরন',
    'expansion.affiliateConsent': 'অ্যাফিলিয়েট সম্মতি ঢাল',
    'expansion.eventRsvp': 'ইভেন্ট আরএসভিপি',
    'expansion.poll': 'পোল',
    'expansion.fileUpload': 'ফাইল আপলোড',
    'expansion.feedbackGate': 'ফিডব্যাক গেট',
    'growth.leaderboard': 'ক্যাম্পাস লিডারবোর্ড',
    'growth.referrals': 'বন্ধুদের আমন্ত্রণ জানান ও উপার্জন করুন',
    'growth.achievements': 'অর্জন',
    'profile.settings': 'প্রোফাইল সেটিংস',
    'upgrade.title': 'প্রো-তে আপগ্রেড করুন',
    'upgrade.description': 'উন্নত বৈশিষ্ট্য আনলক করুন',
    'time.morning': 'সুপ্রভাত',
    'time.afternoon': 'শুভ বিকেল',
    'time.evening': 'শুভ সন্ধ্যা'
  }
};

const LocalizationContext = createContext<LocalizationContext | undefined>(undefined);

interface LocalizationProviderProps {
  children: ReactNode;
  initialTheme?: Theme;
  initialLanguage?: Language;
  initialRegion?: Region;
}

export function LocalizationProvider({ 
  children,
  initialTheme = 'default',
  initialLanguage = 'en',
  initialRegion = 'global'
}: LocalizationProviderProps) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [region, setRegion] = useState<Region>(initialRegion);
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  // Auto-detect theme based on region and time
  useEffect(() => {
    const hour = new Date().getHours();
    const userAgent = navigator.userAgent;
    
    // Device detection
    if (/iPhone|iPad|iPod|Android/i.test(userAgent)) {
      setDevice('mobile');
    } else if (/iPad/i.test(userAgent)) {
      setDevice('tablet');
    }

    // Auto-theme based on region
    if (region === 'BD' && theme === 'default') {
      setTheme('bangladesh');
      setLanguage('bn');
    }

    // Auto dark mode in evening
    if (hour >= 18 || hour <= 6) {
      // Could auto-enable dark theme
    }
  }, [region, theme]);

  // Apply CSS custom properties for theming
  useEffect(() => {
    const root = document.documentElement;
    const currentTheme = themes[theme];
    
    Object.entries(currentTheme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    
    root.style.setProperty('--font-primary', currentTheme.fonts.primary);
    root.style.setProperty('--font-secondary', currentTheme.fonts.secondary);
    root.style.setProperty('--font-mono', currentTheme.fonts.mono);
    root.style.setProperty('--border-radius', currentTheme.borderRadius);
    
    Object.entries(currentTheme.shadows).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${key}`, value);
    });

    // Add Bengali font if needed
    if (language === 'bn' && !document.querySelector('link[href*="Noto+Sans+Bengali"]')) {
      const link = document.createElement('link');
      link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@300;400;500;600;700&display=swap';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
  }, [theme, language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  const contextualTheme: ContextTheme = themes[theme];
  const isRTL = false; // Could be expanded for Arabic/Hebrew support

  const value: LocalizationContext = {
    theme,
    language,
    region,
    device,
    isRTL,
    contextualTheme,
    setTheme,
    setLanguage,
    setRegion,
    t
  };

  return (
    <LocalizationContext.Provider value={value}>
      <div className={`theme-${theme} lang-${language} region-${region} device-${device}`}>
        {children}
      </div>
    </LocalizationContext.Provider>
  );
}

export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
}

// Theme selector component
export function ThemeSelector({ className = '' }: { className?: string }) {
  const { theme, setTheme, language, setLanguage, region, setRegion, t } = useLocalization();

  return (
    <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700/50 shadow-lg p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Customize Experience</h3>
      
      <div className="space-y-6">
        {/* Theme Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Theme</label>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(themes).map(([key, themeData]) => (
              <button
                key={key}
                onClick={() => setTheme(key as Theme)}
                className={`
                  p-3 rounded-xl border-2 transition-all duration-200 text-left
                  ${theme === key 
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                  }
                `}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: themeData.colors.primary }}
                  />
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: themeData.colors.secondary }}
                  />
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: themeData.colors.accent }}
                  />
                </div>
                <div className="font-medium text-sm capitalize text-gray-900 dark:text-white">{key}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Language Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Language</label>
          <div className="flex space-x-3">
            <button
              onClick={() => setLanguage('en')}
              className={`
                flex-1 p-3 rounded-xl border-2 transition-all duration-200
                ${language === 'en' 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                }
              `}
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="Globe" size={16} className="text-current" aria-label="English" />
                English
              </span>
            </button>
            <button
              onClick={() => setLanguage('bn')}
              className={`
                flex-1 p-3 rounded-xl border-2 transition-all duration-200
                ${language === 'bn' 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                }
              `}
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="Globe" size={16} className="text-current" aria-label="Bengali" />
                বাংলা
              </span>
            </button>
          </div>
        </div>

        {/* Region Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Region</label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as Region)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            <option value="global">Global</option>
            <option value="BD">Bangladesh</option>
            <option value="US">United States</option>
            <option value="IN">India</option>
          </select>
        </div>

        {/* Preview */}
        <div className="pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-600 mb-2">Preview:</div>
          <div 
            className="p-4 rounded-xl text-white"
            style={{ 
              backgroundColor: themes[theme].colors.primary,
              fontFamily: themes[theme].fonts.primary
            }}
          >
            <div className="font-semibold">{t('dashboard.title')}</div>
            <div className="text-sm opacity-90">{t('dashboard.subtitle')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}