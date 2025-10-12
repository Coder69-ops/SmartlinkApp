import { useState, useCallback } from 'react';
import { useLocalization } from '@/components/LocalizationProvider';

interface LinkData {
  _id: string;
  slug: string;
  target: string;
  targetType: string;
  meta: {
    title?: string;
    image?: string;
    desc?: string;
  };
  qr: {
    svgUrl?: string;
    pngUrl?: string;
  };
  status: 'active' | 'expired' | 'mutating';
  expansions: Record<string, { enabled: boolean; config?: any }>;
  clickCount: number;
  createdAt: string;
}

interface UseLinkResult {
  link: LinkData | null;
  loading: boolean;
  error: string | null;
  creating: boolean;
  success: boolean;
  createLink: (target: string) => Promise<void>;
  resetState: () => void;
  copyToClipboard: () => Promise<void>;
  toggleExpansion: (expansionKey: string) => Promise<void>;
}

export function useLink(): UseLinkResult {
  const { t } = useLocalization();
  const [link, setLink] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState(false);

  const resetState = useCallback(() => {
    setLink(null);
    setError(null);
    setSuccess(false);
    setCreating(false);
  }, []);

  const createLink = useCallback(async (target: string) => {
    setCreating(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || t('errors.unknown'));
      }

      const newLink = await res.json();
      setLink(newLink);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.unknown'));
    } finally {
      setCreating(false);
    }
  }, [t]);

  const copyToClipboard = useCallback(async () => {
    if (!link) return;
    
    try {
      const url = `${window.location.origin}/r/${link.slug}`;
      await navigator.clipboard.writeText(url);
      // Could add a success toast here
    } catch (err) {
      setError(t('errors.clipboard'));
    }
  }, [link, t]);

  const toggleExpansion = useCallback(async (expansionKey: string) => {
    if (!link) return;

    try {
      const res = await fetch(`/api/links/${link.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expansions: {
            ...link.expansions,
            [expansionKey]: {
              enabled: !link.expansions[expansionKey]?.enabled
            }
          }
        })
      });

      if (!res.ok) {
        throw new Error(t('errors.updateFailed'));
      }

      const updatedLink = await res.json();
      setLink(updatedLink);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.unknown'));
    }
  }, [link, t]);

  return {
    link,
    loading,
    error,
    creating,
    success,
    createLink,
    resetState,
    copyToClipboard,
    toggleExpansion
  };
}