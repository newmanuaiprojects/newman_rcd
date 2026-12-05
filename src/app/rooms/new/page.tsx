import type { Metadata } from 'next';
import { getBuildings, getFeatures } from '@/lib/rooms/queries';
import { createRoomAction } from '@/actions/room-form';
import { RoomForm } from '@/components/RoomForm';
import { Page, PageHeader, PageNav } from '@/components/ui/Page';
import { requirePermission } from '@/lib/access';

export const metadata: Metadata = {
  title: 'Add a room',
};

interface PageProps {
  searchParams: Promise<{ building?: string | string[] }>;
}

export default async function NewRoomPage({ searchParams }: PageProps) {
  await requirePermission('rooms:create');
  const [{ building }, buildings, features] = await Promise.all([searchParams, getBuildings(), getFeatures()]);
  const defaultBuildingId = buildings.find((row) => row.id === building)?.id;

  return (
    <Page>
      <PageNav backHref="/" backLabel="Back to directory" />
      <PageHeader title="Add a room" />
      <RoomForm
        action={createRoomAction}
        buildings={buildings}
        features={features}
        defaultBuildingId={defaultBuildingId}
        addBuildingHref="/buildings/new"
        submitLabel="Add room"
        cancelHref="/"
      />
    </Page>
  );
}
