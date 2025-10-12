'use client';

import { useState, useRef, useEffect } from 'react';
import { expansionsRegistry } from '@/lib/expansionRegistry';
import EditLinkModal from './EditLinkModal';

interface LinkData {
  _id: string;
  slug: string;
  target: string;
  targetType: string;
  meta?: {
    title?: string;
    image?: string;
    description?: string;
  };
  qr?: {
    svgUrl?: string;
    pngUrl?: string;
  };
  clickCount: number;
  status: string;
  createdAt: string;
  expansions?: Record<string, { enabled: boolean; config?: any }>;
}

interface SmartLinkCardProps {
  link: LinkData;
  isSelected: boolean;
  onSelect: (link: LinkData) => void;
  onUpdateExpansions: (linkId: string, expansions: Record<string, { enabled: boolean; config?: any }>) => void;
  onUpdate?: (linkId: string, updatedLink: Partial<LinkData>) => void;
  sparklineData?: number[];
  className?: string;
}

export default function SmartLinkCard({ 
  link, 
  isSelected, 
  onSelect, 
  onUpdateExpansions,
  onUpdate,
  sparklineData = [],
  className = '' 
}: SmartLinkCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const shortUrl = `${window.location.origin}/r/${link.slug}`;

  const handleCopyToClipboard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopySuccess(true);
      
      // Confetti animation
      triggerConfetti();
      
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const triggerConfetti = () => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const colors = ['#a78bfa', '#60a5fa', '#34d399', '#f59e0b', '#ef4444'];
    
    for (let i = 0; i < 12; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'fixed pointer-events-none z-50';
      confetti.style.left = `${rect.left + rect.width / 2}px`;
      confetti.style.top = `${rect.top + rect.height / 2}px`;
      confetti.style.width = '8px';
      confetti.style.height = '8px';
      const color = colors[Math.floor(Math.random() * colors.length)];
      if (color) confetti.style.backgroundColor = color;
      confetti.style.borderRadius = '50%';
      confetti.style.transform = 'scale(0)';
      confetti.style.opacity = '1';
      
      document.body.appendChild(confetti);
      
      const angle = (i / 12) * 2 * Math.PI;
      const velocity = 150 + Math.random() * 100;
      const x = Math.cos(angle) * velocity;
      const y = Math.sin(angle) * velocity;
      
      confetti.animate([
        { transform: 'scale(0) translate(0, 0)', opacity: '1' },
        { transform: `scale(1) translate(${x}px, ${y}px)`, opacity: '0' }
      ], {
        duration: 800 + Math.random() * 400,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      }).onfinish = () => confetti.remove();
    }
  };

  const handleExpansionToggle = async (expansionKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentExpansions = link.expansions || {};
    const isEnabled = currentExpansions[expansionKey]?.enabled || false;
    
    const updatedExpansions = {
      ...currentExpansions,
      [expansionKey]: {
        ...currentExpansions[expansionKey],
        enabled: !isEnabled
      }
    };
    
    onUpdateExpansions(link._id, updatedExpansions);
  };

  const renderSparkline = () => {
    if (sparklineData.length === 0) return null;
    
    const max = Math.max(...sparklineData);
    const points = sparklineData.map((value, index) => {
      const x = (index / (sparklineData.length - 1)) * 60;
      const y = 20 - (value / max) * 15;
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <svg width="60" height="20" className="opacity-60">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-blue-500"
        />
      </svg>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div
      ref={cardRef}
      className={`
        group relative overflow-hidden rounded-2xl transition-all duration-300 cursor-pointer
        ${isSelected 
          ? 'ring-2 ring-blue-500 shadow-2xl shadow-blue-500/25 scale-[1.02]' 
          : 'hover:scale-[1.01] hover:shadow-xl'
        }
        ${isHovered ? 'shadow-2xl shadow-purple-500/20' : ''}
        ${className}
      `}
      onClick={(e) => {
        // Don't open modal if clicking on action buttons or if already opening
        if ((e.target as HTMLElement).closest('button') || isOpening) {
          e.stopPropagation();
          return;
        }
        e.stopPropagation();
        setIsOpening(true);
        // Small delay to ensure state is stable
        requestAnimationFrame(() => {
          setShowEditModal(true);
          setIsOpening(false);
        });
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Glassmorphic background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-700/50" />
      
      {/* Animated gradient border */}
      <div className={`
        absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 
        opacity-0 transition-opacity duration-300
        ${isHovered ? 'opacity-100' : ''}
      `} />
      
      {/* Glow effect */}
      <div className={`
        absolute -inset-1 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 
        rounded-2xl blur-xl transition-opacity duration-300
        ${isHovered ? 'opacity-60' : 'opacity-0'}
      `} />
      
      {/* Content */}
      <div className="relative p-6 space-y-4">
        {/* Edit hint */}
        <div className={`
          absolute top-2 right-2 px-3 py-1 bg-blue-500 text-white text-xs font-medium rounded-full
          opacity-0 transition-opacity duration-200 pointer-events-none
          ${isHovered ? 'opacity-100' : ''}
        `}>
          Click to edit ✏️
        </div>

        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            {link.meta?.image && (
              <img 
                src={link.meta.image} 
                alt="" 
                className="w-12 h-12 rounded-xl object-cover shadow-md"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white truncate text-lg">
                {link.meta?.title || 'Untitled Link'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {shortUrl}
              </p>
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowQR(!showQR);
              }}
              className="p-2 rounded-lg bg-white/50 dark:bg-gray-700/50 hover:bg-white/80 dark:hover:bg-gray-700/80 transition-colors text-gray-700 dark:text-gray-300"
              title="Show QR Code"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </button>
            
            <button
              onClick={handleCopyToClipboard}
              className={`
                p-2 rounded-lg transition-all duration-200
                ${copySuccess 
                  ? 'bg-green-500 text-white scale-110' 
                  : 'bg-white/50 dark:bg-gray-700/50 hover:bg-white/80 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-300'
                }
              `}
              title="Copy Link"
            >
              {copySuccess ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <span className="font-semibold text-blue-600 dark:text-blue-400">{link.clickCount}</span>
              <span>clicks</span>
            </div>
            <div className="flex items-center space-x-1">
              {renderSparkline()}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-500 dark:text-gray-400">{formatDate(link.createdAt)}</span>
            <span className={`
              px-2 py-1 rounded-full text-xs font-medium
              ${link.status === 'active' 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
              }
            `}>
              {link.status}
            </span>
          </div>
        </div>

        {/* Expansion toggles */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Expansions</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {Object.values(link.expansions || {}).filter(e => e.enabled).length} active
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(expansionsRegistry).map(([key, def]) => {
              const isEnabled = link.expansions?.[key]?.enabled || false;
              return (
                <button
                  key={key}
                  onClick={(e) => handleExpansionToggle(key, e)}
                  className={`
                    p-3 rounded-xl text-left transition-all duration-200 group/toggle
                    ${isEnabled 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25' 
                      : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-xs">{def.name}</div>
                      <div className={`text-xs opacity-80 ${isEnabled ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                        {def.description}
                      </div>
                    </div>
                    <div className={`
                      w-4 h-4 rounded-full border-2 transition-all duration-200
                      ${isEnabled 
                        ? 'bg-white border-white' 
                        : 'border-gray-300 dark:border-gray-600 group-hover/toggle:border-blue-400'
                      }
                    `}>
                      {isEnabled && (
                        <svg className="w-full h-full text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* QR Code Modal */}
        {showQR && link.qr?.pngUrl && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl">
              <div className="text-center space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">QR Code</h4>
                <img src={link.qr.pngUrl} alt="QR Code" className="w-32 h-32 mx-auto" />
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = link.qr!.pngUrl!;
                      a.download = `qr-${link.slug}.png`;
                      a.click();
                    }}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded"
                  >
                    Download PNG
                  </button>
                  <button
                    onClick={() => setShowQR(false)}
                    className="px-3 py-1 text-sm bg-gray-500 text-white rounded"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <EditLinkModal
        link={link}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={async (updatedLink) => {
          if (onUpdate) {
            await onUpdate(link._id, updatedLink);
          }
        }}
      />
    </div>
  );
}