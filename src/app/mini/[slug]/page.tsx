// src/app/mini/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getLinkBySlug } from '@/lib/link';
import EventModel, { type IEvent } from '@/models/Event';
import RSVPModel, { type IRSVP } from '@/models/RSVP';
import dbConnect from '@/lib/db';
import MiniPageLayout from '@/components/MiniPageLayout';
import EventMiniPage from '@/components/expansions/EventMiniPage';
import FeedbackGate from '@/components/expansions/FeedbackGate';
import PollMiniPage from '@/components/expansions/PollMiniPage';
import FileMiniPage from '@/components/expansions/FileMiniPage';
import AffiliateConsent from '@/components/expansions/AffiliateConsent';
import type { Model } from 'mongoose';

// Type assertions to help TypeScript understand these are Mongoose models
const Event = EventModel as Model<IEvent>;
const RSVP = RSVPModel as Model<IRSVP>;

interface MiniPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function MiniPage({ params, searchParams }: MiniPageProps) {
  await dbConnect();
  
  const { slug } = await params;
  const link = await getLinkBySlug(slug);
  if (!link) {
    notFound();
  }

  // Get enabled expansions
  const enabledExpansions = Object.entries(link.expansions || {})
    .filter(([_, config]) => config.enabled)
    .map(([key, config]) => ({ key, config }));

  // Determine primary expansion (first enabled mini-page expansion)
  const miniPageExpansions = ['affiliate-consent', 'event-rsvp', 'mini-page', 'poll', 'file-upload'];
  const primaryExpansion = enabledExpansions.find(exp => 
    miniPageExpansions.includes(exp.key)
  );

  if (!primaryExpansion) {
    // If no mini-page expansion is enabled, redirect to target
    return (
      <MiniPageLayout link={link}>
        <div className="text-center py-8">
          <h1 className="text-2xl font-bold mb-4">{link.meta?.title || 'Smart Link'}</h1>
          {link.meta?.description && (
            <p className="text-gray-600 mb-6">{link.meta.description}</p>
          )}
          <a
            href={link.target}
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Continue to Link
          </a>
        </div>
        <FeedbackGate linkId={link._id.toString()} slug={link.slug} />
      </MiniPageLayout>
    );
  }

  // Render appropriate mini-page based on expansion type
  let expansionComponent;
  
  switch (primaryExpansion.key) {
    case 'event-rsvp':
      const event = await Event.findOne({ linkId: link._id });
      if (!event) {
        return notFound();
      }
      expansionComponent = (
        <EventMiniPage 
          link={link} 
          event={event} 
          config={primaryExpansion.config} 
        />
      );
      break;
      
    case 'poll':
      expansionComponent = (
        <PollMiniPage 
          link={link} 
          config={primaryExpansion.config} 
        />
      );
      break;
      
    case 'file-upload':
      expansionComponent = (
        <FileMiniPage 
          link={link} 
          config={primaryExpansion.config} 
        />
      );
      break;

    case 'affiliate-consent':
      expansionComponent = (
        <AffiliateConsent 
          linkTitle={link.meta?.title || undefined}
          target={link.target}
          disclosure={(primaryExpansion as any).config?.disclosure}
        />
      );
      break;
      
    default:
      expansionComponent = (
        <div className="text-center py-8">
          <h1 className="text-2xl font-bold mb-4">{link.meta?.title || 'Interactive Page'}</h1>
          {link.meta?.description && (
            <p className="text-gray-600 mb-6">{link.meta.description}</p>
          )}
          <a
            href={link.target}
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Continue to Link
          </a>
        </div>
      );
  }

  return (
    <MiniPageLayout link={link}>
      {expansionComponent}
      {enabledExpansions.some(exp => exp.key === 'feedback-gate') && (
        <FeedbackGate linkId={link._id.toString()} slug={link.slug} />
      )}
    </MiniPageLayout>
  );
}

// Generate metadata for SEO
export async function generateMetadata({ params }: MiniPageProps) {
  await dbConnect();
  const { slug } = await params;
  const link = await getLinkBySlug(slug);
  
  if (!link) {
    return {
      title: 'Link Not Found',
      description: 'The requested link could not be found.'
    };
  }

  return {
    title: link.meta?.title || 'Smart Link',
    description: link.meta?.description || 'An interactive smart link',
    openGraph: {
      title: link.meta?.title || 'Smart Link',
      description: link.meta?.description || 'An interactive smart link',
      images: link.meta?.image ? [{ url: link.meta.image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: link.meta?.title || 'Smart Link',
      description: link.meta?.description || 'An interactive smart link',
      images: link.meta?.image ? [link.meta.image] : undefined,
    }
  };
}