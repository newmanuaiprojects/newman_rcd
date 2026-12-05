export const FLOORS = Array.from({ length: 11 }, (_, floor) => floor);

export function floorLabel(floor: number): string {
  if (floor === 0) return 'Ground';
  return floor > 0 ? String(floor) : `B${-floor}`;
}

export function floorName(floor: number): string {
  return floor === 0 ? 'Ground floor' : `Floor ${floorLabel(floor)}`;
}

export function roomTypeLabel(type: string): string {
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
