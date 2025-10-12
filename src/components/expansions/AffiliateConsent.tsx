"use client";

import React, { useState } from 'react';

interface Props {
  linkTitle?: string;
  target: string;
  disclosure?: string;
}

export default function AffiliateConsent({ linkTitle, target, disclosure }: Props) {
  const [accepted, setAccepted] = useState(false);

  if (accepted) {
    // Immediately redirect once accepted
    if (typeof window !== 'undefined') {
      window.location.href = target;
    }
    return null;
  }

  const message = disclosure ||
    'Heads up: This is an affiliate/commercial link. We may earn a commission if you purchase via this link. By continuing, you acknowledge this disclosure.';

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 text-center">
      <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
        <svg className="h-6 w-6 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M4.93 4.93l14.14 14.14M12 2a10 10 0 100 20 10 10 0 000-20z" />
        </svg>
      </div>
      <h1 className="text-xl font-semibold mb-2">Affiliate Disclosure</h1>
      <p className="text-gray-600 mb-4">{message}</p>
      <p className="text-gray-500 text-sm mb-6">Destination: {linkTitle || 'External Link'}</p>
      <div className="flex items-center justify-center gap-3">
        <a
          href={target}
          onClick={(e) => {
            e.preventDefault();
            setAccepted(true);
          }}
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          Continue
        </a>
        <a
          href="/"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
        >
          Go Back
        </a>
      </div>
    </div>
  );
}
