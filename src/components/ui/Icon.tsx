"use client";

import React, { createContext, useContext } from 'react';
// Lucide per-icon imports (used selectively below)
import {
  Home,
  Menu,
  X,
  Check,
  AlertTriangle,
  Info,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  Link as LucideLink,
  Share2,
  QrCode,
  Globe,
  Calendar,
  MapPin,
  Smartphone,
  Shield,
  Clock,
  User,
  Users,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Copy,
  CheckCircle as CheckCheck,
  Eye,
  EyeOff,
  Search,
  Plus,
  Minus,
  Trash2,
  Edit,
  Save,
  Star,
  StarHalf,
  Zap,
  Tag,
  Heart,
  MessageCircle,
  BarChart3,
  Play,
} from 'lucide-react';
// additional icons used by codemod replacements
import {
  Palette,
  Bot as Robot,
  ShoppingCart,
  Building,
  Tent,
  Book,
  Rocket,
  TrendingUp,
  Trophy,
  Sun,
  Moon,
  Hand,
  Target,
  Lock,
} from 'lucide-react';

// Heroicons fallback (outline)
import { ChevronRightIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

type IconName =
  | 'Home'
  | 'Menu'
  | 'X'
  | 'Check'
  | 'AlertTriangle'
  | 'Info'
  | 'ExternalLink'
  | 'ArrowRight'
  | 'ArrowUpRight'
  | 'Link'
  | 'Share2'
  | 'QrCode'
  | 'Globe'
  | 'Calendar'
  | 'MapPin'
  | 'Smartphone'
  | 'Shield'
  | 'Clock'
  | 'User'
  | 'Users'
  | 'Settings'
  | 'Download'
  | 'Upload'
  | 'RefreshCw'
  | 'Copy'
  | 'CheckCheck'
  | 'Eye'
  | 'EyeOff'
  | 'Search'
  | 'Plus'
  | 'Minus'
  | 'Trash2'
  | 'Edit'
  | 'Save'
  | 'Star'
  | 'StarHalf'
  | 'Zap'
  | 'Tag'
  | 'Heart'
  | 'MessageCircle'
  | 'BarChart3'
  | 'Play'
  | 'Palette'
  | 'Robot'
  | 'ShoppingCart'
  | 'Building'
  | 'Tent'
  | 'Book'
  | 'Rocket'
  | 'TrendingUp'
  | 'Trophy'
  | 'Sun'
  | 'Moon'
  | 'Hand'
  | 'Target'
  | 'Lock'
  | string; // allow custom/fallback

type IconProps = {
  name: IconName;
  size?: number | string;
  className?: string;
  'aria-label'?: string;
  title?: string;
  decorative?: boolean;
};

type IconProviderProps = {
  children: React.ReactNode;
  strokeWidth?: number;
  defaultSize?: number;
};

const IconContext = createContext<{ strokeWidth: number; defaultSize: number }>({
  strokeWidth: 1.75,
  defaultSize: 20,
});

export const IconProvider = ({ children, strokeWidth = 1.75, defaultSize = 20 }: IconProviderProps) => (
  <IconContext.Provider value={{ strokeWidth, defaultSize }}>{children}</IconContext.Provider>
);

// Map of names to components (Lucide)
const lucideMap: Record<string, any> = {
  Home,
  Menu,
  X,
  Check,
  AlertTriangle,
  Info,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  Link: LucideLink,
  Share2,
  QrCode,
  Globe,
  Calendar,
  MapPin,
  Smartphone,
  Shield,
  Clock,
  User,
  Users,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Copy,
  CheckCheck,
  Eye,
  EyeOff,
  Search,
  Plus,
  Minus,
  Trash2,
  Edit,
  Save,
  Star,
  StarHalf,
  Zap,
  Tag,
  Heart,
  MessageCircle,
  BarChart3,
  Play,
  Palette,
  Robot,
  ShoppingCart,
  Building,
  Tent,
  Book,
  Rocket,
  TrendingUp,
  Trophy,
  Sun,
  Moon,
  Hand,
  Target,
  Lock,
};

function HeroiconFallback({ name, className }: { name: string; className?: string }) {
  // Minimal fallback mapping; extend as needed
  if (name === 'ExternalLink') return <ArrowTopRightOnSquareIcon className={className} aria-hidden />;
  return <ChevronRightIcon className={className} aria-hidden />;
}

export function Icon({ name, size, className = '', title, decorative = false, 'aria-label': ariaLabel }: IconProps) {
  const ctx = useContext(IconContext);
  const iconSize = size ?? ctx.defaultSize;
  const LucideComp = lucideMap[name as string];

  const commonProps = {
    width: iconSize,
    height: iconSize,
    strokeWidth: ctx.strokeWidth,
    className: `inline-block align-middle ${className}`,
    // Use currentColor to inherit text color
    color: 'currentColor',
  } as any;

  if (LucideComp) {
    return decorative ? (
      <LucideComp {...commonProps} aria-hidden />
    ) : (
      <LucideComp {...commonProps} aria-label={ariaLabel} role={ariaLabel ? 'img' : undefined} />
    );
  }

  // Fallback to Heroicons if not in lucideMap
  if (!LucideComp) {
    if (process.env.NODE_ENV === 'development') console.warn(`Icon: '${name}' not found in Lucide map, using Heroicons fallback.`);
    const classNames = `inline-block align-middle ${className}`;
    return decorative ? <HeroiconFallback name={name as string} className={classNames} /> : <HeroiconFallback name={name as string} className={classNames} />;
  }

  return null;
}

export default Icon;
