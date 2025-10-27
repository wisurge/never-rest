'use client';

import { useState } from 'react';
import { useMarketData } from '@/hooks/useMarketData';
import { TimeWindow } from '@/hooks/useChartData';
import TradingViewChart from '@/components/molecules/TradingViewChart';

const TIME_WINDOWS: TimeWindow[] = ['5min', '15min', '30min', '1hour', 'all'];

export default function Dashboard() {
  const { data, loading, error, resync, isResyncing } = useMarketData();
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('15min');
  
  // Pass all data to chart - no down-sampling needed for 90 min dataset (1080 points max)
  // TradingView can handle this easily. Down-sampling would remove data needed for panning.
  const chartData = data;

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading market data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h3 className="text-red-800 font-semibold mb-2">Error Loading Data</h3>
          <p className="text-red-600">{error}</p>
          <p className="text-sm text-red-500 mt-2">
            Make sure the backend server is running on port 3000
          </p>
        </div>
      </div>
    );
  }

  // Calculate current totals (always use latest data point)
  const latestData = data[data.length - 1];
  const totalBidDepth = latestData?.bidDepth || 0;
  const totalAskDepth = latestData?.askDepth || 0;
  
  // Calculate fill volume for the selected time window
  const totalFillVolume = (() => {
    if (timeWindow === 'all') {
      return data.reduce((sum, d) => sum + d.fillVolume, 0);
    }
    
    const now = Date.now();
    const timeWindowMs: Record<Exclude<TimeWindow, 'all'>, number> = {
      '5min': 5 * 60 * 1000,
      '15min': 15 * 60 * 1000,
      '30min': 30 * 60 * 1000,
      '1hour': 60 * 60 * 1000,
    };
    
    const cutoffTime = now - timeWindowMs[timeWindow as Exclude<TimeWindow, 'all'>];
    return data
      .filter(d => new Date(d.time).getTime() >= cutoffTime)
      .reduce((sum, d) => sum + d.fillVolume, 0);
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Open Orders Dashboard
            </h1>
            <p className="text-gray-600">
              Real-time visualization of order depth and fill volume
            </p>
          </div>
          <button
            onClick={resync}
            disabled={isResyncing}
            className={`
              px-6 py-3 rounded-lg font-semibold transition-all duration-200
              flex items-center gap-2 self-start md:self-center
              ${isResyncing 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-md hover:shadow-lg'
              }
            `}
          >
            <svg 
              className={`w-5 h-5 ${isResyncing ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
              />
            </svg>
            {isResyncing ? 'Syncing...' : 'Resync Data'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Bid Depth Card */}
          <div className="group relative bg-gradient-to-br from-white to-green-50 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-green-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  BID
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Current Bid Depth</h3>
              <p className="text-3xl font-bold text-green-600 mb-1">
                ${totalBidDepth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500">Unfilled bid orders</p>
            </div>
          </div>

          {/* Ask Depth Card */}
          <div className="group relative bg-gradient-to-br from-white to-red-50 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-red-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-red-100 rounded-lg">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-red-600 bg-red-100 px-2 py-1 rounded-full">
                  ASK
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Current Ask Depth</h3>
              <p className="text-3xl font-bold text-red-600 mb-1">
                ${totalAskDepth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500">Unfilled ask orders</p>
            </div>
          </div>

          {/* Fill Volume Card */}
          <div className="group relative bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-blue-100 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  FILLED
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Total Fill Volume</h3>
              <p className="text-3xl font-bold text-blue-600 mb-1">
                ${totalFillVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500">Orders executed</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Historical Order Depth & Fill Volume
              </h2>
              
              {/* Time Window Selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 font-medium">Time Window:</span>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  {TIME_WINDOWS.map((window) => (
                    <button
                      key={window}
                      onClick={() => setTimeWindow(window)}
                      className={`
                        px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200
                        ${timeWindow === window
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                        }
                      `}
                    >
                      {window === 'all' ? 'All' : window.replace('min', 'm').replace('hour', 'h')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-green-500"></div>
                <span>Bid Depth: Notional value of unfilled bid orders</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-0.5 bg-red-500"></div>
                <span>Ask Depth: Notional value of unfilled ask orders</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  <div className="w-2 h-2 bg-green-500 opacity-60"></div>
                  <div className="w-2 h-2 bg-red-500 opacity-60"></div>
                </div>
                <span>Fill Volume: Green (buy pressure) | Red (sell pressure)</span>
              </div>
            </div>
            
            {/* Performance Info */}
            <div className="text-xs text-gray-500 mb-2">
              Displaying {data.length} data points
              {data.length > 500 && (
                <span className="ml-1 text-green-600">
                  (all data loaded for smooth panning)
                </span>
              )}
            </div>
          </div>
          <div className="h-96">
            <TradingViewChart data={chartData} timeWindow={timeWindow} />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <div className="flex items-center justify-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live WebSocket Connection</span>
            </div>
            <span>•</span>
            <span>{data.length} data points loaded</span>
            <span>•</span>
            <span>Snapshot every 5s</span>
          </div>
        </div>
      </div>
    </div>
  );
}


