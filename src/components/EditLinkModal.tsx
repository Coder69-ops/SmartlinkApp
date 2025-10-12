'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { expansionsRegistry } from '@/lib/expansionRegistry';
import { getEnvBaseUrlClient } from '@/lib/urls';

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

interface EditLinkModalProps {
  link: LinkData;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLink: Partial<LinkData>) => void;
}

export default function EditLinkModal({ link, isOpen, onClose, onSave }: EditLinkModalProps) {
  const [mounted, setMounted] = useState(false);
  const initialFocusRef = useRef<HTMLInputElement | null>(null);
  const [formData, setFormData] = useState({
    slug: link.slug,
    target: link.target,
    title: link.meta?.title || '',
    description: link.meta?.description || '',
    image: link.meta?.image || '',
    status: link.status
  });

  const [activeTab, setActiveTab] = useState<'general' | 'meta' | 'expansions' | 'advanced'>('general');
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    
    setFormData({
      slug: link.slug,
      target: link.target,
      title: link.meta?.title || '',
      description: link.meta?.description || '',
      image: link.meta?.image || '',
      status: link.status
    });
    setErrors({});
    
    // Add keyboard listener
    const handleKeyDown = (e: KeyboardEvent) => {
      // Close on ESC
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      // Save on Ctrl/Cmd + S
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        // Attempt save
        handleSave();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    // Focus first input shortly after mount
    setTimeout(() => {
      initialFocusRef.current?.focus();
      initialFocusRef.current?.select();
    }, 30);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, link, onClose]);

  if (!isOpen || !mounted) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.slug || formData.slug.trim() === '') {
      newErrors.slug = 'Slug is required';
    } else if (!/^[a-zA-Z0-9-_]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain letters, numbers, hyphens, and underscores';
    }

    if (!formData.target || formData.target.trim() === '') {
      newErrors.target = 'Target URL is required';
    } else {
      try {
        new URL(formData.target);
      } catch {
        newErrors.target = 'Invalid URL format';
      }
    }

    if (formData.image && formData.image.trim()) {
      try {
        new URL(formData.image);
      } catch {
        newErrors.image = 'Invalid image URL format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const updatedLink: Partial<LinkData> = {
        slug: formData.slug,
        target: formData.target,
        status: formData.status,
        meta: {
          title: formData.title || undefined,
          description: formData.description || undefined,
          image: formData.image || undefined
        }
      };

      await onSave(updatedLink);
      
      // Show success animation
      const successDiv = document.createElement('div');
      successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-[100] flex items-center space-x-2';
      successDiv.innerHTML = `
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
        <span>Link updated successfully!</span>
      `;
      document.body.appendChild(successDiv);
      setTimeout(() => successDiv.remove(), 3000);
      
      onClose();
    } catch (error) {
      console.error('Error saving link:', error);
      alert('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Normalize slug on blur: lowercase, trim, replace spaces, collapse dashes
  const handleSlugBlur = () => {
    const normalized = (formData.slug || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-/g, '')
      .replace(/-$/g, '');
    if (normalized !== formData.slug) {
      setFormData(prev => ({ ...prev, slug: normalized }));
    }
  };

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-5 flex items-center justify-between" role="banner" aria-label="Edit Link header">
          <div>
            <h3 className="text-xl font-bold text-white">Edit Link</h3>
            <p className="text-blue-100 text-sm mt-1">
              {getEnvBaseUrlClient()}/r/{formData.slug}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
            aria-label="Close edit link modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex space-x-1 px-6">
            {[
              { id: 'general', label: 'General', icon: '🔗' },
              { id: 'meta', label: 'Meta Data', icon: '📝' },
              { id: 'expansions', label: 'Expansions', icon: '🎯' },
              { id: 'advanced', label: 'Advanced', icon: '⚙️' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  flex items-center space-x-2 px-4 py-3 border-b-2 transition-all duration-200 font-medium
                  ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                  }
                `}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Slug */}
              <div>
                <label htmlFor="slug-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Short URL Slug *
                </label>
                <div className="flex items-stretch rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                  <span
                    className={`inline-flex items-center px-3 text-sm bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 
                      ${errors.slug ? 'border border-red-500' : 'border border-gray-300 dark:border-gray-700'} 
                      rounded-l-xl`}
                  >
                    {getEnvBaseUrlClient()}/r/
                  </span>
                  <input
                    id="slug-input"
                    type="text"
                    ref={initialFocusRef}
                    value={formData.slug}
                    onChange={(e) => handleChange('slug', e.target.value)}
                    onBlur={handleSlugBlur}
                    className={`
                      flex-1 min-w-0 px-3 py-3 bg-gray-50 dark:bg-gray-800 border border-l-0 rounded-r-xl
                      focus:outline-none
                      text-gray-900 dark:text-white
                      ${errors.slug ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}
                    `}
                    placeholder="my-awesome-link"
                    aria-invalid={!!errors.slug}
                    aria-describedby={errors.slug ? 'slug-error' : undefined}
                  />
                </div>
                {errors.slug && (
                  <p id="slug-error" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.slug}</p>
                )}
              </div>

              {/* Target URL */}
              <div>
                <label htmlFor="target-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Destination URL *
                </label>
                <input
                  id="target-input"
                  type="url"
                  value={formData.target}
                  onChange={(e) => handleChange('target', e.target.value)}
                  className={`
                    w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border rounded-xl
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    text-gray-900 dark:text-white
                    ${errors.target ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}
                  `}
                  placeholder="https://example.com/your-page"
                  aria-invalid={!!errors.target}
                  aria-describedby={errors.target ? 'target-error' : undefined}
                />
                {errors.target && (
                  <p id="target-error" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.target}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              {/* Short URL + Actions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Short URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${getEnvBaseUrlClient()}/r/${formData.slug}`}
                    className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(`${getEnvBaseUrlClient()}/r/${formData.slug}`)}
                    className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm"
                    title="Copy short URL"
                  >Copy</button>
                  <a
                    href={`${getEnvBaseUrlClient()}/r/${formData.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm"
                  >Open</a>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100 dark:border-blue-900">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Clicks</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{link.clickCount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Created</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {new Date(link.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'meta' && (
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Page Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
                  placeholder="Give your link a memorable title"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  This appears in link previews and social media shares
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white resize-none"
                  placeholder="Describe what users will find at this link"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {formData.description.length}/500 characters
                </p>
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Preview Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => handleChange('image', e.target.value)}
                  className={`
                    w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border rounded-xl
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    text-gray-900 dark:text-white
                    ${errors.image ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}
                  `}
                  placeholder="https://example.com/image.jpg"
                />
                {errors.image && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.image}</p>
                )}
                {formData.image && !errors.image && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Preview:</p>
                    <img 
                      src={formData.image} 
                      alt="Preview" 
                      className="w-full h-40 object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        setErrors(prev => ({ ...prev, image: 'Failed to load image' }));
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'expansions' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Enhance your link with powerful features. Configure these in the dashboard after saving.
              </p>
              <div className="grid gap-3">
                {Object.entries(expansionsRegistry).map(([key, def]) => {
                  const isEnabled = link.expansions?.[key]?.enabled || false;
                  return (
                    <div
                      key={key}
                      className={`
                        p-4 rounded-xl border-2 transition-all duration-200
                        ${isEnabled 
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                        }
                      `}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                            {def.name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {def.description}
                          </p>
                        </div>
                        <div className={`
                          px-3 py-1 rounded-full text-xs font-medium
                          ${isEnabled 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                          }
                        `}>
                          {isEnabled ? 'Active' : 'Inactive'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-6">
              {/* QR Code */}
              {link.qr?.pngUrl && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">QR Code</h4>
                  <div className="flex items-center space-x-4">
                    <img src={link.qr.pngUrl} alt="QR Code" className="w-32 h-32 rounded-lg" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Download your QR code for print materials or digital displays
                      </p>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            const a = document.createElement('a');
                            a.href = link.qr!.pngUrl!;
                            a.download = `qr-${link.slug}.png`;
                            a.click();
                          }}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          Download PNG
                        </button>
                        {link.qr.svgUrl && (
                          <button
                            onClick={() => {
                              const a = document.createElement('a');
                              a.href = link.qr!.svgUrl!;
                              a.download = `qr-${link.slug}.svg`;
                              a.click();
                            }}
                            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
                          >
                            Download SVG
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Danger Zone */}
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-900 rounded-xl">
                <h4 className="font-semibold text-red-900 dark:text-red-400 mb-2">Danger Zone</h4>
                <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                  Deleting this link will remove all associated analytics and cannot be undone.
                </p>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this link? This action cannot be undone.')) {
                      // TODO: Implement delete functionality
                      console.log('Delete link:', link._id);
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                >
                  Delete Link
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-medium transition-all duration-200 shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
