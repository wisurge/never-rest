import { useQuery } from '@tanstack/react-query';
import type { Market, MarketDetails } from '@/types/tour';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function fetchMarkets(): Promise<Market[]> {
  const res = await fetch(`${API_URL}/api/tour/markets`);
  if (!res.ok) throw new Error('Failed to fetch markets');
  return res.json();
}

async function fetchMarketDetails(id: string): Promise<MarketDetails> {
  const res = await fetch(`${API_URL}/api/tour/markets/${id}`);
  if (!res.ok) throw new Error('Failed to fetch market details');
  return res.json();
}

export const useMarkets = () => useQuery({
  queryKey: ['markets'],
  queryFn: fetchMarkets,
});

export const useMarketDetails = (id: string) => useQuery({
  queryKey: ['market', id],
  queryFn: () => fetchMarketDetails(id),
  enabled: !!id,
});
