'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { Market } from '@/types/tour';

interface MapViewProps {
  markets: Market[];
  selectedMarketId: string | null;
  onMarketSelect: (market: Market) => void;
}

export default function MapView({ markets, selectedMarketId, onMarketSelect }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<Map<string, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-98.5795, 39.8283], // Center of US
      zoom: 3,
    });

    // Cleanup
    return () => {
      map.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markers.current.forEach((marker) => marker.remove());
    markers.current.clear();

    // Add markets as markers
    markets.forEach((market) => {
      const [lng, lat] = market.coord;
      
      const el = document.createElement('div');
      el.className = `market-marker ${selectedMarketId === market.id ? 'selected' : ''}`;
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = '#2dd4bf';
      el.style.border = selectedMarketId === market.id ? '3px solid #f7c948' : '2px solid #fff';
      el.style.cursor = 'pointer';
      el.style.boxShadow = '0 0 10px rgba(45, 212, 191, 0.5)';

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 }).setHTML(`
            <div class="text-white font-semibold">${market.name}</div>
            <div class="text-sm text-gray-300">Population: ${market.population.toLocaleString()}</div>
          `)
        )
        .addTo(map.current!);

      el.addEventListener('click', () => {
        onMarketSelect(market);
      });

      markers.current.set(market.id, marker);
    });
  }, [markets, selectedMarketId, onMarketSelect]);

  useEffect(() => {
    if (!map.current || !selectedMarketId) return;

    const market = markets.find((m) => m.id === selectedMarketId);
    if (!market) return;

    const [lng, lat] = market.coord;
    map.current.flyTo({
      center: [lng, lat],
      zoom: 6,
      duration: 1000,
    });
  }, [selectedMarketId, markets]);

  return (
    <div className="w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}
