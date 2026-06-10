/**
 * Tests for assets/js/i18n.js
 * Translation lookups, language switching, dictionary completeness.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Exposed via eval
let _t, _setLang, _i18n;

beforeAll(() => {
  const src = readFileSync(resolve(__dirname, '../assets/js/i18n.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    Object.assign(globalThis, { _t: t, _setLang: setLang, _i18n: i18n });
  `);
  _t = globalThis._t;
  _setLang = globalThis._setLang;
  _i18n = globalThis._i18n;
});

beforeEach(() => {
  // Reset to Russian after every test
  _setLang('ru');
});

// ══════════════════════════════════════════════════════════════════════════
// t() — translation lookup
// ══════════════════════════════════════════════════════════════════════════
describe('t()', () => {
  it('returns Russian string for known key (default lang)', () => {
    expect(_t('bookmark_add')).toBe('В избранное');
  });

  it('returns English string after setLang("en")', () => {
    _setLang('en');
    expect(_t('bookmark_add')).toBe('Bookmark');
  });

  it('falls back to Russian when key missing in current lang', () => {
    // Manually add a key only to RU to simulate missing EN key
    _i18n.en.__test_only_ru = undefined;
    _i18n.ru.__test_only_ru = 'только по-русски';
    _setLang('en');
    expect(_t('__test_only_ru')).toBe('только по-русски');
    // cleanup
    delete _i18n.ru.__test_only_ru;
    delete _i18n.en.__test_only_ru;
  });

  it('returns the key itself when missing in all langs', () => {
    expect(_t('totally_missing_key_xyz')).toBe('totally_missing_key_xyz');
  });

  it('returns correct nav key', () => {
    expect(_t('nav.macros')).toBe('Макронутриенты');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// setLang() — language switching
// ══════════════════════════════════════════════════════════════════════════
describe('setLang()', () => {
  it('persists language choice to localStorage', () => {
    _setLang('en');
    expect(localStorage.getItem('nm-lang')).toBe('en');
  });

  it('switching back to ru restores Russian translations', () => {
    _setLang('en');
    _setLang('ru');
    expect(_t('bookmark_add')).toBe('В избранное');
  });

  it('updates [data-i18n] elements in DOM', () => {
    const el = document.createElement('span');
    el.dataset.i18n = 'bookmark_add';
    document.body.appendChild(el);
    _setLang('en');
    expect(el.textContent).toBe('Bookmark');
    _setLang('ru');
    expect(el.textContent).toBe('В избранное');
    document.body.removeChild(el);
  });

  it('updates [data-i18n-ph] placeholder attributes', () => {
    const el = document.createElement('input');
    el.dataset.i18nPh = 'search_placeholder';
    document.body.appendChild(el);
    _setLang('en');
    expect(el.placeholder).toBe('Search foods...');
    _setLang('ru');
    expect(el.placeholder).toBe('Поиск продуктов...');
    document.body.removeChild(el);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Dictionary completeness
// ══════════════════════════════════════════════════════════════════════════
describe('dictionary completeness', () => {
  it('every Russian key also exists in English', () => {
    const ruKeys = Object.keys(_i18n.ru);
    const enKeys = new Set(Object.keys(_i18n.en));
    const missing = ruKeys.filter(k => !enKeys.has(k));
    expect(missing).toEqual([]);
  });

  it('every English key also exists in Russian', () => {
    const enKeys = Object.keys(_i18n.en);
    const ruKeys = new Set(Object.keys(_i18n.ru));
    const missing = enKeys.filter(k => !ruKeys.has(k));
    expect(missing).toEqual([]);
  });

  it('RU dictionary has at least 30 keys', () => {
    expect(Object.keys(_i18n.ru).length).toBeGreaterThanOrEqual(30);
  });
});
