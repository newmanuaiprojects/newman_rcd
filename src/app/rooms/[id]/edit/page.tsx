import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBuildings, getFeatures } from '@/lib/rooms/queries';
import { updateRoomAction } from '@/actions/room-form';
import { FormSection } from '@/components/FormSection';
import { RoomForm } from '@/components/RoomForm';
import { Page, PageHeader, PageNav } from '@/components/ui/Page';
import { requirePermission } from '@/lib/access';
import { getRoomForEdit, getRoomHistory } from '@/lib/rooms/data';

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Edit room',
};

const campusTime = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Chicago',
});

export default async function EditRoomPage({ params }: PageProps) {
  await requirePermission('rooms:update');
  const { id } = await params;
  const [room, history, buildings, features] = await Promise.all([
    getRoomForEdit(id),
    getRoomHistory(id),
    getBuildings(),
    getFeatures(),
  ]);
  if (!room) notFound();

  return (
    <Page>
      <PageNav backHref={`/rooms/${id}`} backLabel={`Back to ${room.title}`} />
      <PageHeader title={`Edit ${room.title}`} />
      <RoomForm
        action={updateRoomAction.bind(null, id)}
        buildings={buildings}
        features={features}
        initial={room.values}
        submitLabel="Save changes"
        cancelHref={`/rooms/${id}`}
      />

      <div className="mt-10">
        <FormSection id="history-heading" title="History" description="Every save made here, newest first.">
          {history.length === 0 ? (
            <p className="text-sm text-ink-muted">No changes have been saved here yet.</p>
          ) : (
            <ol className="-my-3 divide-y divide-line">
              {history.map((entry) => (
                <li key={entry.id} className="py-3 text-sm text-ink">
                  {entry.change === 'created' ? 'Added' : 'Edited'} by {entry.editorName ?? 'a deleted account'}
                  <span className="text-ink-subtle">
                    {' · '}
                    <time dateTime={entry.changedAt.toISOString()}>{campusTime.format(entry.changedAt)}</time>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </FormSection>
      </div>
    </Page>
  );
}
