import Link from 'next/link';
import { AuthButtons } from '@/components/AuthButtons';
import { RoomList } from '@/components/RoomList';
import { SearchFilters } from '@/components/SearchFilters';
import { Page, PageHeader } from '@/components/ui/Page';
import { button } from '@/components/ui/styles';
import { can, getCurrentUser } from '@/lib/access';
import { getBuildings, getFeatures, searchRooms } from '@/lib/rooms/queries';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;

  const filters = {
    buildingId: typeof params.building === 'string' ? params.building : undefined,
    roomType: typeof params.type === 'string' ? params.type : undefined,
    minCapacity: params.minCapacity ? parseInt(params.minCapacity as string) : undefined,
    maxCapacity: params.maxCapacity ? parseInt(params.maxCapacity as string) : undefined,
    floor: params.floor ? parseInt(params.floor as string) : undefined,
    accessible: params.accessible === 'true' ? true : undefined,
    featureIds: Array.isArray(params.features)
      ? params.features
      : params.features
        ? [params.features]
        : undefined,
    searchQuery: typeof params.q === 'string' ? params.q : undefined,
  };

  const [rooms, buildings, features, currentUser] = await Promise.all([
    searchRooms(filters),
    getBuildings(),
    getFeatures(),
    getCurrentUser(),
  ]);

  return (
    <Page wide>
      <PageHeader
        title="Room Directory"
        description="Search and filter rooms across campus"
        actions={
          <>
            {can(currentUser, 'rooms:create') && (
              <Link href="/rooms/new" className={button('primary')}>
                Add room
              </Link>
            )}
            {can(currentUser, 'access:manage') && (
              <Link href="/admin/access" className={button('quiet')}>
                Admin
              </Link>
            )}
            <AuthButtons />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <aside aria-label="Filters" className="lg:col-span-1">
          <SearchFilters buildings={buildings} features={features} currentFilters={filters} />
        </aside>
        <section aria-label="Rooms" className="lg:col-span-3">
          <RoomList rooms={rooms} />
        </section>
      </div>
    </Page>
  );
}
