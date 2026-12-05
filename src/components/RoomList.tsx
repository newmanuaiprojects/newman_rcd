import Link from 'next/link';
import { card, chip, eyebrow } from '@/components/ui/styles';
import { floorLabel, roomTypeLabel } from '@/lib/rooms/labels';
import type { RoomWithDetails } from '@/types/types';

interface RoomListProps {
  rooms: RoomWithDetails[];
}

export function RoomList({ rooms }: RoomListProps) {
  if (rooms.length === 0) {
    return (
      <div className={`${card} p-12 text-center`}>
        <svg className="mx-auto mb-4 h-12 w-12 text-ink-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
        <h2 className="mb-2 font-heading text-lg font-bold text-ink">No rooms found</h2>
        <p className="text-ink-muted">Try adjusting your filters to see more results</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-sm text-ink-muted">
        Found <span className="font-semibold text-ink">{rooms.length}</span> room{rooms.length === 1 ? '' : 's'}
      </h2>
      <ul className="grid grid-cols-1 gap-4">
        {rooms.map((room) => (
          <li key={room.id}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function RoomCard({ room }: { room: RoomWithDetails }) {
  const featuresByCategory = room.features.reduce(
    (acc, feature) => {
      if (!acc[feature.category]) {
        acc[feature.category] = [];
      }
      acc[feature.category].push(feature);
      return acc;
    },
    {} as Record<string, typeof room.features>
  );

  const stats = [
    { label: 'Type', value: roomTypeLabel(room.roomType) },
    { label: 'Capacity', value: `${room.capacity} people` },
    { label: 'Floor', value: floorLabel(room.floor) },
    { label: 'Features', value: room.features.length },
  ];

  return (
    <Link href={`/rooms/${room.id}`} className={`${card} block p-6 transition-colors hover:border-selected-line`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-ink">
            {room.buildingAbbrev} {room.roomNumber}
            {room.displayName && <span className="ml-2 font-sans text-base font-normal text-ink-muted">({room.displayName})</span>}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{room.buildingName}</p>
        </div>
        {!room.accessible && (
          <span className={chip('warning')} title="Not wheelchair accessible">
            Limited Access
          </span>
        )}
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt className={eyebrow}>{label}</dt>
            <dd className="text-sm font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {room.features.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          {Object.entries(featuresByCategory).map(([category, features]) => (
            <div key={category} className="flex flex-wrap gap-2">
              {features.slice(0, 5).map((feature) => (
                <span key={feature.id} className={chip('selected')} title={feature.details || undefined}>
                  {feature.name}
                  {feature.quantity > 1 && ` (${feature.quantity})`}
                </span>
              ))}
            </div>
          ))}
          {room.features.length > 5 && <span className={chip()}>+{room.features.length - 5} more</span>}
        </div>
      )}

      {room.notes && <p className="mt-4 line-clamp-2 border-t border-line pt-4 text-sm text-ink-muted">{room.notes}</p>}
    </Link>
  );
}
