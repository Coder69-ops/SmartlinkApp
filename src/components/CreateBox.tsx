"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui';

type Props = {
  compact?: boolean;
};

function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-{2,}/g, '-');
}

export default function CreateBox({ compact = false }: Props) {
  const [target, setTarget] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [favicon, setFavicon] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [hostPreview, setHostPreview] = useState<string | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);
  const successLinkRef = useRef<HTMLAnchorElement | null>(null);
  const [autoCopy, setAutoCopy] = useState(true);
  const [openOnCreate, setOpenOnCreate] = useState(false);
  const [aliasAvailable, setAliasAvailable] = useState<boolean | null>(null);
  const [checkingAlias, setCheckingAlias] = useState(false);
  const [progress, setProgress] = useState(0);
  const [suggestedSlug, setSuggestedSlug] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (!target) {
        setFavicon(null);
        setHostPreview(null);
        setQrUrl(null);
        return;
      }
      const parsed = new URL(target.includes('://') ? target : `https://${target}`);
      const domain = parsed.hostname;
      setHostPreview(domain);
      setFavicon(`https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(parsed.origin)}`);
      const previewUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/r/${alias || 'your-slug'}`;
      setQrUrl(`https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=${encodeURIComponent(previewUrl)}`);
    } catch (e) {
      setFavicon(null);
      setHostPreview(null);
      setQrUrl(null);
    }
  }, [target, alias]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const form = document.getElementById('create-form') as HTMLFormElement | null;
        if (form) form.requestSubmit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (!alias) {
      setAliasAvailable(null);
      setCheckingAlias(false);
      return;
    }
    setCheckingAlias(true);
    t = setTimeout(async () => {
      try {
        const slugToCheck = encodeURIComponent(normalizeSlug(alias));
        const res = await fetch(`/api/links/${slugToCheck}`);
        if (res.status === 404) {
          setAliasAvailable(true);
        } else if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data?.status && data.status !== 'active') {
            setAliasAvailable(true);
          } else {
            setAliasAvailable(false);
          }
        } else {
          setAliasAvailable(null);
        }
      } catch (e) {
        setAliasAvailable(null);
      } finally {
        setCheckingAlias(false);
      }
    }, 600);
    return () => { if (t) clearTimeout(t); };
  }, [alias]);

  const focusSuccess = () => {
    setTimeout(() => {
      successLinkRef.current?.focus();
    }, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setLink(null);
    setSuggestedSlug(null);
    setProgress(10);
    try {
      if (!target) throw new Error('Please provide a valid URL');
      new URL(target.includes('://') ? target : `https://${target}`);
      const body: any = { target };
      if (alias) body.slug = normalizeSlug(alias);

      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setProgress(60);
      const data = await res.json().catch(() => ({}));
      setProgress(80);
      if (!res.ok) {
        if (res.status === 409) {
          setError(data?.error || 'Slug conflict');
          if (data?.suggestion) setSuggestedSlug(data.suggestion);
          throw new Error(data?.error || 'Conflict');
        }
        throw new Error((data && data.error) || `Failed to create link (${res.status})`);
      }
      setLink(data);
      setTarget('');
      setAlias('');
      setCopied(false);
      if (liveRef.current) liveRef.current.textContent = 'Smart link created';
      focusSuccess();

      if (autoCopy) {
        try {
          await navigator.clipboard.writeText(data.shortUrl || `${window.location.origin}/r/${data.slug}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {}
      }

      if (openOnCreate && data.shortUrl) {
        window.open(data.shortUrl, '_blank');
      } else if (openOnCreate && data.slug) {
        window.open(`/r/${data.slug}`, '_blank');
      }
      setProgress(100);
    } catch (err: any) {
      setError(err?.message || 'An error occurred');
      if (liveRef.current) liveRef.current.textContent = `Error: ${err?.message || 'An error occurred'}`;
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 400);
    }
  };

  const copyToClipboard = async () => {
    if (!link) return;
    try {
      const toCopy = link.shortUrl || `${window.location.origin}/r/${link.slug}`;
      await navigator.clipboard.writeText(toCopy);
      setCopied(true);
      if (liveRef.current) liveRef.current.textContent = 'Link copied to clipboard';
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const acceptSuggestion = () => {
    if (!suggestedSlug) return;
    setAlias(suggestedSlug);
    setSuggestedSlug(null);
    const form = document.getElementById('create-form') as HTMLFormElement | null;
    if (form) form.requestSubmit();
  };

  const containerClass = compact ? 'p-4 rounded-2xl' : 'p-8 md:p-12 rounded-3xl';
  const inputClass = compact ? 'px-4 py-3 rounded-xl text-sm' : 'px-6 py-4 rounded-2xl';

  return (
    <div className={`relative overflow-hidden ${containerClass} bg-gradient-to-br from-gray-900/60 to-gray-800/50 shadow-2xl border border-gray-800/40`}>
      {/* decorative inner glow behind form */}
      <div className="pointer-events-none absolute -inset-6 bg-gradient-to-br from-transparent via-purple-700/10 to-transparent opacity-50 blur-2xl mix-blend-screen" />
      <form id="create-form" onSubmit={handleSubmit} className="space-y-4 relative z-10">
        <div>
          <label className={`block text-sm font-medium text-gray-700 dark:text-gray-300 ${compact ? 'mb-2' : 'mb-3'}`}>
            <span className="flex items-center gap-2"><Icon name="Link" size={14} className="inline-block" decorative /> Paste your URL here</span>
          </label>
          <input
            id="url"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://example.com"
            className={`w-full bg-white dark:bg-gray-700 dark:text-white placeholder:text-gray-400 border-2 border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400/40 ${inputClass}`}
            disabled={loading}
          />
          <div className="mt-3 flex flex-wrap gap-3">
            {[
              { label: 'https://example.com', icon: 'Globe' },
              { label: 'YouTube example', icon: 'Play' },
              { label: 'domaindemo.com', icon: 'Link' }
            ].map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => setTarget(c.label)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-700 text-gray-200 text-sm hover:bg-gray-600 transition"
              >
                <Icon name={c.icon as any} size={14} className="opacity-90" decorative />
                <span className="truncate max-w-[10rem]">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Optional alias (custom slug)</label>
          <input
            id="alias"
            value={alias}
            onChange={(e) => setAlias(normalizeSlug(e.target.value))}
            placeholder="my-link or leave empty for auto"
            className={`w-full bg-white dark:bg-gray-700 dark:text-white placeholder:text-gray-400 border border-gray-200 dark:border-gray-600 ${inputClass}`}
            disabled={loading}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            <div>Only letters, numbers, - and _ are allowed.</div>
            <div>
              {checkingAlias ? 'Checking...' : alias ? (
                aliasAvailable === true ? <span className="text-green-400">Available</span>
                : aliasAvailable === false ? <span className="text-red-400">Taken</span>
                : <span className="text-yellow-400">Unknown</span>
              ) : null}
            </div>
          </div>
          {suggestedSlug && (
            <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-md border border-yellow-100 dark:border-yellow-800 flex items-center justify-between">
              <div className="text-sm text-yellow-700 dark:text-yellow-200">Suggested available slug: <span className="font-mono ml-2">{suggestedSlug}</span></div>
              <div>
                <button onClick={acceptSuggestion} type="button" className="px-3 py-2 rounded-md bg-yellow-600 text-white">Use</button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading} className={`flex-1 inline-flex items-center justify-center gap-3 font-bold text-white ${compact ? 'py-3 px-4 text-sm rounded-xl' : 'py-4 px-6 rounded-2xl'} btn-gradient`}> 
            {loading ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</span> : <><Icon name="Star" size={14} className="text-yellow-400" decorative /> <span>{compact ? 'Create' : 'Create Smart Link'}</span></>}
          </button>

          {!compact && (
            <button onClick={copyToClipboard} type="button" className="px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-700">{copied ? 'Copied' : 'Copy Link'}</button>
          )}
        </div>

        {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">{error}</div>}

        {link && (
          <div className="mt-2 p-4 bg-gradient-to-br from-gray-50/5 to-gray-800/5 rounded-lg border border-green-200/10">
            <div className="flex flex-col md:flex-row items-start gap-4">
              <div className="flex-1">
                <div className="text-sm text-gray-700 dark:text-gray-200 mb-1">Your smart link</div>
                <div className="font-mono text-blue-600 dark:text-blue-400 font-semibold break-all">{link.shortUrl || `${window.location.origin}/r/${link.slug}`}</div>

                <div className="mt-2 flex items-center gap-2">
                  <Link ref={successLinkRef} href={link.shortUrl || `/r/${link.slug}`} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-md bg-blue-600 text-white inline-flex items-center gap-2"><Icon name="ExternalLink" size={14} /> Open</Link>
                  <button onClick={async () => { await copyToClipboard(); if (liveRef.current) liveRef.current.textContent = 'Link copied'; }} type="button" className="px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 inline-flex items-center gap-2"><Icon name="Copy" size={14} />{copied ? 'Copied' : 'Copy'}</button>

                  <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-md bg-blue-500 text-white inline-flex items-center gap-2"><Icon name="Share2" size={14} />Twitter</a>
                  <a href={`https://t.me/share/url?url=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-md bg-cyan-600 text-white inline-flex items-center gap-2"><Icon name="Share2" size={14} />Telegram</a>
                </div>
                <div className="mt-2 text-xs text-gray-500">Created: {new Date(link.createdAt || Date.now()).toLocaleString()} • Clicks: {link.clickCount ?? 0}</div>
              </div>

              <div className="w-20 flex-shrink-0 text-right">
                {link.qr?.pngUrl || qrUrl ? (
                  <a href={link.qr?.pngUrl || qrUrl!} download={`qr-${link.slug}.png`} className="inline-block">
                    <img src={link.qr?.pngUrl || qrUrl!} alt={`QR code for ${link.slug}`} className="w-20 h-20 rounded-md shadow-sm" />
                  </a>
                ) : (
                  <div className="w-20 h-20 rounded-md bg-gray-100 dark:bg-gray-700" />
                )}
                { (link.meta?.image || favicon) && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 justify-end">
                    <img src={link.meta?.image || favicon!} alt="site favicon" className="w-4 h-4 rounded-sm" />
                    <span>{link.meta?.title || hostPreview}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className={`toast ${copied ? 'show' : ''}`} role="status" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</div>
        <div aria-live="polite" ref={liveRef} className="sr-only" />
      </form>
    </div>
  );
}
