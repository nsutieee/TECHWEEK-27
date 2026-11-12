import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAY_IDS } from '../../content/days';

// Verifies the colour claims in docs/DESIGN_SYSTEM.md §3.3 against the real token file.
const css = readFileSync('app/tokens.css', 'utf8');
const tokens = new Map<string, string>();
for (const match of css.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)) {
  const [, name, value] = match;
  if (name !== undefined && value !== undefined) tokens.set(name, value.trim());
}

function resolve(name: string, depth = 0): string {
  const value = tokens.get(name);
  assert.ok(value !== undefined, `token --color-${name} is defined`);
  assert.ok(depth < 5, `token --color-${name} does not loop`);
  const reference = value.match(/^var\(--color-([a-z0-9-]+)\)$/)?.[1];
  return reference === undefined ? value : resolve(reference, depth + 1);
}

function luminance(hex: string): number {
  const channels = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  assert.ok(channels, `${hex} is an opaque #rrggbb colour`);
  const [r, g, b] = channels.slice(1, 4).map(part => {
    const value = Number.parseInt(part, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(resolve(foreground)), luminance(resolve(background))].sort((a, b) => b - a);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

test('text tokens meet WCAG AA (4.5:1) on page and surface backgrounds', () => {
  for (const foreground of ['text', 'text-muted', 'text-subtle', 'action', 'state-danger', 'state-success', 'state-pending']) {
    for (const background of ['bg', 'surface']) {
      assert.ok(contrast(foreground, background) >= 4.5, `${foreground} on ${background}: ${contrast(foreground, background).toFixed(2)}`);
    }
  }
  assert.ok(contrast('action-text', 'action') >= 4.5, 'button label on gold');
});

test('control boundaries and accents meet 3:1 (WCAG 1.4.11)', () => {
  for (const background of ['bg', 'surface']) {
    assert.ok(contrast('line-control', background) >= 3, `line-control on ${background}: ${contrast('line-control', background).toFixed(2)}`);
    assert.ok(contrast('accent', background) >= 3, `accent on ${background}`);
    assert.ok(contrast('focus', background) >= 3, `focus ring on ${background}`);
  }
});

test('every planet has an accent token', () => {
  for (const day of DAY_IDS) assert.ok(tokens.has(`planet-${day}`), `--color-planet-${day}`);
});

test('the social image can still read its literal colour tokens', () => {
  for (const role of ['space', 'paper', 'gold', 'purple', 'muted']) {
    assert.match(tokens.get(role) ?? '', /^#[0-9a-f]{6}$/i, `--color-${role} is a literal hex value`);
  }
});

test('Tailwind default palette is reset so only project colours exist', () => {
  assert.match(css, /--color-\*:\s*initial;/);
});
