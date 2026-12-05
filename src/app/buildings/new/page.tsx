import type { Metadata } from 'next';
import { createBuildingAction } from '@/actions/building-form';
import { BuildingForm } from '@/components/BuildingForm';
import { Page, PageHeader, PageNav } from '@/components/ui/Page';
import { requirePermission } from '@/lib/access';

export const metadata: Metadata = {
  title: 'Add a building',
};

export default async function NewBuildingPage() {
  await requirePermission('rooms:create');

  return (
    <Page>
      <PageNav backHref="/rooms/new" backLabel="Back to Add a room" />
      <PageHeader title="Add a building" />
      <BuildingForm action={createBuildingAction} cancelHref="/rooms/new" />
    </Page>
  );
}
