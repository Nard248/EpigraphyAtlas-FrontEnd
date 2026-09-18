import { describe, expect, it } from 'vitest';
import { buildSourceStyles, colorOf, donutArcs, NEUTRAL_MARKER, SOURCE_PALETTE } from '../sourceColors';
import type { ApiSource } from '../../api';

const src = (id: number, xml_id: string, color: string, n = 1): ApiSource => ({
  id, xml_id, name: xml_id, color, description: '', url: '', notes: '', inscription_count: n,
});

describe('buildSourceStyles', () => {
  it('uses the colour the backend assigned', () => {
    const styles = buildSourceStyles([src(1, 'A', '#2a78d6'), src(2, 'B', '#d95926')]);
    expect(styles.map((s) => s.color)).toEqual(['#2a78d6', '#d95926']);
  });

  it('gives an uncoloured source the next unused palette slot, never a taken one', () => {
    const styles = buildSourceStyles([src(1, 'A', '#2a78d6'), src(2, 'B', ''), src(3, 'C', 'not-a-colour')]);
    expect(styles[1].color).toBe(SOURCE_PALETTE[1]);
    expect(styles[2].color).toBe(SOURCE_PALETTE[2]);
  });

  it('is stable regardless of API ordering (colour follows the entity)', () => {
    const a = buildSourceStyles([src(1, 'A', ''), src(2, 'B', '')]);
    const b = buildSourceStyles([src(2, 'B', ''), src(1, 'A', '')]);
    expect(colorOf(a, 'B')).toBe(colorOf(b, 'B'));
  });

  it('falls back to a neutral for an unknown source', () => {
    expect(colorOf([], 'X')).toBe(NEUTRAL_MARKER);
    expect(buildSourceStyles(null)).toEqual([]);
  });
});

describe('donutArcs', () => {
  const order = ['#2a78d6', '#d95926'];

  it('draws a full ring for a single-source cluster', () => {
    expect(donutArcs(new Map([['#d95926', 12]]), order, 100)).toEqual([{ color: '#d95926', dash: 100, offset: 0 }]);
  });

  it('splits proportionally, in fixed order, with gaps', () => {
    const arcs = donutArcs(new Map([['#d95926', 30], ['#2a78d6', 10]]), order, 104, 2);
    expect(arcs.map((a) => a.color)).toEqual(order);           // order, not size, decides placement
    expect(arcs[0].dash).toBeCloseTo(25);                      // 10/40 of (104 - 2 gaps*2)
    expect(arcs[1].dash).toBeCloseTo(75);
    expect(arcs[1].offset).toBeCloseTo(27);
  });

  it('keeps a tiny minority visible', () => {
    const arcs = donutArcs(new Map([['#2a78d6', 1], ['#d95926', 500]]), order, 100);
    expect(arcs[0].dash).toBeGreaterThanOrEqual(3);
  });

  it('returns nothing for an empty cluster', () => {
    expect(donutArcs(new Map(), order, 100)).toEqual([]);
  });
});
