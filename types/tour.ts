export type Genre = 'Rock' | 'Top 40' | 'AC' | 'Country';

export type Market = {
  id: string;
  name: string;
  population: number;
  median_age: number;
  male: number;
  female: number;
  coord: [number, number];
  demand_score: number;
  genres: { name: Genre; percent: number; color: string }[];
  venues: { name: string; format: string; capacity: number }[];
};

export interface MarketDetails {
  id: string;
  name: string;
  population: number;
  median_age: number;
  male: number;
  female: number;
  demand_score: number;
  genres: { name: Genre; percent: number; color: string }[];
  venues: { name: string; format: string; capacity: number }[];
}
