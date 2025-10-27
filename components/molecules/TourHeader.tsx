'use client';

import { useState } from 'react';
import type { Market } from '@/types/tour';

interface TourHeaderProps {
  markets: Market[];
  selectedMarket: Market | null;
  onMarketChange: (marketId: string) => void;
}

export default function TourHeader({ markets, selectedMarket, onMarketChange }: TourHeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="border-b border-border px-6 py-3" style={{ backgroundColor: '#111111' }}>
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <div>
              <div className="text-sm text-gray-300">Welcome, test@azimuth.fm</div>
              <div className="text-xs text-gray-500">Your Data-Driven Path to Unforgettable Shows</div>
            </div>
          </div>
        </div>

        {/* Center - Logo */}
        <div className="flex-1 flex justify-center">
          <h1 className="text-2xl font-bold text-white tracking-wider">AZIMUTH</h1>
        </div>

        {/* Right Section - Market Selector */}
        <div className="flex-1 flex items-center justify-end gap-4">
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-background border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <span className="text-white font-medium">
                {selectedMarket?.name || 'Select Market'}
              </span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-xl z-50">
                <div className="p-2">
                  {markets.map((market) => (
                    <button
                      key={market.id}
                      onClick={() => {
                        onMarketChange(market.id);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-white hover:bg-surface rounded transition-colors"
                    >
                      {market.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Icon */}
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="w-10 h-10 bg-background rounded-full flex items-center justify-center hover:bg-surface transition-colors"
          >
            <svg className="w-6 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 2c4.418 0 8 3.582 8 8s-3.582 8-8 8-8-3.582-8-8 3.582-8 8-8zm0 2c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 1.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

