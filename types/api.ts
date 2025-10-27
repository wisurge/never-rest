// API Response Types (from backend - snake_case)
export interface DepthData {
  time: string;
  depth_buy: number;  // Backend uses generic naming
  depth_sell: number;
}

export interface FillData {
  time: string;
  price: number;
  qty: number;
}

// Frontend Types (mapped to industry-standard terminology - camelCase)
export interface CombinedChartData {
  time: string;
  bidDepth: number;   // Bid side (buy orders) - industry standard term
  askDepth: number;   // Ask side (sell orders) - industry standard term
  fillVolume: number;
}

// WebSocket types
export type Side = 'Buy' | 'Sell';

export interface Order {
  id: number;
  side: Side;
  price: number;
  filled_qty: number;
  remaining_qty: number;
}

export interface WSOpenEvent {
  event: 'open';
  order: Order;
}

export interface WSFilledEvent {
  event: 'filled';
  id: number;
}

export interface WSCanceledEvent {
  event: 'canceled';
  id: number;
}

export type WSMessage = WSOpenEvent | WSFilledEvent | WSCanceledEvent;


