'use client';

import { useState } from 'react';

interface FeedbackGateProps {
  linkId: string;
  slug: string;
  className?: string;
}

export default function FeedbackGate({ linkId, slug, className = '' }: FeedbackGateProps) {
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFeedback = async (vote: 'up' | 'down') => {
    if (submitted || loading) return;

    setLoading(true);
    setFeedback(vote);

    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          linkId,
          slug,
          vote,
          note: note.trim() || undefined,
          context: {
            country: 'Unknown', // Would be populated by middleware in real app
            device: typeof window !== 'undefined' ? 
              (window.innerWidth < 768 ? 'mobile' : 'desktop') : 'desktop'
          }
        }),
      });

      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setFeedback(null);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-green-800">
              Thank you for your feedback!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Was this helpful?
        </h3>
        
        <div className="flex justify-center space-x-4 mb-4">
          <button
            onClick={() => handleFeedback('up')}
            disabled={loading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
              feedback === 'up' 
                ? 'bg-green-50 border-green-300 text-green-700' 
                : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L9 6m7 4v-4M9 6l-1.5 1.5M9 6v10l-7-3" />
            </svg>
            <span>Yes</span>
          </button>
          
          <button
            onClick={() => handleFeedback('down')}
            disabled={loading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
              feedback === 'down' 
                ? 'bg-red-50 border-red-300 text-red-700' 
                : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v2a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L15 18m-7-10v-2m7 10l1.5-1.5m-1.5 1.5v-4" />
            </svg>
            <span>No</span>
          </button>
        </div>

        {(feedback === 'down' || feedback === 'up') && !submitted && (
          <div className="text-left">
            <label htmlFor="feedback-note" className="block text-sm font-medium text-gray-700 mb-2">
              Tell us more (optional):
            </label>
            <textarea
              id="feedback-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="How can we improve this experience?"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">
              {note.length}/500 characters
            </p>
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center mt-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-sm text-gray-600">Submitting...</span>
          </div>
        )}
      </div>
    </div>
  );
}