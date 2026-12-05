import type { ReactNode } from 'react';
import { card } from '@/components/ui/styles';

interface FormSectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function FormSection({ id, title, description, children }: FormSectionProps) {
  return (
    <section aria-labelledby={id} className="grid gap-4 md:grid-cols-[14rem_1fr] md:gap-8">
      <div>
        <h2 id={id} className="font-heading text-lg font-bold text-ink">
          {title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      <div className={`${card} p-6`}>{children}</div>
    </section>
  );
}
