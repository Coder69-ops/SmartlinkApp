"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import SEOHead from '@/components/SEOHead';
import { Icon } from '@/components/ui';

function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-{2,}/g, '-');
}

export default function CreatePage() {
  const [target, setTarget] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [autoCopy, setAutoCopy] = useState(true);
  const [openOnCreate, setOpenOnCreate] = useState(false);
  const [aliasAvailable, setAliasAvailable] = useState<boolean | null>(null);
  const [checkingAlias, setCheckingAlias] = useState(false);
  const [progress, setProgress] = useState(0);
  const [suggestedSlug, setSuggestedSlug] = useState<string | null>(null);
  const [favicon, setFavicon] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [hostPreview, setHostPreview] = useState<string | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);
  const successLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    // derive host / favicon from the target URL if valid
    try {
      if (!target) {
        setFavicon(null);
        setHostPreview(null);
        setQrUrl(null);
        return;
      }
      const parsed = new URL(target);
      const domain = parsed.hostname;
      setHostPreview(domain);
      // Google favicons endpoint (graceful network fallback)
      setFavicon(`https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(parsed.origin)}`);
      const previewUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/r/${alias || 'your-slug'}`;
      setQrUrl(`https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=${encodeURIComponent(previewUrl)}`);
    } catch (e) {
      setFavicon(null);
      setHostPreview(null);
      setQrUrl(null);
    }
  }, [target, alias]);

  // Debounced alias availability check
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (!alias) {
      setAliasAvailable(null);
      setCheckingAlias(false);
      return;
    }
  // clear previous availability so UI doesn't show stale state while we debounce
  setAliasAvailable(null);
  setCheckingAlias(true);
    t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/links/${encodeURIComponent(alias)}`);
        if (!res.ok) {
          // 404 means not found => available
          setAliasAvailable(true);
        } else {
          const data = await res.json().catch(() => null);
          // Conservative rule: only mark as taken if server explicitly reports status === 'active'
          const isActive = data && (data.status === 'active');
          if (process.env.NODE_ENV === 'development') console.debug('alias-check', alias, 'res', res.status, 'data', data, 'isActive', isActive);
          setAliasAvailable(!isActive);
        }
      } catch (e) {
        setAliasAvailable(null);
      } finally {
        setCheckingAlias(false);
      }
    }, 600);
    return () => { if (t) clearTimeout(t); };
  }, [alias]);

  useEffect(() => {
    // keyboard shortcut: Ctrl/Cmd + Enter to submit
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const form = document.getElementById('create-form') as HTMLFormElement | null;
        if (form) form.requestSubmit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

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
    setProgress(10);
    try {
      // basic client validation
      if (!target) throw new Error('Please provide a valid URL');
      new URL(target); // will throw if invalid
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
          // show suggestion if provided
          setError(data?.error || 'Slug conflict');
          if (data?.suggestion) {
            // surface suggestion to user but don't auto-apply — let user accept
            setSuggestedSlug(data.suggestion);
            setAliasAvailable(false);
          }
          throw new Error(data?.error || 'Conflict');
        }
        throw new Error((data && data.error) || `Failed to create link (${res.status})`);
      }
      setLink(data);
      setProgress(100);
      setTarget('');
      setAlias('');
      setCopied(false);
      if (liveRef.current) liveRef.current.textContent = 'Smart link created';
      focusSuccess();

      // Auto actions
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
    } catch (err: any) {
      setError(err?.message || 'An error occurred');
      if (liveRef.current) liveRef.current.textContent = `Error: ${err?.message || 'An error occurred'}`;
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 400);
    }
  };

  const acceptSuggestion = () => {
    if (!suggestedSlug) return;
    setAlias(suggestedSlug);
    setSuggestedSlug(null);
    // submit form programmatically
    const form = document.getElementById('create-form') as HTMLFormElement | null;
    if (form) form.requestSubmit();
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20 flex items-center justify-center py-20">
      <SEOHead
        title="Create Smart Link - Universal Link"
        description="Create a smart, context-aware link with Universal Link. Paste a URL and generate a tracked, dynamic short link with AI-powered features."
        canonical="/create"
      />

      <main id="main-content" className="w-full max-w-2xl px-6 relative page-vignette">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <svg className="blob left-0 top-10 w-72 h-72" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style={{ left: '-80px', top: '-40px', position: 'absolute' }}>
            <defs>
              <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path fill="url(#g1)" d="M43.7,-69.4C56.6,-60.2,66.7,-48.1,71.6,-34.6C76.6,-21.1,76.3,-6.3,74.7,8.6C73.1,23.6,70.1,38.6,61.6,50.7C53.2,62.9,39.3,72.3,24.2,77.9C9.2,83.6,-7.1,85.4,-21.1,80C-35,74.6,-46.6,62.1,-57.1,48.1C-67.6,34,-76.9,18.5,-78.4,2.6C-80,-13.3,-73.9,-29.7,-62.1,-40.8C-50.2,-51.9,-32.6,-57.6,-15.9,-63.3C0.8,-69,16.1,-74.8,43.7,-69.4Z" transform="translate(100 100)" />
          </svg>
          <svg className="blob right-0 bottom-0 w-96 h-96" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style={{ right: '-120px', bottom: '-80px', position: 'absolute' }}>
            <defs>
              <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path fill="url(#g2)" d="M41.8,-63.8C54.7,-57.4,67.4,-49.5,73.2,-37.1C79,-24.7,78,-8.9,74.7,6.1C71.3,21.1,65.6,35.8,56.5,47.9C47.3,60,34.8,70.4,20.7,75.7C6.5,80.9,-9.3,81,-23.8,75.3C-38.3,69.5,-51.5,58,-61.6,43.8C-71.7,29.6,-78.8,12.6,-78.8,-5.9C-78.9,-24.4,-71.8,-44.5,-58.1,-52.9C-44.4,-61.3,-22.2,-58.1,-2.1,-55.3C18.1,-52.5,36.2,-50.2,41.8,-63.8Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="relative glass-card rounded-3xl p-8 md:p-12 shadow-2xl border border-gray-200/20 dark:border-gray-700/40 transform transition-all duration-300 hover:scale-[1.004]">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">Create Your Smart Link</h1>
            <p className="text-gray-600 dark:text-gray-300">Enter any URL and we'll create an intelligent, AI-powered smart link. Tip: press <kbd className="px-2 py-1 rounded border bg-gray-100 dark:bg-gray-700">Ctrl/Cmd + Enter</kbd> to submit.</p>
          </div>

          <form id="create-form" onSubmit={handleSubmit} className="space-y-6" aria-labelledby="create-heading">
            {/* Linear progress */}
            <div className="h-1 w-full bg-transparent">
              <div className="h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div>
              <label htmlFor="url" className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <span className="flex items-center gap-2">
                  <Icon name="Link" size={16} className="inline-block text-gray-600 dark:text-gray-300" aria-hidden />
                  <span>Paste your URL here</span>
                </span>
                {hostPreview && (
                  <span className="ml-auto flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    {favicon && <img src={favicon} alt="" className="w-5 h-5 rounded-sm" />} {hostPreview}
                  </span>
                )}
              </label>
              <input
                id="url"
                type="url"
                inputMode="url"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-6 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
                aria-label="URL to shorten"
                disabled={loading}
              />

              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setTarget('https://example.com')} className="example-chip">https://example.com</button>
                <button type="button" onClick={() => setTarget('https://youtu.be/dQw4w9WgXcQ')} className="example-chip">YouTube example</button>
                <button type="button" onClick={() => setTarget('domaindemo.com')} className="example-chip">domaindemo.com</button>
              </div>
            </div>

            <div>
              <label htmlFor="alias" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Optional alias (custom slug)</label>
              <input
                id="alias"
                type="text"
                value={alias}
                onChange={(e) => setAlias(normalizeSlug(e.target.value))}
                placeholder="my-link or leave empty for auto"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white placeholder:text-gray-400"
                aria-describedby="alias-help"
                disabled={loading}
              />
              <div className="mt-2 flex items-center justify-between">
                <p id="alias-help" className="text-xs text-gray-500 dark:text-gray-400">Only letters, numbers, - and _ are allowed. We will normalize invalid characters.</p>
                <div className="text-xs">
                  {checkingAlias ? <span className="inline-flex items-center gap-2 text-gray-400">Checking...</span> : alias ? (aliasAvailable ? <span className="text-green-400">Available</span> : <span className="text-red-400">Taken</span>) : null}
                </div>
              </div>
              {suggestedSlug && (
                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-md border border-yellow-100 dark:border-yellow-800 flex items-center justify-between">
                  <div className="text-sm text-yellow-700 dark:text-yellow-200">Suggested available slug: <span className="font-mono ml-2">{suggestedSlug}</span></div>
                  <div>
                    <button onClick={acceptSuggestion} type="button" className="px-3 py-2 rounded-md bg-yellow-600 text-white">Use suggestion</button>
                  </div>
                </div>
              )}
            </div>

            {/* Options: auto-copy, open in new tab */}
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={autoCopy} onChange={(e) => setAutoCopy(e.target.checked)} className="rounded" />
                <span>Auto copy on create</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={openOnCreate} onChange={(e) => setOpenOnCreate(e.target.checked)} className="rounded" />
                <span>Open after create</span>
              </label>
            </div>

            <div className="flex gap-3 items-center">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-transform disabled:opacity-50"
                aria-label="Create Smart Link"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</span>
                ) : (
                  <>
                    <Icon name="Star" size={16} className="text-yellow-400" decorative aria-hidden />
                    <span>Create Smart Link</span>
                  </>
                )}
              </button>

              {link && (
                <div className="flex items-center gap-2">
                  <button onClick={copyToClipboard} type="button" className="px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white font-medium" aria-label="Copy smart link">
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">{error}</div>
            )}

            {link && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-gray-700 dark:text-gray-200 mb-2">Your smart link</div>
                    <div className="font-mono text-blue-600 dark:text-blue-400 font-semibold break-all">{link.shortUrl || `${window.location.origin}/r/${link.slug}`}</div>
                    <div className="mt-3 flex gap-3 items-center">
                      <Link ref={successLinkRef} href={link.shortUrl || `/r/${link.slug}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg bg-blue-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-400">Open</Link>
                      <button onClick={copyToClipboard} type="button" className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700">{copied ? 'Copied' : 'Copy'}</button>

                      {/* Share buttons */}
                      <div className="ml-auto flex gap-2">
                        <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-blue-500 text-white">Twitter</a>
                        <a href={`https://t.me/share/url?url=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-cyan-600 text-white">Telegram</a>
                        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-slate-700 text-white">LinkedIn</a>
                      </div>
                    </div>
                  </div>

                  {/* QR and favicon preview */}
                  <div className="w-28 flex-shrink-0">
                    {link.qr?.pngUrl || qrUrl ? (
                      <img src={link.qr?.pngUrl || qrUrl!} alt={`QR code for ${link.slug}`} className="w-24 h-24 rounded-md shadow-sm" />
                    ) : (
                      <div className="w-24 h-24 rounded-md bg-gray-100 dark:bg-gray-700" />
                    )}
                    { (link.meta?.image || favicon) && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                        <img src={link.meta?.image || favicon!} alt="site favicon" className="w-4 h-4 rounded-sm" />
                        <span>{link.meta?.title || hostPreview}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Toast for copy feedback */}
            <div className={`toast ${copied ? 'show' : ''}`} role="status" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</div>

            <div aria-live="polite" ref={liveRef} className="sr-only" />
          </form>
        </div>
      </main>
    </div>
  );
}
