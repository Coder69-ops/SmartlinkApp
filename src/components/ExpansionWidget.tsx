'use client';

import { useState } from 'react';
import { expansionsRegistry, type ExpansionKey } from '@/lib/expansionRegistry';

interface ExpansionWidgetProps {
  expansionKey: ExpansionKey;
  isEnabled: boolean;
  config?: any;
  onToggle: (enabled: boolean) => void;
  onConfigChange: (config: any) => void;
  className?: string;
}

export default function ExpansionWidget({ 
  expansionKey, 
  isEnabled, 
  config, 
  onToggle, 
  onConfigChange,
  className = '' 
}: ExpansionWidgetProps) {
  const [showConfig, setShowConfig] = useState(false);
  const [tempConfig, setTempConfig] = useState(config || {});

  const expansion = expansionsRegistry[expansionKey];
  if (!expansion) return null;

  const handleConfigSave = () => {
    onConfigChange(tempConfig);
    setShowConfig(false);
  };

  const renderConfigModal = () => {
    if (!showConfig) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Configure {expansion.name}</h3>
            <button
              onClick={() => setShowConfig(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            {expansionKey === 'affiliate-consent' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Disclosure Message
                </label>
                <textarea
                  value={tempConfig.disclosure || ''}
                  onChange={(e) => setTempConfig({ ...tempConfig, disclosure: e.target.value })}
                  placeholder="Custom message for affiliate disclosure..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            )}

            {expansionKey === 'poll' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Poll Question
                  </label>
                  <input
                    type="text"
                    value={tempConfig.question || 'What do you think?'}
                    onChange={(e) => setTempConfig({ ...tempConfig, question: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Options (one per line)
                  </label>
                  <textarea
                    value={(tempConfig.options || ['Great', 'Good', 'Okay', 'Poor']).join('\n')}
                    onChange={(e) => setTempConfig({ 
                      ...tempConfig, 
                      options: e.target.value.split('\n').filter(o => o.trim())
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={4}
                  />
                </div>
              </>
            )}

            {expansionKey === 'event-rsvp' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title
                  </label>
                  <input
                    type="text"
                    value={tempConfig.title || 'Event RSVP'}
                    onChange={(e) => setTempConfig({ ...tempConfig, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    value={tempConfig.capacity || 100}
                    onChange={(e) => setTempConfig({ ...tempConfig, capacity: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </>
            )}

            {expansionKey === 'file-upload' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    File Expiry (hours)
                  </label>
                  <input
                    type="number"
                    value={tempConfig.expiryHours || 24}
                    onChange={(e) => setTempConfig({ ...tempConfig, expiryHours: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max File Size (MB)
                  </label>
                  <input
                    type="number"
                    value={tempConfig.maxSizeMB || 10}
                    onChange={(e) => setTempConfig({ ...tempConfig, maxSizeMB: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowConfig(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfigSave}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  };

  const getIcon = () => {
    switch (expansionKey) {
      case 'affiliate-consent':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'event-rsvp':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'poll':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      case 'file-upload':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        );
      case 'feedback-gate':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
    }
  };

  return (
    <>
      <div className={`
        group relative overflow-hidden rounded-xl p-4 cursor-pointer transition-all duration-300
        ${isEnabled 
          ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25' 
          : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300 hover:shadow-md'
        }
        ${className}
      `}>
        {/* Background pattern */}
        <div className={`
          absolute inset-0 opacity-10
          ${isEnabled ? 'bg-white' : 'bg-gray-900'}
        `} style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='currentColor' fill-opacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")`
        }} />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              {getIcon()}
              <h3 className="font-semibold text-sm">{expansion.name}</h3>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Config button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowConfig(true);
                }}
                className={`
                  p-1.5 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100
                  ${isEnabled 
                    ? 'bg-white/20 hover:bg-white/30 text-white' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }
                `}
                title="Configure"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* Toggle switch */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle(!isEnabled);
                }}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none
                  ${isEnabled ? 'bg-white/30' : 'bg-gray-200'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition duration-200
                    ${isEnabled ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
          </div>

          <p className={`text-xs ${isEnabled ? 'text-blue-100' : 'text-gray-500'}`}>
            {expansion.description}
          </p>

          {/* Usage stats */}
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className={isEnabled ? 'text-blue-200' : 'text-gray-400'}>
              Priority: {expansion.priority || 0}
            </span>
            {expansion.miniPage && (
              <span className={`
                px-2 py-0.5 rounded-full text-xs font-medium
                ${isEnabled 
                  ? 'bg-white/20 text-white' 
                  : 'bg-blue-100 text-blue-800'
                }
              `}>
                Mini Page
              </span>
            )}
          </div>
        </div>

        {/* Hover glow effect */}
        <div className={`
          absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300
          ${isEnabled 
            ? 'bg-gradient-to-br from-white/10 to-transparent' 
            : 'bg-gradient-to-br from-blue-50 to-purple-50'
          }
        `} />
      </div>

      {renderConfigModal()}
    </>
  );
}