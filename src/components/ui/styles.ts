const buttonBase =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const buttonVariants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-surface-muted',
  quiet: 'text-link hover:text-link-hover hover:underline',
  danger: 'text-danger hover:bg-danger-soft',
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export function button(variant: ButtonVariant = 'primary', extra = ''): string {
  return `${buttonBase} ${buttonVariants[variant]} ${extra}`.trim();
}

const chipTones = {
  neutral: 'bg-surface-muted text-ink-muted',
  selected: 'bg-selected text-selected-ink',
  warning: 'bg-warning-soft text-warning-ink',
} as const;

export function chip(tone: keyof typeof chipTones = 'neutral'): string {
  return `inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium ${chipTones[tone]}`;
}

export const card = 'border border-line bg-surface';
export const eyebrow = 'text-xs font-semibold uppercase tracking-wider text-ink-subtle';
export const textLink = 'text-link underline-offset-2 hover:text-link-hover hover:underline';
