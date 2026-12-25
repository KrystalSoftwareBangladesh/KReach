// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('app/assets/css/main.css', 'utf8');

function tokens(selector: string): Record<string, number[]> {
  const block = css.split(`${selector} {`)[1]!.split('}')[0]!;
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): (\d+) (\d+)% (\d+)%;/g)].map((match) => [
      match[1]!,
      [Number(match[2]), Number(match[3]) / 100, Number(match[4]) / 100],
    ]),
  );
}

function luminance([h, s, l]: number[]): number {
  const channel = (n: number) => {
    const k = (n + h! / 30) % 12;
    const value = l! - s! * Math.min(l!, 1 - l!) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

function contrast(a: number[], b: number[]): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

const text: [string, string][] = [
  ['foreground', 'background'],
  ['foreground', 'card'],
  ['muted-foreground', 'muted'],
  ['muted-foreground', 'card'],
  ['primary', 'primary-soft'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['secondary-foreground', 'secondary'],
  ...['destructive', 'success', 'warning', 'info'].flatMap(
    (name): [string, string][] => [[`${name}-foreground`, name], [name, 'card']],
  ),
];

describe.each([':root', '.dark'])('colour contrast in %s', (selector) => {
  const theme = tokens(selector);

  it.each(text)('%s on %s is readable', (fore, back) => {
    expect(contrast(theme[fore]!, theme[back]!)).toBeGreaterThanOrEqual(4.5);
  });

  it('control borders are visible', () => {
    expect(contrast(theme.input!, theme.card!)).toBeGreaterThanOrEqual(3);
  });
});
