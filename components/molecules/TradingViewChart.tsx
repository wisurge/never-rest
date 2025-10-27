'use client';

import React, { useEffect, useRef, memo } from 'react';
import { 
  createChart, 
  IChartApi, 
  ISeriesApi,
  HistogramData,
  ColorType,
  CrosshairMode,
  LineStyle,
  Time
} from 'lightweight-charts';
import { CombinedChartData } from '@/types/api';

export type TimeWindow = '5min' | '15min' | '30min' | '1hour' | 'all';

interface TradingViewChartProps {
  data: CombinedChartData[];
  timeWindow?: TimeWindow;
}

function TradingViewChart({ data, timeWindow = 'all' }: TradingViewChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const bidDepthSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
  const askDepthSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
  const fillVolumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const previousTimeWindowRef = useRef<TimeWindow>(timeWindow);
  const isInitialLoadRef = useRef<boolean>(true);

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const container = chartContainerRef.current;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: '#0f1419' },
        textColor: '#d1d4dc',
        fontSize: 12,
      },
      width: container.clientWidth,
      height: 400,
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.6)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.6)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          width: 1,
          color: 'rgba(156, 163, 175, 0.5)',
          style: LineStyle.Dashed,
        },
        horzLine: {
          width: 1,
          color: 'rgba(156, 163, 175, 0.5)',
          style: LineStyle.Dashed,
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(42, 46, 57, 0.8)',
        visible: true,
      },
      leftPriceScale: {
        borderColor: 'rgba(42, 46, 57, 0.8)',
        visible: true,
      },
      timeScale: {
        borderColor: 'rgba(42, 46, 57, 0.8)',
        timeVisible: true,
        secondsVisible: true,
        rightOffset: 12,
        barSpacing: 8,
        fixLeftEdge: false,
        fixRightEdge: false,
        lockVisibleTimeRangeOnResize: true,
        rightBarStaysOnScroll: true,
        visible: true,
        shiftVisibleRangeOnNewBar: true,
      },
    });

    chartRef.current = chart;

    // Create fill volume series FIRST (background layer)
    const fillVolumeSeries = chart.addHistogramSeries({
      color: 'rgba(59, 130, 246, 0.5)',
      title: 'Fill Volume',
      priceScaleId: 'right',
      priceFormat: {
        type: 'volume',
      },
    });

    // Create bid depth series (BUY orders - GREEN)
    const bidDepthSeries = chart.addAreaSeries({
      topColor: 'rgba(34, 197, 94, 0.4)',
      bottomColor: 'rgba(34, 197, 94, 0.0)',
      lineColor: 'rgba(34, 197, 94, 0.9)',
      lineWidth: 2,
      title: 'Bid Depth',
      priceScaleId: 'left',
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });

    // Create ask depth series (SELL orders - RED)
    const askDepthSeries = chart.addAreaSeries({
      topColor: 'rgba(239, 68, 68, 0.4)',
      bottomColor: 'rgba(239, 68, 68, 0.0)',
      lineColor: 'rgba(239, 68, 68, 0.9)',
      lineWidth: 2,
      title: 'Ask Depth',
      priceScaleId: 'left',
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });

    bidDepthSeriesRef.current = bidDepthSeries;
    askDepthSeriesRef.current = askDepthSeries;
    fillVolumeSeriesRef.current = fillVolumeSeries;

    // Handle resize
    const handleResize = () => {
      if (container && chartRef.current) {
        chartRef.current.applyOptions({
          width: container.clientWidth,
        });
      }
    };

    resizeObserverRef.current = new ResizeObserver(handleResize);
    resizeObserverRef.current.observe(container);

    // Cleanup
    return () => {
      if (resizeObserverRef.current && container) {
        resizeObserverRef.current.unobserve(container);
      }
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, []);

  // Update data when it changes
  useEffect(() => {
    if (!bidDepthSeriesRef.current || !askDepthSeriesRef.current || !fillVolumeSeriesRef.current) {
      return;
    }

    if (data.length === 0) {
      return;
    }

    // Convert data to chart format
    const bidDepthData: { time: Time; value: number }[] = [];
    const askDepthData: { time: Time; value: number }[] = [];
    const fillVolumeData: HistogramData[] = [];

    data.forEach((point) => {
      // Convert ISO timestamp to Unix timestamp (seconds)
      const time = Math.floor(new Date(point.time).getTime() / 1000) as Time;

      bidDepthData.push({
        time,
        value: point.bidDepth,
      });

      askDepthData.push({
        time,
        value: point.askDepth,
      });

      // Color fill volume based on market pressure (bid vs ask depth)
      let fillColor = 'transparent';
      if (point.fillVolume > 0) {
        if (point.bidDepth > point.askDepth) {
          // Buying pressure dominant - green like bids
          fillColor = 'rgba(34, 197, 94, 0.3)';
        } else {
          // Selling pressure dominant - red like asks
          fillColor = 'rgba(239, 68, 68, 0.3)';
        }
      }

      fillVolumeData.push({
        time,
        value: point.fillVolume,
        color: fillColor,
      });
    });

    // Set data
    bidDepthSeriesRef.current.setData(bidDepthData);
    askDepthSeriesRef.current.setData(askDepthData);
    fillVolumeSeriesRef.current.setData(fillVolumeData);

    // Handle visible range: only update on initial load or time window change
    // This preserves user's pan/zoom position during live updates
    if (chartRef.current && data.length > 0) {
      const timeWindowChanged = previousTimeWindowRef.current !== timeWindow;
      
      // Initial load: set up the chart view
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
        
        if (timeWindow === 'all') {
          chartRef.current.timeScale().fitContent();
        } else {
          // Wait for sufficient data before setting initial range
          // This ensures we have enough data to properly display the selected time window
          const timeWindowMs: Record<Exclude<TimeWindow, 'all'>, number> = {
            '5min': 5 * 60 * 1000,
            '15min': 15 * 60 * 1000,
            '30min': 30 * 60 * 1000,
            '1hour': 60 * 60 * 1000,
          };

          const windowMs = timeWindowMs[timeWindow as Exclude<TimeWindow, 'all'>];
          const dataSpan = new Date(data[data.length - 1].time).getTime() - new Date(data[0].time).getTime();
          
          // Only set specific time range if we have enough data
          if (dataSpan >= windowMs) {
            const toTimeMs = new Date(data[data.length - 1].time).getTime();
            const toTime = Math.floor(toTimeMs / 1000) as Time;
            const fromTime = (Number(toTime) - Math.floor(windowMs / 1000)) as Time;

            chartRef.current.timeScale().setVisibleRange({
              from: fromTime,
              to: toTime,
            });
          } else {
            // If not enough data, fit content to show what's available
            chartRef.current.timeScale().fitContent();
          }
        }
      } 
      // Time window changed: update the visible range
      else if (timeWindowChanged) {
        previousTimeWindowRef.current = timeWindow;
        
        if (timeWindow === 'all') {
          chartRef.current.timeScale().fitContent();
        } else {
          // Convert ISO string to Unix timestamp
          const toTimeMs = new Date(data[data.length - 1].time).getTime();
          const toTime = Math.floor(toTimeMs / 1000) as Time;
          
          const timeWindowMs: Record<Exclude<TimeWindow, 'all'>, number> = {
            '5min': 5 * 60 * 1000,
            '15min': 15 * 60 * 1000,
            '30min': 30 * 60 * 1000,
            '1hour': 60 * 60 * 1000,
          };

          const windowMs = timeWindowMs[timeWindow as Exclude<TimeWindow, 'all'>];
          const fromTime = (Number(toTime) - Math.floor(windowMs / 1000)) as Time;

          chartRef.current.timeScale().setVisibleRange({
            from: fromTime,
            to: toTime,
          });
        }
      }
      // During normal updates: do nothing, let user maintain their pan/zoom position
    }
  }, [data, timeWindow]);

  return (
    <div className="relative w-full h-full">
      <div ref={chartContainerRef} className="w-full h-full" />
      
      {/* Legend */}
      <div className="absolute top-2 left-2 bg-gray-900/90 backdrop-blur-sm rounded-lg shadow-lg border border-gray-700 p-2.5 text-xs space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-green-500"></div>
          <span className="text-gray-200 font-medium">Bid Depth</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-red-500"></div>
          <span className="text-gray-200 font-medium">Ask Depth</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            <div className="w-2 h-2 bg-green-500 opacity-60"></div>
            <div className="w-2 h-2 bg-red-500 opacity-60"></div>
          </div>
          <span className="text-gray-200 font-medium">Fill Volume</span>
        </div>
        <div className="text-[10px] text-gray-400 italic pt-1 border-t border-gray-700">
          Green: Buy pressure | Red: Sell pressure
        </div>
      </div>
    </div>
  );
}

// Export memoized component
export default memo(TradingViewChart, (prevProps, nextProps) => {
  // Re-render if timeWindow changes
  if (prevProps.timeWindow !== nextProps.timeWindow) {
    return false;
  }
  
  // Only re-render if data length changes or last item changes
  if (prevProps.data.length !== nextProps.data.length) {
    return false;
  }
  
  if (prevProps.data.length === 0) {
    return true;
  }
  
  const prevLast = prevProps.data[prevProps.data.length - 1];
  const nextLast = nextProps.data[nextProps.data.length - 1];
  
  return prevLast.time === nextLast.time &&
         prevLast.bidDepth === nextLast.bidDepth &&
         prevLast.askDepth === nextLast.askDepth &&
         prevLast.fillVolume === nextLast.fillVolume;
});
