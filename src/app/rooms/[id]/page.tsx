import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Page, PageNav } from '@/components/ui/Page';
import { button, card, eyebrow } from '@/components/ui/styles';
import { can, getCurrentUser } from '@/lib/access';
import { floorName, roomTypeLabel } from '@/lib/rooms/labels';
import { getRoomById } from '@/lib/rooms/queries';

interface PageProps {
  params: Promise<{ id: string }>;
}

const sectionHeading = 'heading-accent mb-6 font-heading text-xl font-bold text-ink';

export default async function RoomPage({ params }: PageProps) {
  const { id } = await params;
  const [room, currentUser] = await Promise.all([getRoomById(id), getCurrentUser()]);

  if (!room) {
    notFound();
  }

  const title = `${room.buildingAbbrev} ${room.roomNumber}`;
  const photos = [
    { src: room.photoFront, label: 'Front view' },
    { src: room.photoBack, label: 'Rear view' },
  ].filter((photo): photo is { src: string; label: string } => Boolean(photo.src));

  return (
    <Page>
      <PageNav backHref="/" backLabel="Back to directory">
        {can(currentUser, 'rooms:update') && (
          <Link href={`/rooms/${room.id}/edit`} className={button('primary')}>
            Edit
          </Link>
        )}
      </PageNav>

      <article className={`${card} overflow-hidden`}>
        {photos.length > 0 && (
          <div className={`grid gap-px bg-line ${photos.length === 2 ? 'sm:grid-cols-2' : ''}`}>
            {photos.map((photo) => (
              <figure key={photo.label} className="relative h-64 md:h-96">
                <Image
                  src={photo.src}
                  alt={`${photo.label} of ${title}`}
                  fill
                  sizes={photos.length === 2 ? '(min-width: 640px) 512px, 100vw' : '(min-width: 1024px) 1024px, 100vw'}
                  className="object-cover"
                />
                <figcaption className="absolute bottom-4 left-4 bg-overlay px-3 py-1 text-xs font-medium text-on-overlay">
                  {photo.label}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <header className="border-b border-line p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className={`mb-3 ${eyebrow}`}>{roomTypeLabel(room.roomType)}</p>
              <h1 className="font-heading text-4xl font-bold text-ink">{title}</h1>
              {room.displayName && <p className="mt-1 text-xl text-ink-muted">{room.displayName}</p>}
              <p className="mt-2 text-ink-muted">
                <span className="font-medium text-ink">{room.buildingName}</span> · {floorName(room.floor)}
              </p>
            </div>
            <div className="border border-line bg-surface-muted px-6 py-3 text-center">
              <p className={eyebrow}>Capacity</p>
              <p className="font-heading text-3xl font-bold text-ink">{room.capacity}</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-12 p-8 lg:grid-cols-3">
          <div className="space-y-10 lg:col-span-2">
            {room.notes && (
              <section aria-labelledby="about-heading">
                <h2 id="about-heading" className={sectionHeading}>
                  About this Room
                </h2>
                <p className="whitespace-pre-line text-ink-muted">{room.notes}</p>
              </section>
            )}

            <section aria-labelledby="features-heading">
              <h2 id="features-heading" className={sectionHeading}>
                Equipment &amp; Amenities
              </h2>
              {room.features.length === 0 ? (
                <p className="text-ink-muted">No equipment is listed for this room yet.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                  {room.features.map((feature) => (
                    <li key={feature.id} className="flex items-center justify-between border-b border-line py-3">
                      <span className="flex items-center gap-3 text-ink">
                        <span aria-hidden="true" className="h-2 w-2 bg-rule" />
                        {feature.name}
                      </span>
                      {feature.quantity > 1 && <span className="text-sm font-semibold text-ink-muted">×{feature.quantity}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside>
            <div
              className={`border p-6 ${
                room.accessible ? 'border-success-line bg-success-soft text-success-ink' : 'border-warning-line bg-warning-soft text-warning-ink'
              }`}
            >
              <h2 className="mb-2 font-bold">{room.accessible ? 'ADA Accessible' : 'Limited Accessibility'}</h2>
              <p className="text-sm">
                {room.accessible
                  ? 'This room is fully equipped for wheelchair access and mobility requirements.'
                  : 'This room may have stairs or narrow entryways. Contact facility management for details.'}
              </p>
            </div>
          </aside>
        </div>
      </article>
    </Page>
  );
}
