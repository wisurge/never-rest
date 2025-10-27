'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import type { MarketDetails } from '@/types/tour';

const ApexCharts = dynamic(() => import('react-apexcharts'), { ssr: false });

interface MarketSidebarProps {
  market: MarketDetails | null;
}

export default function MarketSidebar({ market }: MarketSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  if (!market) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Select a market to view details
      </div>
    );
  }

  const chartData = market.genres.map((g) => g.percent);
  const chartLabels = market.genres.map((g) => g.name);
  const chartColors = market.genres.map((g) => g.color);
  
  // Filter venues based on search query
  const filteredVenues = market.venues.filter(venue =>
    venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    venue.format.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const chartOptions = {
    chart: {
      type: 'donut' as const,
      background: 'transparent',
    },
    labels: chartLabels,
    colors: chartColors,
    legend: {
      position: 'bottom' as const,
      labels: {
        colors: '#ffffff',
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        colors: ['#ffffff'],
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Genres',
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: 600,
            },
          },
        },
      },
    },
  };

  // Calculate age distribution percentages (mock data for demo)
  const ageRanges = [
    { range: 'Under 18', percent: 11.8 },
    { range: '20 to 24', percent: 3.5 },
    { range: '25 to 34', percent: 7.7 },
    { range: '35 to 44', percent: 7.2 },
    { range: '45 to 54', percent: 6.4 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col overflow-y-auto"
      style={{ backgroundColor: '#212121' }}
    >
      <div className="p-6 space-y-6">
        {/* Market Header with Demographics */}
        <div className="flex gap-6">
          {/* Left: Market Name */}
          <div className="flex flex-col justify-start min-w-[180px]">
            <h2 className="text-2xl font-bold text-white leading-tight">{market.name}</h2>
            <p className="text-sm text-gray-400 mt-2">Demographics</p>
          </div>
          
          {/* Right: Demographics Table */}
          <div className="flex-1 rounded-lg p-3 overflow-x-auto scrollbar-hide" style={{ backgroundColor: '#111111' }}>
            <table className="text-sm min-w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">Median age</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">Male</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">Female</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">Under 18</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">20-24</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">25-34</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">35-44</th>
                  <th className="text-center text-gray-400 pb-2 px-2 whitespace-nowrap">45-54</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="text-white font-semibold text-center pt-2 px-2">{market.median_age}</td>
                  <td className="text-white font-semibold text-center pt-2 px-2">{market.male.toLocaleString()}</td>
                  <td className="text-white font-semibold text-center pt-2 px-2">{market.female.toLocaleString()}</td>
                  <td className="text-white font-semibold text-center pt-2 px-2">
                    {Math.round((market.population * ageRanges[0].percent) / 100).toLocaleString()}
                  </td>
                  <td className="text-white font-semibold text-center pt-2 px-2">
                    {Math.round((market.population * ageRanges[1].percent) / 100).toLocaleString()}
                  </td>
                  <td className="text-white font-semibold text-center pt-2 px-2">
                    {Math.round((market.population * ageRanges[2].percent) / 100).toLocaleString()}
                  </td>
                  <td className="text-white font-semibold text-center pt-2 px-2">
                    {Math.round((market.population * ageRanges[3].percent) / 100).toLocaleString()}
                  </td>
                  <td className="text-white font-semibold text-center pt-2 px-2">
                    {Math.round((market.population * ageRanges[4].percent) / 100).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Venues Section */}
        <div className="pt-6">
          {/* Table Header with Search */}
          <div className="flex items-center justify-between mb-2 pb-2">
            <div className="flex items-center gap-8 text-sm font-semibold text-gray-400">
              <span className="min-w-[150px]">Venue</span>
              <span className="min-w-[100px]">Format</span>
              <span className="min-w-[80px]">Capacity</span>
            </div>
            <div className="relative">
              <svg
                className="w-5 h-5 text-gray-400 absolute left-2 top-1/2 transform -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ backgroundColor: '#111111' }}
                className="rounded px-3 py-1 pl-8 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 border border-border"
              />
            </div>
          </div>

          {/* Venues List */}
          <div className="space-y-2">
            {filteredVenues.length > 0 ? (
              filteredVenues.map((venue, index) => (
                <div
                  key={index}
                  className="rounded-lg p-3 transition-colors group"
                  style={{ backgroundColor: '#111111' }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-8 text-sm flex-1">
                      <span className="text-white font-medium min-w-[150px]">{venue.name}</span>
                      <span className="text-gray-400 min-w-[100px]">{venue.format}</span>
                      <span className="text-white min-w-[80px]">
                        {venue.capacity > 0 ? venue.capacity.toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      View details →
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4 text-sm">
                No venues found
              </div>
            )}
          </div>
        </div>

        {/* Venue Classification Chart */}
        <div className="pt-6">
          <div className="rounded-lg p-4" style={{ backgroundColor: '#111111' }}>
            <h3 className="text-lg font-semibold text-white mb-4">
              Venue classification for entire market
            </h3>
            <div className="h-64">
              <ApexCharts
                options={chartOptions}
                series={chartData}
                type="donut"
                height={240}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
