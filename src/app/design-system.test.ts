import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/app/globals.css', 'utf8');

function tokens(block: string): Record<string, string> {
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

const light = tokens(css.slice(css.indexOf(':root {'), css.indexOf('@media (prefers-color-scheme: dark)')));
const dark = tokens(css.slice(css.indexOf('@media (prefers-color-scheme: dark)'), css.indexOf('@theme inline')));

function luminance(hex: string): number {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((pair) => parseInt(pair, 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const TEXT_ON_BACKGROUNDS: Array<[string, string]> = ['ink', 'ink-muted', 'ink-subtle', 'link', 'link-hover', 'danger'].flatMap(
  (text) => ['canvas', 'surface', 'surface-muted'].map((background): [string, string] => [text, background]),
);

const TEXT_PAIRS: Array<[string, string]> = [
  ...TEXT_ON_BACKGROUNDS,
  ['on-primary', 'primary'],
  ['on-primary', 'primary-hover'],
  ['selected-ink', 'selected'],
  ['danger', 'danger-soft'],
  ['success-ink', 'success-soft'],
  ['warning-ink', 'warning-soft'],
];

const UI_PAIRS: Array<[string, string]> = [
  ['line-strong', 'surface'],
  ['line-strong', 'canvas'],
  ['focus', 'surface'],
  ['focus', 'canvas'],
  ['primary', 'surface'],
  ['selected-line', 'surface'],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme', (_, theme) => {
  it.each(TEXT_PAIRS)('%s on %s meets 4.5:1', (text, background) => {
    expect(contrast(theme[text], theme[background])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(UI_PAIRS)('%s against %s meets 3:1', (part, background) => {
    expect(contrast(theme[part], theme[background])).toBeGreaterThanOrEqual(3);
  });
});

describe('tokens', () => {
  it('defines the same tokens in light and dark', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it('exposes every token to Tailwind', () => {
    const exposed = tokens(css.slice(css.indexOf('@theme inline')));
    for (const name of Object.keys(light)) {
      expect(exposed[`color-${name}`]).toBe(`var(--${name})`);
    }
  });

  it('gives the browser bar the canvas color in both themes', () => {
    const layout = readFileSync('src/app/layout.tsx', 'utf8');
    expect(layout).toContain(`color: '${light.canvas}'`);
    expect(layout).toContain(`color: '${dark.canvas}'`);
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts') ? [path] : [];
  });
}

const PALETTE =
  /(?<![\w-])(?:[\w-]+:)*(?:bg|text|border|ring|outline|divide|placeholder|accent|fill|stroke|from|via|to|shadow|decoration|caret)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/;

describe.each(sourceFiles('src').filter((file) => file !== join('src', 'app', 'layout.tsx')))('%s', (file) => {
  const source = readFileSync(file, 'utf8');

  it('takes its colors from the tokens', () => {
    expect(source).not.toMatch(PALETTE);
    expect(source).not.toMatch(/(?<![\w&])#[0-9a-fA-F]{3,8}\b/);
  });

  it('lets the tokens handle dark mode', () => {
    expect(source).not.toMatch(/\bdark:/);
  });
});
