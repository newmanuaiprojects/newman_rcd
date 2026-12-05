import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import {
  addPermissionToRole,
  addRole,
  assignRole,
  deleteRole,
  grantUserPermission,
  removePermissionFromRole,
  removeRole,
  revokeUserPermission,
} from '@/actions/access';
import { AccessForm } from '@/components/AccessForm';
import { inputBox } from '@/components/FormFields';
import { Page, PageHeader, PageNav } from '@/components/ui/Page';
import { button, card } from '@/components/ui/styles';
import { requirePermission } from '@/lib/access';
import { getAccessOverview } from '@/lib/access/data';
import { PERMISSIONS } from '@/lib/access/permissions';

export const metadata: Metadata = {
  title: 'Access',
};

const chip = 'inline-flex items-center gap-1 bg-selected py-1 pl-3 pr-1 text-sm text-selected-ink';
const removeButton = 'h-6 w-6 leading-none transition-colors hover:bg-surface';
const addButton =
  'border border-dashed border-line-strong px-3 py-1 text-sm text-ink-muted transition-colors hover:border-selected-line hover:text-link';
const panel = `${card} p-5`;
const sectionHeading = 'heading-accent mb-6 font-heading text-2xl font-bold text-ink';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="pt-1 text-sm font-medium text-ink-muted">{label}</dt>
      <dd className="flex flex-wrap items-start gap-2 text-sm text-ink">{children}</dd>
    </div>
  );
}

export default async function AccessPage() {
  await requirePermission('access:manage');
  const { people, roles } = await getAccessOverview();

  return (
    <Page>
      <PageNav backHref="/" backLabel="Back to directory" />
      <PageHeader title="Access" description="Choose who can add and edit rooms, and who can change access." />

      <section aria-labelledby="people-heading" className="mb-12">
        <h2 id="people-heading" className={sectionHeading}>
          People
        </h2>
        <ul className="space-y-4">
          {people.map((person) => (
            <li key={person.id} className={panel}>
              <p className="font-semibold text-ink">{person.name}</p>
              <p className="mb-4 break-all text-sm text-ink-muted">{person.email}</p>
              <dl className="space-y-3">
                <Row label="Can">
                  <span className="pt-1">{person.permissions.length > 0 ? person.permissions.join(', ') : 'No permissions'}</span>
                </Row>
                <Row label="Roles">
                  {person.roles.map((held) => (
                    <AccessForm key={held.id} action={removeRole} className={chip}>
                      <input type="hidden" name="userId" value={person.id} />
                      <input type="hidden" name="roleId" value={held.id} />
                      {held.name}
                      <button type="submit" aria-label={`Remove the ${held.name} role from ${person.name}`} className={removeButton}>
                        ×
                      </button>
                    </AccessForm>
                  ))}
                  {roles
                    .filter((row) => !person.roles.some((held) => held.id === row.id))
                    .map((row) => (
                      <AccessForm key={row.id} action={assignRole}>
                        <input type="hidden" name="userId" value={person.id} />
                        <input type="hidden" name="roleId" value={row.id} />
                        <button type="submit" aria-label={`Give ${person.name} the ${row.name} role`} className={addButton}>
                          + {row.name}
                        </button>
                      </AccessForm>
                    ))}
                </Row>
                <Row label="Given directly">
                  {PERMISSIONS.map((permission) =>
                    person.directPermissions.includes(permission) ? (
                      <AccessForm key={permission} action={revokeUserPermission} className={chip}>
                        <input type="hidden" name="userId" value={person.id} />
                        <input type="hidden" name="permission" value={permission} />
                        {permission}
                        <button type="submit" aria-label={`Take ${permission} away from ${person.name}`} className={removeButton}>
                          ×
                        </button>
                      </AccessForm>
                    ) : (
                      <AccessForm key={permission} action={grantUserPermission}>
                        <input type="hidden" name="userId" value={person.id} />
                        <input type="hidden" name="permission" value={permission} />
                        <button type="submit" aria-label={`Give ${person.name} ${permission}`} className={addButton}>
                          + {permission}
                        </button>
                      </AccessForm>
                    ),
                  )}
                </Row>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="roles-heading">
        <h2 id="roles-heading" className={sectionHeading}>
          Roles
        </h2>
        <ul className="space-y-4 mb-6">
          {roles.map((row) => (
            <li key={row.id} className={panel}>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-semibold text-ink">{row.name}</p>
                  {row.description && <p className="text-sm text-ink-muted">{row.description}</p>}
                  <p className="text-sm text-ink-subtle">
                    {row.holderCount === 1 ? 'Held by 1 person' : `Held by ${row.holderCount} people`}
                  </p>
                </div>
                {row.holderCount === 0 && (
                  <AccessForm action={deleteRole}>
                    <input type="hidden" name="roleId" value={row.id} />
                    <button
                      type="submit"
                      aria-label={`Delete the ${row.name} role`}
                      className={button('danger')}
                    >
                      Delete role
                    </button>
                  </AccessForm>
                )}
              </div>
              <dl>
                <Row label="Permissions">
                  {PERMISSIONS.map((permission) =>
                    row.permissions.includes(permission) ? (
                      <AccessForm key={permission} action={removePermissionFromRole} className={chip}>
                        <input type="hidden" name="roleId" value={row.id} />
                        <input type="hidden" name="permission" value={permission} />
                        {permission}
                        <button type="submit" aria-label={`Take ${permission} out of the ${row.name} role`} className={removeButton}>
                          ×
                        </button>
                      </AccessForm>
                    ) : (
                      <AccessForm key={permission} action={addPermissionToRole}>
                        <input type="hidden" name="roleId" value={row.id} />
                        <input type="hidden" name="permission" value={permission} />
                        <button type="submit" aria-label={`Add ${permission} to the ${row.name} role`} className={addButton}>
                          + {permission}
                        </button>
                      </AccessForm>
                    ),
                  )}
                </Row>
              </dl>
            </li>
          ))}
        </ul>

        <div className={`${panel} flex flex-col`}>
          <h3 className="mb-3 font-semibold text-ink">New role</h3>
          <AccessForm action={addRole} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="new-role-name" className="text-sm font-medium text-ink">
                Name
              </label>
              <input
                id="new-role-name"
                name="name"
                required
                className={inputBox}
              />
            </div>
            <div className="flex flex-col gap-1 sm:flex-1">
              <label htmlFor="new-role-description" className="text-sm font-medium text-ink">
                Description
              </label>
              <input
                id="new-role-description"
                name="description"
                className={inputBox}
              />
            </div>
            <button type="submit" className={button('primary')}>
              Create role
            </button>
          </AccessForm>
        </div>
      </section>
    </Page>
  );
}
