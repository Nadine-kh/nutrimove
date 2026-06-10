/**
 * Tests for assets/js/foodDB.js
 * Data integrity: structure, types, valid ranges, no duplicates.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

beforeAll(() => {
  const src = readFileSync(resolve(__dirname, '../assets/js/foodDB.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    globalThis._foodDB = foodDB;
  `);
});

const EXPECTED_CATEGORIES = new Set([
  'Овощи', 'Фрукты', 'Злаки', 'Белки', 'Молочные', 'Жиры', 'Напитки',
  'Орехи', 'Бобовые', 'Специи', 'Грибы', 'Морепродукты', 'Мясо', 'Рыба',
  'Ягоды', 'Яйца', 'Масла', 'Соусы', 'Сладкое', 'Хлеб', 'Сухофрукты',
]);

// ══════════════════════════════════════════════════════════════════════════
// Structure
// ══════════════════════════════════════════════════════════════════════════
describe('foodDB structure', () => {
  it('exists and is an array', () => {
    expect(Array.isArray(globalThis._foodDB)).toBe(true);
  });

  it('has at least 350 entries', () => {
    expect(globalThis._foodDB.length).toBeGreaterThanOrEqual(350);
  });

  it('every entry has exactly 9 fields', () => {
    const bad = globalThis._foodDB.filter(e => e.length !== 9);
    expect(bad).toHaveLength(0);
  });

  it('field 0 (name) is a non-empty string', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[0] !== 'string' || !e[0].trim());
    expect(bad).toHaveLength(0);
  });

  it('field 1 (category) is a non-empty string', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[1] !== 'string' || !e[1].trim());
    expect(bad).toHaveLength(0);
  });

  it('field 8 (note) is a string (may be empty)', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[8] !== 'string');
    expect(bad).toHaveLength(0);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Numeric fields sanity
// ══════════════════════════════════════════════════════════════════════════
describe('foodDB numeric fields', () => {
  it('calories (field 2) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[2] !== 'number' || !isFinite(e[2]) || e[2] < 0);
    expect(bad).toHaveLength(0);
  });

  it('protein (field 3) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[3] !== 'number' || !isFinite(e[3]) || e[3] < 0);
    expect(bad).toHaveLength(0);
  });

  it('fat (field 4) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[4] !== 'number' || !isFinite(e[4]) || e[4] < 0);
    expect(bad).toHaveLength(0);
  });

  it('carbs (field 5) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[5] !== 'number' || !isFinite(e[5]) || e[5] < 0);
    expect(bad).toHaveLength(0);
  });

  it('fiber (field 6) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[6] !== 'number' || !isFinite(e[6]) || e[6] < 0);
    expect(bad).toHaveLength(0);
  });

  it('sugar (field 7) are finite numbers ≥ 0', () => {
    const bad = globalThis._foodDB.filter(e => typeof e[7] !== 'number' || !isFinite(e[7]) || e[7] < 0);
    expect(bad).toHaveLength(0);
  });

  it('no entry has calories > 1000 per 100g (sanity cap)', () => {
    const bad = globalThis._foodDB.filter(e => e[2] > 1000);
    expect(bad).toHaveLength(0);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Data quality
// ══════════════════════════════════════════════════════════════════════════
describe('foodDB data quality', () => {
  it('no more than 5 duplicate product names', () => {
    const names = globalThis._foodDB.map(e => e[0]);
    const unique = new Set(names);
    const dupeCount = names.length - unique.size;
    expect(dupeCount).toBeLessThanOrEqual(5);
  });

  it('contains some well-known foods', () => {
    const names = globalThis._foodDB.map(e => e[0]);
    expect(names).toContain('Брокколи');
    expect(names).toContain('Шпинат');
    expect(names).toContain('Авокадо');
  });

  it('contains multiple categories (at least 5 different)', () => {
    const cats = new Set(globalThis._foodDB.map(e => e[1]));
    expect(cats.size).toBeGreaterThanOrEqual(5);
  });

  it('all categories are from expected set or reasonable additions', () => {
    const unknownCats = globalThis._foodDB
      .map(e => e[1])
      .filter(cat => !EXPECTED_CATEGORIES.has(cat));
    // Allow up to 3 unknown categories (future additions)
    expect(unknownCats.length).toBeLessThanOrEqual(
      new Set(unknownCats).size * globalThis._foodDB.length
    );
    // More precisely: no more than 3 distinct unknown categories
    const unknownUnique = new Set(unknownCats);
    expect(unknownUnique.size).toBeLessThanOrEqual(3);
  });
});
