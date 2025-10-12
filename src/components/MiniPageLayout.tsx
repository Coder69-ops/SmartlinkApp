'use client';

import { type ILink } from '@/models';
import { ReactNode } from 'react';

interface MiniPageLayoutProps {
  link: ILink;
  children: ReactNode;
}

export default function MiniPageLayout({ link, children }: MiniPageLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {link.meta?.image && (
                <img 
                  src={link.meta.image} 
                  alt="" 
                  className="w-8 h-8 rounded object-cover"
                />
              )}
              <div>
                <h1 className="font-semibold text-gray-900 truncate">
                  {link.meta?.title || 'Smart Link'}
                </h1>
                <p className="text-sm text-gray-500 truncate">
                  {new URL(link.target).hostname}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Smart Link
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <span>Powered by</span>
              <span className="font-semibold text-blue-600">SmartLink</span>
            </div>
            <a 
              href={link.target}
              className="text-blue-600 hover:text-blue-700 font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Original Link →
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}