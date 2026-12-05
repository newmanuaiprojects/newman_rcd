import Link from 'next/link';
import type { ReactNode } from 'react';
import { textLink } from '@/components/ui/styles';

export function Page({ wide = false, children }: { wide?: boolean; children: ReactNode }) {
  return <main className={`mx-auto w-full px-4 py-8 ${wide ? 'max-w-7xl' : 'max-w-5xl'}`}>{children}</main>;
}

interface PageNavProps {
  backHref: string;
  backLabel: string;
  children?: ReactNode;
}

export function PageNav({ backHref, backLabel, children }: PageNavProps) {
  return (
    <nav className="mb-6 flex items-center justify-between gap-4">
      <Link href={backHref} className={`inline-flex items-center gap-2 text-sm font-medium ${textLink}`}>
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        {backLabel}
      </Link>
      {children}
    </nav>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
