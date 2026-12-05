import Link from 'next/link';
import type { ReactNode } from 'react';
import { button } from '@/components/ui/styles';

export const inputBox = 'border border-line-strong bg-surface px-3 py-2 text-ink aria-[invalid=true]:border-danger';
export const input = `${inputBox} w-full`;

export function described(id: string, error?: string) {
  return { id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined };
}

export function ErrorText({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-1 text-sm text-danger">
      {error}
    </p>
  );
}

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      <ErrorText id={id} error={error} />
    </div>
  );
}

interface FormActionsProps {
  cancelHref: string;
  submitLabel: string;
  pending: boolean;
  disabled?: boolean;
}

export function FormActions({ cancelHref, submitLabel, pending, disabled = false }: FormActionsProps) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-line pt-6">
      <Link href={cancelHref} className={button('quiet')}>
        Cancel
      </Link>
      <button type="submit" disabled={pending || disabled} className={button('primary')}>
        {pending ? 'Saving…' : submitLabel}
      </button>
    </div>
  );
}
