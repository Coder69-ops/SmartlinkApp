// src/lib/expansionRegistry.ts
// Central registry for plug-and-play expansions with lightweight hooks

export type ExpansionKey =
  | 'feedback-gate'
  | 'event-rsvp'
  | 'poll'
  | 'file-upload'
  | 'mini-page'
  | 'affiliate-consent';

export interface ExpansionConfig<T = any> {
  enabled: boolean;
  config?: T;
}

export interface ExpansionContext {
  device?: string;
  country?: string;
  hour?: number;
  ua?: string;
  ref?: string;
}

export interface ExpansionResolveResult {
  rewriteToMiniPage?: boolean;
  overrideTarget?: string;
}

export interface ExpansionDefinition<T = any> {
  key: ExpansionKey;
  name: string;
  description?: string;
  // When true, this expansion can render a mini-page experience
  miniPage?: boolean;
  // Higher number = higher priority if multiple mini pages enabled
  priority?: number;
  // Optional server-side resolve hook
  onResolve?: (config: T | undefined, ctx: ExpansionContext) => Promise<ExpansionResolveResult> | ExpansionResolveResult;
}

// Default registry entries
export const expansionsRegistry: Record<ExpansionKey, ExpansionDefinition<any>> = {
  'feedback-gate': {
    key: 'feedback-gate',
    name: 'Feedback Gate',
    description: 'Collect quick thumbs-up/down feedback from visitors',
    miniPage: false,
    priority: 0
  },
  'event-rsvp': {
    key: 'event-rsvp',
    name: 'Event RSVP',
    description: 'Event page with RSVP and calendar add',
    miniPage: true,
    priority: 90
  },
  poll: {
    key: 'poll',
    name: 'Poll',
    description: 'Emoji vote poll with live results',
    miniPage: true,
    priority: 60
  },
  'file-upload': {
    key: 'file-upload',
    name: 'File',
    description: 'File sharing/download with expiry',
    miniPage: true,
    priority: 70
  },
  'mini-page': {
    key: 'mini-page',
    name: 'Mini Page',
    description: 'Generic interactive landing experience',
    miniPage: true,
    priority: 50
  },
  'affiliate-consent': {
    key: 'affiliate-consent',
    name: 'Affiliate Consent Shield',
    description: 'Disclosure overlay for affiliate/commercial links before redirect',
    miniPage: true,
    priority: 100,
    onResolve: () => ({ rewriteToMiniPage: true })
  }
};

export function getMiniPageCandidates(enabled: string[]): ExpansionKey[] {
  const keys = enabled.filter((k): k is ExpansionKey => k in expansionsRegistry);
  return keys
    .map(k => expansionsRegistry[k])
    .filter(def => def.miniPage)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    .map(def => def.key);
}
