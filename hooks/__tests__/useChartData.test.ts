import { renderHook } from '@testing-library/react';
import { useChartData } from '../useChartData';
import { CombinedChartData } from '@/types/api';

describe('useChartData', () => {
  const mockData: CombinedChartData[] = [
    { time: '2025-01-01T00:00:00Z', bidDepth: 100, askDepth: 200, fillVolume: 50 },
    { time: '2025-01-01T00:01:00Z', bidDepth: 150, askDepth: 250, fillVolume: 75 },
    { time: '2025-01-01T00:02:00Z', bidDepth: 200, askDepth: 300, fillVolume: 100 },
  ];

  it('returns empty array when no data provided', () => {
    const { result } = renderHook(() =>
      useChartData({ data: [], maxPoints: 200 })
    );

    expect(result.current).toEqual([]);
  });

  it('returns all data when no filtering applied', () => {
    const { result } = renderHook(() =>
      useChartData({ data: mockData, maxPoints: 200 })
    );

    expect(result.current).toHaveLength(3);
  });

  it('does not down-sample when data length <= maxPoints', () => {
    const { result } = renderHook(() =>
      useChartData({ data: mockData, maxPoints: 10 })
    );

    expect(result.current).toHaveLength(3);
  });

  it('down-samples when data length > maxPoints', () => {
    const largeData: CombinedChartData[] = Array.from({ length: 1000 }, (_, i) => ({
      time: new Date(Date.now() - (1000 - i) * 1000).toISOString(),
      bidDepth: Math.random() * 1000,
      askDepth: Math.random() * 1000,
      fillVolume: Math.random() * 100,
    }));

    const { result } = renderHook(() =>
      useChartData({ data: largeData, maxPoints: 200 })
    );

    expect(result.current.length).toBeLessThanOrEqual(200);
    expect(result.current.length).toBeGreaterThan(0);
  });

  it('handles invalid timestamps gracefully', () => {
    const dataWithInvalidTime: CombinedChartData[] = [
      { time: 'invalid-date', bidDepth: 100, askDepth: 200, fillVolume: 50 },
      { time: '2025-01-01T00:00:00Z', bidDepth: 150, askDepth: 250, fillVolume: 75 },
    ];

    const { result } = renderHook(() =>
      useChartData({ data: dataWithInvalidTime, maxPoints: 200 })
    );

    // Should filter out invalid timestamps
    expect(result.current.length).toBe(1);
    expect(result.current[0].time).toBe('2025-01-01T00:00:00Z');
  });

  it('preserves first and last data points when down-sampling', () => {
    const largeData: CombinedChartData[] = Array.from({ length: 1000 }, (_, i) => ({
      time: new Date(Date.now() - (1000 - i) * 1000).toISOString(),
      bidDepth: i,
      askDepth: i * 2,
      fillVolume: i * 0.5,
    }));

    const { result } = renderHook(() =>
      useChartData({ data: largeData, maxPoints: 50 })
    );

    // LTTB should always include first and last points
    expect(result.current[0]).toEqual(largeData[0]);
    expect(result.current[result.current.length - 1]).toEqual(largeData[largeData.length - 1]);
  });
});



