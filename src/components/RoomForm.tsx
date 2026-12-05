'use client';

import { useState } from 'react';
import Link from 'next/link';
import { described, ErrorText, Field, FormActions, input, inputBox } from '@/components/FormFields';
import { FormSection } from '@/components/FormSection';
import { RoomPhotoField } from '@/components/RoomPhotoField';
import { eyebrow, textLink } from '@/components/ui/styles';
import { useFormAction } from '@/components/useFormAction';
import type { FormState } from '@/lib/forms';
import { parseRoomForm, type RoomInput } from '@/lib/rooms/form';
import { FLOORS, floorLabel, roomTypeLabel } from '@/lib/rooms/labels';
import { ROOM_TYPES, type Building, type Feature } from '@/types/types';

interface RoomFormProps {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  buildings: Building[];
  features: Feature[];
  initial?: RoomInput;
  defaultBuildingId?: string;
  addBuildingHref?: string;
  submitLabel: string;
  cancelHref: string;
}

const checkbox = 'h-4 w-4 shrink-0';

export function RoomForm({
  action,
  buildings,
  features,
  initial,
  defaultBuildingId,
  addBuildingHref,
  submitLabel,
  cancelHref,
}: RoomFormProps) {
  const { errors, formAction, pending, submit } = useFormAction(action, parseRoomForm);
  const [selected, setSelected] = useState(() => new Set(Object.keys(initial?.features ?? {})));
  const [uploading, setUploading] = useState<ReadonlySet<string>>(new Set());
  const categories = [...new Set(features.map((feature) => feature.category))];

  function trackUpload(field: string) {
    return (busy: boolean) =>
      setUploading((current) => {
        const next = new Set(current);
        if (busy) next.add(field);
        else next.delete(field);
        return next;
      });
  }

  function toggle(featureId: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(featureId)) next.add(featureId);
      return next;
    });
  }

  function featureBox(feature: Feature) {
    return (
      <input
        id={`feature-${feature.id}`}
        name="features"
        value={feature.id}
        type="checkbox"
        checked={selected.has(feature.id)}
        onChange={() => toggle(feature.id)}
        className={checkbox}
      />
    );
  }

  function tileClass(checked: boolean) {
    return `border px-3 py-2.5 text-sm transition-colors ${
      checked ? 'border-selected-line bg-selected text-selected-ink' : 'border-line text-ink hover:border-line-strong'
    }`;
  }

  function countedFeature(feature: Feature) {
    const checked = selected.has(feature.id);
    const saved = initial?.features[feature.id];
    const quantityId = `quantity-${feature.id}`;
    const detailsId = `details-${feature.id}`;
    const quantityError = errors[`features.${feature.id}.quantity`];
    const detailsError = errors[`features.${feature.id}.details`];
    return (
      <div key={feature.id} className={tileClass(checked)}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <label htmlFor={`feature-${feature.id}`} className="flex w-40 cursor-pointer items-center gap-3">
            {featureBox(feature)}
            {feature.name}
          </label>
          {checked && (
            <>
              <div className="flex items-center gap-2">
                <label htmlFor={quantityId} className="whitespace-nowrap text-ink-muted">
                  How many
                </label>
                <input
                  name={`quantity:${feature.id}`}
                  inputMode="numeric"
                  defaultValue={saved?.quantity ?? 1}
                  className={`${inputBox} w-20 py-1.5`}
                  {...described(quantityId, quantityError)}
                />
              </div>
              <div className="flex min-w-56 flex-1 items-center gap-2">
                <label htmlFor={detailsId} className="text-ink-muted">
                  Details
                </label>
                <input
                  name={`details:${feature.id}`}
                  defaultValue={saved?.details ?? ''}
                  placeholder="Optional"
                  className={`${input} py-1.5`}
                  {...described(detailsId, detailsError)}
                />
              </div>
            </>
          )}
        </div>
        <ErrorText id={quantityId} error={quantityError} />
        <ErrorText id={detailsId} error={detailsError} />
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={submit} noValidate className="space-y-10">
      <FormSection id="room-heading" title="Room" description="Where the room is and what it is used for.">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <Field id="buildingId" label="Building" error={errors.buildingId}>
            <select name="buildingId" defaultValue={initial?.buildingId ?? defaultBuildingId ?? ''} className={input} {...described('buildingId', errors.buildingId)}>
              <option value="" disabled>
                Choose a building
              </option>
              {buildings.map((building) => (
                <option key={building.id} value={building.id}>
                  {building.name} ({building.abbreviation})
                </option>
              ))}
            </select>
            {addBuildingHref && (
              <Link href={addBuildingHref} className={`mt-1 inline-block text-sm ${textLink}`}>
                Building not listed? Add it
              </Link>
            )}
          </Field>
          <Field id="roomNumber" label="Room number" error={errors.roomNumber}>
            <input name="roomNumber" defaultValue={initial?.roomNumber} className={input} {...described('roomNumber', errors.roomNumber)} />
          </Field>
          <Field id="roomType" label="Room type" error={errors.roomType}>
            <select name="roomType" defaultValue={initial?.roomType ?? ''} className={input} {...described('roomType', errors.roomType)}>
              <option value="" disabled>
                Choose a type
              </option>
              {ROOM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {roomTypeLabel(type)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="displayName" label="Display name (optional)" error={errors.displayName}>
            <input name="displayName" defaultValue={initial?.displayName ?? ''} className={input} {...described('displayName', errors.displayName)} />
          </Field>
          <Field id="floor" label="Floor" error={errors.floor}>
            <select name="floor" defaultValue={initial?.floor ?? ''} className={input} {...described('floor', errors.floor)}>
              <option value="" disabled>
                Choose a floor
              </option>
              {FLOORS.map((floor) => (
                <option key={floor} value={floor}>
                  {floorLabel(floor)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="capacity" label="Capacity" error={errors.capacity}>
            <input name="capacity" inputMode="numeric" defaultValue={initial?.capacity} className={input} {...described('capacity', errors.capacity)} />
          </Field>
          <label htmlFor="accessible" className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink sm:col-span-2">
            <input id="accessible" name="accessible" type="checkbox" defaultChecked={initial?.accessible ?? true} className={checkbox} />
            Accessible
          </label>
          <div className="sm:col-span-2">
            <Field id="notes" label="Notes (optional)" error={errors.notes}>
              <textarea name="notes" rows={3} defaultValue={initial?.notes ?? ''} className={input} {...described('notes', errors.notes)} />
            </Field>
          </div>
        </div>
      </FormSection>

      <FormSection id="photos-heading" title="Photos" description="A front and a rear view help people recognize the room.">
        <div className="grid gap-6 sm:grid-cols-2">
          <RoomPhotoField
            name="photoFront"
            label="Front view"
            initialUrl={initial?.photoFront ?? null}
            error={errors.photoFront}
            onUploadingChange={trackUpload('photoFront')}
          />
          <RoomPhotoField
            name="photoBack"
            label="Rear view"
            initialUrl={initial?.photoBack ?? null}
            error={errors.photoBack}
            onUploadingChange={trackUpload('photoBack')}
          />
        </div>
      </FormSection>

      <FormSection id="features-heading" title="Features" description="Check everything the room has. Add how many for the things people count.">
        <div className="space-y-6">
          {categories.map((category) => {
            const inCategory = features.filter((feature) => feature.category === category);
            const counted = inCategory.filter((feature) => feature.counted);
            const yesOrNo = inCategory.filter((feature) => !feature.counted);
            return (
              <fieldset key={category}>
                <legend className={`mb-3 ${eyebrow}`}>{category}</legend>
                {counted.length > 0 && <div className="mb-2 space-y-2">{counted.map(countedFeature)}</div>}
                {yesOrNo.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {yesOrNo.map((feature) => (
                      <label
                        key={feature.id}
                        htmlFor={`feature-${feature.id}`}
                        className={`flex cursor-pointer items-center gap-3 ${tileClass(selected.has(feature.id))}`}
                      >
                        {featureBox(feature)}
                        {feature.name}
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>
      </FormSection>

      <FormActions cancelHref={cancelHref} submitLabel={submitLabel} pending={pending} disabled={uploading.size > 0} />
    </form>
  );
}
