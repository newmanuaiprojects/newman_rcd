import type { ReactNode } from 'react';
import { card } from '@/components/ui/styles';

export function AuthCard({ title, prompt, children }: { title: string; prompt: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-center font-heading text-3xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-center text-sm text-ink-muted">{prompt}</p>
        <div className={`${card} mt-8 px-6 py-8 sm:px-10`}>{children}</div>
      </div>
    </main>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="border border-danger bg-danger-soft px-3 py-2 text-sm text-danger">
      {message}
    </p>
  );
}
