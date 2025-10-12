'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@/components/ui';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/Tooltip';
import { Moon, Sun, Menu } from 'lucide-react';

interface ContextInfo {
  device: 'mobile' | 'desktop' | 'tablet';
  country: string;
  hour: number;
  timezone: string;
}

interface TeamStats {
  totalLinks: number;
  totalClicks: number;
  activeMembers: number;
  planType: 'free' | 'pro' | 'team';
}

interface FloatingNavProps {
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
  context: ContextInfo;
  teamStats: TeamStats;
  onProfileClick: () => void;
  onUpgradeClick: () => void;
  className?: string;
}

export default function FloatingNav({ 
  user, 
  context, 
  teamStats, 
  onProfileClick, 
  onUpgradeClick,
  className = '' 
}: FloatingNavProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timer);
    };
  }, []);

  const getDeviceIcon = () => {
    switch (context.device) {
      case 'mobile':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a1 1 0 001-1V4a1 1 0 00-1-1H8a1 1 0 00-1 1v16a1 1 0 001 1z" />
          </svg>
        );
      case 'tablet':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
    }
  };

  const getPlanBadgeColor = () => {
    switch (teamStats.planType) {
      case 'pro':
        return 'bg-gradient-to-r from-purple-500 to-purple-600';
      case 'team':
        return 'bg-gradient-to-r from-emerald-500 to-emerald-600';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-500';
    }
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <TooltipProvider>
      <nav className={cn(
      'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300',
      isScrolled ? 'scale-95 shadow-2xl' : 'shadow-xl',
      'w-[95%] max-w-7xl',
      className
    )}>
      <div className="relative">
        {/* Glassmorphic background */}
        <div className={cn(
          'absolute inset-0 backdrop-blur-md rounded-2xl border',
          'bg-background/80 border-border/50'
        )} />
        
        {/* Gradient glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 rounded-2xl blur-xl opacity-60" />
        
        {/* Content */}
        <div className="relative px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between">
            {/* Left side - Logo & Brand */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2 group">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-white font-bold text-sm">SL</span>
                </div>
                <span className="hidden sm:inline font-semibold text-foreground group-hover:text-primary transition-colors">
                  SmartLink
                </span>
              </Link>
              
              <button
                onClick={toggleMobileMenu}
                className="ml-4 p-2 rounded-lg bg-background/50 hover:bg-accent transition-colors sm:hidden"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Center - Context Info & Stats (Hidden on mobile) */}
            <div className="hidden md:flex items-center space-x-6">
              {/* Context Info */}
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1" title={`Device: ${context.device}`}>
                  {getDeviceIcon()}
                  <span className="capitalize">{context.device}</span>
                </div>
                
                <div className="flex items-center space-x-1" title={`Location: ${context.country}`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{context.country}</span>
                </div>
                
                <div className="flex items-center space-x-1" title={`Time: ${formatTime()}`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{formatTime()}</span>
                </div>
              </div>

              {/* Team Stats */}
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-3 px-3 py-1.5 bg-background/50 rounded-lg">
                  <div className="text-center">
                    <div className="font-semibold text-primary">{teamStats.totalLinks}</div>
                    <div className="text-xs text-muted-foreground">Links</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-green-600 dark:text-green-500">{teamStats.totalClicks}</div>
                    <div className="text-xs text-muted-foreground">Clicks</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-secondary">{teamStats.activeMembers}</div>
                    <div className="text-xs text-muted-foreground">Active</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-lg"
                aria-label="Toggle theme"
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
              </Button>

              {/* Plan Badge & Upgrade */}
              <div className="hidden sm:flex items-center space-x-2">
                <div className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium text-white',
                  getPlanBadgeColor()
                )}>
                  {teamStats.planType.toUpperCase()}
                </div>

                {teamStats.planType === 'free' && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="gradient"
                        size="sm"
                        onClick={onUpgradeClick}
                        className="hidden sm:flex"
                      >
                        {<Icon name='Zap' decorative />} Upgrade
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Upgrade to Pro for more features
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>

              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="rounded-lg relative"
                  aria-label="Notifications"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6.5a.5.5 0 01-.5-.5v-11A6.5 6.5 0 0112.5 1H16a.5.5 0 01.5.5v4h-5A1.5 1.5 0 0010 7.5V19z" />
                  </svg>
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full" />
                </Button>

                {showNotifications && (
                  <div className="absolute top-full mt-2 right-0 w-80 bg-popover/95 backdrop-blur-sm rounded-xl shadow-2xl border border-border p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Notifications</h3>
                        <span className="text-xs text-muted-foreground">3 new</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <div className="text-sm font-medium">New click milestone!</div>
                          <div className="text-xs text-muted-foreground">Your link reached 100 clicks</div>
                        </div>
                        
                        <div className="p-3 bg-accent/10 rounded-lg">
                          <div className="text-sm font-medium">Expansion suggested</div>
                          <div className="text-xs text-muted-foreground">AI recommends adding RSVP to your event link</div>
                        </div>
                        
                        <div className="p-3 bg-secondary/10 rounded-lg">
                          <div className="text-sm font-medium">Team invite</div>
                          <div className="text-xs text-muted-foreground">John invited you to join "Campus Events"</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile */}
              <Button
                variant="ghost"
                onClick={onProfileClick}
                className="hidden sm:flex items-center space-x-2 rounded-lg group"
              >
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-br from-muted to-muted-foreground rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                )}
                <div className="text-left">
                  <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {user?.name || 'User'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {user?.email || 'user@example.com'}
                  </div>
                </div>
                <svg className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="sm:hidden fixed inset-x-0 top-20 p-4 bg-background/95 backdrop-blur-sm border-t border-border shadow-lg animate-slide-down">
          <div className="space-y-4">
            {/* Mobile Context Info */}
            <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2" title={`Device: ${context.device}`}>
                {getDeviceIcon()}
                <span className="capitalize">{context.device}</span>
              </div>
              
              <div className="flex items-center space-x-2" title={`Location: ${context.country}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{context.country}</span>
              </div>
            </div>

            {/* Mobile Stats */}
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center p-3 rounded-lg bg-background/50">
                <div className="font-semibold text-primary">{teamStats.totalLinks}</div>
                <div className="text-xs text-muted-foreground">Links</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-background/50">
                <div className="font-semibold text-green-600 dark:text-green-500">{teamStats.totalClicks}</div>
                <div className="text-xs text-muted-foreground">Clicks</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-background/50">
                <div className="font-semibold text-secondary">{teamStats.activeMembers}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="space-y-2">
              {teamStats.planType === 'free' && (
                <Button
                  variant="gradient"
                  onClick={onUpgradeClick}
                  className="w-full"
                >
                  {<Icon name='Zap' decorative />} Upgrade to {teamStats.planType === 'free' ? 'Pro' : 'Team'}
                </Button>
              )}
              <Button
                variant="outline"
                onClick={onProfileClick}
                className="w-full"
              >
                View Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
    </TooltipProvider>
  );
}