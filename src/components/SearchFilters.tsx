'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { SearchFilters as FilterType, Building, Feature } from '@/types/types';
import { input } from '@/components/FormFields';
import { button, card, eyebrow, textLink } from '@/components/ui/styles';
import { roomTypeLabel } from '@/lib/rooms/labels';
import { ROOM_TYPES } from '@/types/types';

interface SearchFiltersProps {
  buildings: Building[];
  features: Feature[];
  currentFilters: FilterType;
}

export function SearchFilters({ buildings, features, currentFilters }: SearchFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [searchQuery, setSearchQuery] = useState(currentFilters.searchQuery || '');
  const [selectedBuilding, setSelectedBuilding] = useState(currentFilters.buildingId || '');
  const [selectedType, setSelectedType] = useState(currentFilters.roomType || '');
  const [minCapacity, setMinCapacity] = useState(currentFilters.minCapacity?.toString() || '');
  const [maxCapacity, setMaxCapacity] = useState(currentFilters.maxCapacity?.toString() || '');
  const [floor, setFloor] = useState(currentFilters.floor?.toString() || '');
  const [accessibleOnly, setAccessibleOnly] = useState(currentFilters.accessible || false);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(currentFilters.featureIds || []);
  const [isFeaturesExpanded, setIsFeaturesExpanded] = useState(false);

  const updateFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedBuilding) params.set('building', selectedBuilding);
    if (selectedType) params.set('type', selectedType);
    if (minCapacity) params.set('minCapacity', minCapacity);
    if (maxCapacity) params.set('maxCapacity', maxCapacity);
    if (floor) params.set('floor', floor);
    if (accessibleOnly) params.set('accessible', 'true');
    selectedFeatures.forEach((featureId) => params.append('features', featureId));

    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBuilding('');
    setSelectedType('');
    setMinCapacity('');
    setMaxCapacity('');
    setFloor('');
    setAccessibleOnly(false);
    setSelectedFeatures([]);
    startTransition(() => {
      router.push('/');
    });
  };

  const toggleFeature = (featureId: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    );
  };

  const featuresByCategory = features.reduce(
    (acc, feature) => {
      if (!acc[feature.category]) {
        acc[feature.category] = [];
      }
      acc[feature.category].push(feature);
      return acc;
    },
    {} as Record<string, Feature[]>
  );

  const hasActiveFilters =
    searchQuery ||
    selectedBuilding ||
    selectedType ||
    minCapacity ||
    maxCapacity ||
    floor ||
    accessibleOnly ||
    selectedFeatures.length > 0;

  const label = 'mb-2 block text-sm font-medium text-ink';

  return (
    <div className={`${card} sticky top-4 border-t-4 border-t-primary p-6`}>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-ink">Filters</h2>
        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} disabled={isPending} className={`text-sm font-medium ${textLink}`}>
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="search" className={label}>
            Search
          </label>
          <input
            id="search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateFilters()}
            placeholder="e.g. Eck 260"
            className={input}
          />
        </div>

        <div>
          <label htmlFor="building" className={label}>
            Building
          </label>
          <select id="building" value={selectedBuilding} onChange={(e) => setSelectedBuilding(e.target.value)} className={input}>
            <option value="">All buildings</option>
            {buildings.map((building) => (
              <option key={building.id} value={building.id}>
                {building.abbreviation} - {building.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="type" className={label}>
            Room type
          </label>
          <select id="type" value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className={input}>
            <option value="">All types</option>
            {ROOM_TYPES.map((type) => (
              <option key={type} value={type}>
                {roomTypeLabel(type)}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className={label}>Capacity</legend>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              aria-label="Minimum capacity"
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              placeholder="Min"
              min="0"
              className={input}
            />
            <input
              type="number"
              aria-label="Maximum capacity"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(e.target.value)}
              placeholder="Max"
              min="0"
              className={input}
            />
          </div>
        </fieldset>

        <div>
          <label htmlFor="floor" className={label}>
            Floor
          </label>
          <input
            id="floor"
            type="number"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            placeholder="Any floor"
            className={input}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={accessibleOnly} onChange={(e) => setAccessibleOnly(e.target.checked)} className="h-4 w-4" />
          <span className="text-sm font-medium text-ink">Accessible only</span>
        </label>

        <div>
          <button
            type="button"
            onClick={() => setIsFeaturesExpanded(!isFeaturesExpanded)}
            aria-expanded={isFeaturesExpanded}
            aria-controls="feature-filters"
            className="mb-3 flex w-full items-center justify-between text-sm font-medium text-ink hover:text-link"
          >
            <span>Features</span>
            <svg
              className={`h-4 w-4 transition-transform ${isFeaturesExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isFeaturesExpanded && (
            <div id="feature-filters" className="space-y-4">
              {Object.entries(featuresByCategory).map(([category, categoryFeatures]) => (
                <div key={category}>
                  <h3 className={`mb-2 ${eyebrow}`}>{category}</h3>
                  <div className="space-y-2">
                    {categoryFeatures.map((feature) => (
                      <label key={feature.id} className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedFeatures.includes(feature.id)}
                          onChange={() => toggleFeature(feature.id)}
                          className="h-4 w-4"
                        />
                        <span className="text-sm text-ink">{feature.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="button" onClick={updateFilters} disabled={isPending} className={button('primary', 'w-full')}>
          {isPending ? 'Applying…' : 'Apply filters'}
        </button>
      </div>
    </div>
  );
}
