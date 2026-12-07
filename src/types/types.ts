export interface SearchFilters {
  buildingId?: string;
  roomType?: string;
  minCapacity?: number;
  maxCapacity?: number;
  floor?: number;
  accessible?: boolean;
  featureIds?: string[];
  searchQuery?: string;
}

export interface RoomWithDetails {
  id: string;
  buildingId: string;
  buildingName: string;
  buildingAbbrev: string;
  roomNumber: string;
  roomType: string;
  displayName: string | null;
  capacity: number;
  floor: number;
  accessible: boolean;
  notes: string | null;
  photoFront: string | null;
  photoBack: string | null;
  features: Array<{
    id: string;
    name: string;
    category: string;
    quantity: number;
    details: string | null;
  }>;
}

export interface Building {
  id: string;
  name: string;
  abbreviation: string;
}

export interface Feature {
  id: string;
  name: string;
  category: string;
}

export const ROOM_TYPES = [
  'classroom',
  'computer-lab',
  'science-lab',
  'lecture-hall',
  'office',
  'performance-hall',
  'chapel',
  'gym',
  'breakroom',
  'conference-room',
  'lobby',
  'study-room',
  'special',
] as const;

export type RoomType = (typeof ROOM_TYPES)[number];

export function parseRoomType(value: unknown): RoomType | undefined {
  return ROOM_TYPES.find((roomType) => roomType === value);
}

// Capacity and floor are stored as signed 32-bit integers in PostgreSQL.
export function parseFilterInteger(value: unknown, minimum = -2_147_483_648): number | undefined {
  if (typeof value === 'string') {
    if (!/^[+-]?\d+$/.test(value.trim())) return undefined;
    value = Number(value);
  }

  if (typeof value !== 'number' || !Number.isInteger(value)) return undefined;
  if (value < minimum || value > 2_147_483_647) return undefined;
  return value;
}
