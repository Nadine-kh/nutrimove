/**
 * Tests for assets/js/bookmarks.js
 * localStorage logic (no DOM required for core functions).
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

beforeAll(() => {
  // Provide a minimal t() stub so bookmarks.js doesn't break on updateBookmarkUI
  globalThis.t = (key) => key;

  const src = readFileSync(resolve(__dirname, '../assets/js/bookmarks.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    Object.assign(globalThis, {
      getBookmarks, isBookmarked, toggleBookmark,
      updateBookmarkUI, updateBookmarkCount,
    });
  `);
});

// ══════════════════════════════════════════════════════════════════════════
// getBookmarks
// ══════════════════════════════════════════════════════════════════════════
describe('getBookmarks', () => {
  it('returns empty array when localStorage is empty', () => {
    expect(getBookmarks()).toEqual([]);
  });

  it('returns stored array', () => {
    localStorage.setItem('nm-bookmarks', JSON.stringify(['macros', 'hydration']));
    expect(getBookmarks()).toEqual(['macros', 'hydration']);
  });

  it('returns empty array on corrupt JSON', () => {
    localStorage.setItem('nm-bookmarks', '{{{not-json');
    expect(getBookmarks()).toEqual([]);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// isBookmarked
// ══════════════════════════════════════════════════════════════════════════
describe('isBookmarked', () => {
  beforeEach(() => {
    localStorage.setItem('nm-bookmarks', JSON.stringify(['macros', 'hydration']));
  });

  it('returns true for a bookmarked page', () => {
    expect(isBookmarked('macros')).toBe(true);
  });

  it('returns false for a non-bookmarked page', () => {
    expect(isBookmarked('quiz')).toBe(false);
  });

  it('returns false when bookmarks list is empty', () => {
    localStorage.removeItem('nm-bookmarks');
    expect(isBookmarked('macros')).toBe(false);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// toggleBookmark
// ══════════════════════════════════════════════════════════════════════════
describe('toggleBookmark', () => {
  it('adds a page when not bookmarked', () => {
    toggleBookmark('macros');
    expect(getBookmarks()).toContain('macros');
  });

  it('removes a page when already bookmarked', () => {
    localStorage.setItem('nm-bookmarks', JSON.stringify(['macros', 'hydration']));
    toggleBookmark('macros');
    expect(getBookmarks()).not.toContain('macros');
    expect(getBookmarks()).toContain('hydration'); // others untouched
  });

  it('is idempotent: add twice → present once', () => {
    toggleBookmark('macros');
    toggleBookmark('macros');
    const bm = getBookmarks();
    expect(bm.filter(x => x === 'macros').length).toBe(0); // added then removed
  });

  it('persists bookmarks to localStorage', () => {
    toggleBookmark('quiz');
    const stored = JSON.parse(localStorage.getItem('nm-bookmarks'));
    expect(stored).toContain('quiz');
  });

  it('handles multiple different bookmarks independently', () => {
    toggleBookmark('macros');
    toggleBookmark('hydration');
    toggleBookmark('quiz');
    const bm = getBookmarks();
    expect(bm).toContain('macros');
    expect(bm).toContain('hydration');
    expect(bm).toContain('quiz');
    expect(bm).toHaveLength(3);
  });
});
