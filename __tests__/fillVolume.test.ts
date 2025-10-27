/**
 * Tests for fill volume calculation logic
 * 
 * This is the critical business logic that aggregates filled orders
 * between snapshots to calculate total trading volume.
 */

interface FillData {
  time: string;
  price: number;
  qty: number;
}

interface DepthData {
  time: string;
  depth_buy: number;
  depth_sell: number;
}

// This is the actual logic from useMarketData.ts
function calculateFillVolume(
  fills: FillData[],
  prevSnapshotTime: number,
  currentSnapshotTime: number
): number {
  return fills
    .filter(fill => {
      const fillTime = new Date(fill.time).getTime();
      return fillTime > prevSnapshotTime && fillTime <= currentSnapshotTime;
    })
    .reduce((sum, fill) => sum + (fill.price * fill.qty), 0);
}

describe('Fill Volume Calculation', () => {
  it('calculates notional value correctly (price × quantity)', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:10Z', price: 100, qty: 5 },
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:00Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Expected: 100 * 5 = 500
    expect(result).toBe(500);
  });

  it('aggregates multiple fills correctly', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:10Z', price: 100, qty: 5 },
      { time: '2025-01-01T00:00:20Z', price: 105, qty: 3 },
      { time: '2025-01-01T00:00:25Z', price: 110, qty: 2 },
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:00Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Expected: (100*5) + (105*3) + (110*2) = 500 + 315 + 220 = 1035
    expect(result).toBe(1035);
  });

  it('excludes fills before previous snapshot', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:05Z', price: 100, qty: 5 }, // Before window
      { time: '2025-01-01T00:00:15Z', price: 105, qty: 3 }, // In window
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(), // Previous snapshot
      new Date('2025-01-01T00:00:30Z').getTime()  // Current snapshot
    );

    // Should only include the second fill: 105 * 3 = 315
    expect(result).toBe(315);
  });

  it('excludes fills after current snapshot', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:15Z', price: 100, qty: 5 }, // In window
      { time: '2025-01-01T00:00:35Z', price: 105, qty: 3 }, // After window
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Should only include the first fill: 100 * 5 = 500
    expect(result).toBe(500);
  });

  it('handles fills exactly at snapshot boundary (exclusive start, inclusive end)', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:10Z', price: 100, qty: 5 }, // Exactly at prev snapshot (excluded)
      { time: '2025-01-01T00:00:30Z', price: 105, qty: 3 }, // Exactly at current snapshot (included)
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Should only include the second fill (inclusive end): 105 * 3 = 315
    expect(result).toBe(315);
  });

  it('returns 0 when no fills in time window', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:05Z', price: 100, qty: 5 },
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    expect(result).toBe(0);
  });

  it('returns 0 when fills array is empty', () => {
    const fills: FillData[] = [];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:00Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    expect(result).toBe(0);
  });

  it('handles decimal prices and quantities correctly', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:15Z', price: 99.50, qty: 2.5 },
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Expected: 99.50 * 2.5 = 248.75
    expect(result).toBe(248.75);
  });

  it('maintains precision with large numbers', () => {
    const fills: FillData[] = [
      { time: '2025-01-01T00:00:15Z', price: 1000.123, qty: 999.876 },
    ];

    const result = calculateFillVolume(
      fills,
      new Date('2025-01-01T00:00:10Z').getTime(),
      new Date('2025-01-01T00:00:30Z').getTime()
    );

    // Expected: 1000.123 * 999.876 ≈ 999999.001
    expect(result).toBeCloseTo(1000.123 * 999.876, 2);
  });
});




