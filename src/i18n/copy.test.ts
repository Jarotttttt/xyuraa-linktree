import { describe, expect, it } from 'vitest';
import { COPY } from './copy';

/** Kumpulkan path semua kunci (array dihitung panjangnya) supaya struktur ID dan EN bisa dibandingkan. */
function shape(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) return [`${prefix}[${value.length}]`];
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => shape(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

describe('COPY', () => {
  it('ID dan EN punya struktur kunci yang sama', () => {
    expect(shape(COPY.en)).toEqual(shape(COPY.id));
  });

  it('tidak ada string kosong', () => {
    const empties: string[] = [];
    const walk = (v: unknown, path: string) => {
      if (typeof v === 'string') { if (!v.trim()) empties.push(path); }
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
    };
    walk(COPY, 'COPY');
    expect(empties).toEqual([]);
  });
});
