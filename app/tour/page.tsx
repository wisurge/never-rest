'use client';

import { useState } from 'react';
import MapView from '@/components/molecules/MapView';
import MarketSidebar from '@/components/molecules/MarketSidebar';
import TourHeader from '@/components/molecules/TourHeader';
import TourNavTabs from '@/components/molecules/TourNavTabs';
import { mockMarkets } from '@/data/mockMarkets';
import type { Market, MarketDetails } from '@/types/tour';

function TourVisualizer() {
  const [selectedMarketId, setSelectedMarketId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('Venues');
  const markets = mockMarkets;
  
  // Find the selected market details
  const marketDetails: MarketDetails | null = selectedMarketId
    ? markets.find(m => m.id === selectedMarketId) || null
    : null;
  
  const selectedMarket = selectedMarketId
    ? markets.find(m => m.id === selectedMarketId) || null
    : null;

  const handleMarketSelect = (market: Market) => {
    setSelectedMarketId(market.id);
  };
  
  const handleMarketChange = (marketId: string) => {
    setSelectedMarketId(marketId);
  };

  return (
    <div className="h-screen w-screen text-white flex flex-col" style={{ backgroundColor: '#111111' }}>
      {/* Header */}
      <TourHeader 
        markets={markets}
        selectedMarket={selectedMarket}
        onMarketChange={handleMarketChange}
      />
      
      {/* Navigation Tabs */}
      <TourNavTabs 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden gap-4 p-4">
        {/* Map Section - 45% */}
        <div className="w-[45%] relative bg-background rounded-lg overflow-hidden">
          <div className="absolute top-6 left-6 z-10">
            <div className="bg-surface/90 backdrop-blur-sm border border-border rounded-lg px-4 py-2">
              <h2 className="text-xl font-bold text-white mb-1">
                {selectedMarket?.name || 'Select a Market'}
              </h2>
              {selectedMarket && (
                <p className="text-sm text-gray-400">
                  Population: {selectedMarket.population.toLocaleString()}
                </p>
              )}
            </div>
          </div>
          <div className="w-full h-full">
            <MapView
              markets={markets}
              selectedMarketId={selectedMarketId}
              onMarketSelect={handleMarketSelect}
            />
          </div>
        </div>

        {/* Sidebar Section - 55% */}
        <div className="w-[55%] bg-surface rounded-lg overflow-hidden">
          <MarketSidebar market={marketDetails || null} />
        </div>
      </div>
    </div>
  );
}

export default function TourPage() {
  return <TourVisualizer />;
}
