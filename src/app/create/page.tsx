"use client";

import React, { useEffect, useRef, useState } from 'react';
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
        // Use normalized slug for checking
        const slugToCheck = encodeURIComponent(normalizeSlug(alias));
        const res = await fetch(`/api/links/${slugToCheck}`);
        // 404 -> not found => Available
        if (res.status === 404) {
          setAliasAvailable(true);
        } else if (res.ok) {
          // Got a link back; check its status
          const data = await res.json().catch(() => ({}));
          if (data?.status && data.status !== 'active') {
            // Link exists but isn't active, treat as available
            setAliasAvailable(true);
          } else {
            // Active link found -> Taken
            setAliasAvailable(false);
          }
        } else {
          // For other non-OK statuses (500, 429, etc.) mark as unknown rather than available
          setAliasAvailable(null);
        }
      } catch (e) {
        // Network or unexpected error -> unknown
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#071428] via-[#07162a] to-[#0b1220] flex items-center justify-center py-20">
      <SEOHead
        title="Create Smart Link - Universal Link"
        description="Create a smart, context-aware link with Universal Link. Paste a URL and generate a tracked, dynamic short link with AI-powered features."
        canonical="/create"
      />

      <main id="main-content" className="w-full max-w-2xl px-6">
        <div className="relative bg-gradient-to-br from-gray-900/80 to-gray-800/70 backdrop-blur-3xl rounded-3xl p-8 md:p-12 shadow-2xl border border-gray-700/50 transform transition-all duration-300">
          {/* SEO / Hero mini section: descriptive text and chips */}
          <section aria-label="Create smart link description" className="mb-6 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Create better links — fast</h2>
            <p className="text-gray-300 max-w-3xl mx-auto mb-4">Generate short, trackable smart links with context-aware redirects, QR codes, and optional custom aliases. Perfect for marketing, social, and sharing across devices.</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-indigo-700 to-indigo-600 text-white text-sm inline-flex items-center gap-2 shadow-sm">AI-powered <span className="opacity-80">•</span> smart rules</span>
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white text-sm inline-flex items-center gap-2 shadow-sm">Built-in analytics</span>
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm inline-flex items-center gap-2 shadow-sm">QR codes & sharing</span>
            </div>
          </section>
          {/* JSON-LD structured data for SEO */}
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "name": "Create Smart Link - Universal Link",
              "description": "Create short, trackable smart links with QR codes, analytics, and optional custom aliases.",
              "url": typeof window !== 'undefined' ? window.location.href : 'https://your-domain.example/create',
              "mainEntity": {
                "@type": "Service",
                "name": "Smart Link Creation",
                "description": "Generate dynamic smart links with analytics, QR codes, and custom aliases."
              }
            }) }}
          />
          <div className="text-center mb-6 relative">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3">Create Your Smart Link</h1>
            <p className="text-gray-300">Enter any URL and we'll create an intelligent, AI-powered smart link. Tip: press <kbd className="px-2 py-1 rounded border bg-gray-800 text-sm">Ctrl/Cmd + Enter</kbd> to submit.</p>
            <div className="pointer-events-none absolute right-10 top-8 w-40 h-40 bg-purple-600 rounded-full opacity-30 blur-3xl" />
          </div>

          <form id="create-form" onSubmit={handleSubmit} className="space-y-6" aria-labelledby="create-heading">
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
                className="w-full px-6 py-4 rounded-2xl bg-gray-800 border border-gray-700 text-gray-200 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                aria-label="URL to shorten"
                disabled={loading}
              />
              <div className="mt-3 flex flex-wrap gap-3">
                {['https://example.com', 'YouTube example', 'domaindemo.com'].map((c) => (
                  <button type="button" key={c} onClick={() => setTarget(c)} className="px-4 py-2 rounded-full bg-gray-700 text-gray-200 text-sm hover:bg-gray-600 transition">{c}</button>
                ))}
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
                className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-gray-200 placeholder:text-gray-500"
                aria-describedby="alias-help"
                disabled={loading}
              />
              <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                <p id="alias-help">Only letters, numbers, - and _ are allowed. We will normalize invalid characters.</p>
                <div>
                  {checkingAlias ? (
                    <span className="inline-flex items-center gap-2 text-gray-400">Checking...</span>
                  ) : alias ? (
                    aliasAvailable === true ? <span className="text-green-400">Available</span>
                    : aliasAvailable === false ? <span className="text-red-400">Taken</span>
                    : <span className="text-yellow-400">Unknown</span>
                  ) : null}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm text-gray-300">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={autoCopy} onChange={(e) => setAutoCopy(e.target.checked)} className="w-4 h-4 rounded bg-gray-700" /> <span>Auto copy on create</span></label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={openOnCreate} onChange={(e) => setOpenOnCreate(e.target.checked)} className="w-4 h-4 rounded bg-gray-700" /> <span>Open after create</span></label>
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

            <div className="flex gap-3 items-center">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:scale-[1.01] transition-transform disabled:opacity-50 shadow-lg"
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
              <div className="mt-4 p-4 bg-gradient-to-br from-gray-850/20 to-gray-800/10 rounded-lg border border-green-600/20">
                <div className="flex flex-col md:flex-row items-start gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-gray-300 mb-2">Your smart link</div>
                    <div className="font-mono text-cyan-400 font-semibold break-all text-lg">{link.shortUrl || `${window.location.origin}/r/${link.slug}`}</div>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Link ref={successLinkRef} href={link.shortUrl || `/r/${link.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <Icon name="ExternalLink" size={14} className="inline-block" />
                        <span>Open</span>
                      </Link>

                      <button onClick={async () => { await copyToClipboard(); if (liveRef.current) liveRef.current.textContent = 'Link copied'; }} type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-gray-200">
                        <Icon name="Copy" size={14} />
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>

                      <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-blue-500 text-white">
                        <Icon name="Share2" size={14} />
                        <span className="sr-only">Share on Twitter</span>
                        <span>Twitter</span>
                      </a>

                      <a href={`https://t.me/share/url?url=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-cyan-600 text-white">
                        <Icon name="Share2" size={14} />
                        <span>Telegram</span>
                      </a>

                      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link.shortUrl || `${window.location.origin}/r/${link.slug}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-slate-700 text-white">
                        <Icon name="Share2" size={14} />
                        <span>LinkedIn</span>
                      </a>

                      <Link href={`/dashboard`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-600 text-white">
                        <Icon name="BarChart3" size={14} />
                        <span>View analytics</span>
                      </Link>
                    </div>

                    <div className="mt-3 text-sm text-gray-400 flex items-center gap-4">
                      <div>Created: {new Date(link.createdAt || Date.now()).toLocaleString()}</div>
                      <div className="px-2 py-1 bg-gray-800 text-gray-200 rounded-full">Clicks: {link.clickCount ?? 0}</div>
                    </div>
                  </div>

                  {/* QR and favicon preview */}
                  <div className="w-32 flex-shrink-0 text-right">
                    {link.qr?.pngUrl || qrUrl ? (
                      <a href={link.qr?.pngUrl || qrUrl!} download={`qr-${link.slug}.png`} onClick={() => { if (liveRef.current) liveRef.current.textContent = 'QR downloaded'; }} className="inline-block">
                        <img src={link.qr?.pngUrl || qrUrl!} alt={`QR code for ${link.slug}`} className="w-24 h-24 rounded-md shadow-sm" />
                      </a>
                    ) : (
                      <div className="w-24 h-24 rounded-md bg-gray-800" />
                    )}
                    { (link.meta?.image || favicon) && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-300 justify-end">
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
