import { useMemo } from 'react';
import { CombinedChartData } from '@/types/api';

export type TimeWindow = '5min' | '15min' | '30min' | '1hour' | 'all';

interface UseChartDataProps {
  data: CombinedChartData[];
  maxPoints: number;
}

/**
 * Custom hook for down-sampling chart data
 * 
 * Features:
 * - Down-sampling: Reduces data points to maxPoints for better performance using LTTB algorithm
 * - Memoization: Only recalculates when inputs change
 * 
 * Design Decision: Time window filtering is handled by TradingView's setVisibleRange API
 * instead of filtering data here. This allows users to pan outside the selected time window
 * to view historical data, which is standard behavior in professional trading platforms.
 * 
 * Production Considerations:
 * - For production, implement lazy loading from backend when panning beyond cached data
 * - Use WebSocket or polling to fetch historical data on demand
 * - Consider using different down-sampling thresholds based on zoom level
 */
export function useChartData({ data, maxPoints }: UseChartDataProps): CombinedChartData[] {
  return useMemo(() => {
    if (data.length === 0) {
      return [];
    }

    // Filter out invalid timestamps
    const validData = data.filter(point => {
      const pointTime = new Date(point.time).getTime();
      if (isNaN(pointTime)) {
        console.warn(`Invalid timestamp received: "${point.time}" - data point skipped`);
        return false;
      }
      return true;
    });

    // Down-sample if needed
    if (validData.length <= maxPoints) {
      return validData;
    }

    // Use LTTB (Largest Triangle Three Buckets) algorithm for smart down-sampling
    return downsampleLTTB(validData, maxPoints);
  }, [data, maxPoints]);
}

/**
 * Largest Triangle Three Buckets (LTTB) down-sampling algorithm
 * Preserves visual characteristics of the data better than simple decimation
 * 
 * @param data - Array of data points to down-sample
 * @param threshold - Target number of points
 * @returns Down-sampled array
 */
function downsampleLTTB(data: CombinedChartData[], threshold: number): CombinedChartData[] {
  if (threshold >= data.length || threshold === 0) {
    return data;
  }

  // Always include first and last points
  const sampled: CombinedChartData[] = [];
  sampled.push(data[0]);

  // Bucket size. Leave room for start and end data points
  const bucketSize = (data.length - 2) / (threshold - 2);

  let a = 0; // Initially a is the first point in the triangle

  for (let i = 0; i < threshold - 2; i++) {
    // Calculate point average for next bucket (for triangle apex)
    let avgX = 0;
    let avgY = 0;
    let avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    let avgRangeEnd = Math.floor((i + 2) * bucketSize) + 1;
    avgRangeEnd = avgRangeEnd < data.length ? avgRangeEnd : data.length;

    const avgRangeLength = avgRangeEnd - avgRangeStart;

    for (; avgRangeStart < avgRangeEnd; avgRangeStart++) {
      avgX += new Date(data[avgRangeStart].time).getTime();
      avgY += data[avgRangeStart].bidDepth + data[avgRangeStart].askDepth;
    }
    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    // Get the range for this bucket
    let rangeOffs = Math.floor((i + 0) * bucketSize) + 1;
    const rangeTo = Math.floor((i + 1) * bucketSize) + 1;

    // Point a (previous selected point)
    const pointAX = new Date(data[a].time).getTime();
    const pointAY = data[a].bidDepth + data[a].askDepth;

    let maxArea = -1;
    let maxAreaPoint = rangeOffs;

    for (; rangeOffs < rangeTo; rangeOffs++) {
      // Calculate triangle area over three buckets
      const pointX = new Date(data[rangeOffs].time).getTime();
      const pointY = data[rangeOffs].bidDepth + data[rangeOffs].askDepth;

      const area = Math.abs(
        (pointAX - avgX) * (pointY - pointAY) - (pointAX - pointX) * (avgY - pointAY)
      ) * 0.5;

      if (area > maxArea) {
        maxArea = area;
        maxAreaPoint = rangeOffs;
      }
    }

    sampled.push(data[maxAreaPoint]); // Pick the point with the largest area
    a = maxAreaPoint; // This point is the next a
  }

  sampled.push(data[data.length - 1]); // Always add last point

  return sampled;
}

