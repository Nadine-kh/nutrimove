/**
 * Global test setup — mocks browser APIs not provided by jsdom,
 * and the Supabase CDN global expected by supabase-client.js.
 */

import { vi } from 'vitest';

// ── localStorage (jsdom provides it, just ensure it's clean per test) ──
beforeEach(() => localStorage.clear());

// ── window.location (jsdom has it; stub href setter to prevent navigation) ──
Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    href: 'http://localhost/guide.html',
    pathname: '/guide.html',
    search: '',
    assign: vi.fn(),
    replace: vi.fn(),
  },
});

// ── Supabase CDN global ──
// supabase-client.js calls `supabase.createClient(url, key)` at module scope.
// We expose a factory that returns a mockable client stored on globalThis
// so individual tests can override method implementations.
globalThis.__mockAuthGetUser    = vi.fn();
globalThis.__mockAuthSignIn     = vi.fn();
globalThis.__mockAuthSignUp     = vi.fn();
globalThis.__mockAuthSignOut    = vi.fn();
globalThis.__mockFromChain      = null; // set per-test

const makeMockFrom = () => {
  // Fluent builder: .from(table).select/upsert/update/delete/eq/maybeSingle()
  const chain = {
    _resolve: vi.fn().mockResolvedValue({ data: null, error: null }),
    select:      function() { return this; },
    upsert:      function() { return this._resolve(); },
    update:      function() { return this; },
    delete:      function() { return this; },
    eq:          function() { return this; },
    maybeSingle: function() { return this._resolve(); },
  };
  return vi.fn(() => chain);
};

globalThis.__sbMockClient = {
  auth: {
    getUser:              (...a) => globalThis.__mockAuthGetUser(...a),
    signInWithPassword:   (...a) => globalThis.__mockAuthSignIn(...a),
    signUp:               (...a) => globalThis.__mockAuthSignUp(...a),
    signOut:              (...a) => globalThis.__mockAuthSignOut(...a),
  },
  from: makeMockFrom(),
};

// Reset the `from` fluent mock before each test
beforeEach(() => {
  globalThis.__sbMockClient.from = makeMockFrom();
  vi.clearAllMocks();
  window.location.href = 'http://localhost/guide.html';
});

globalThis.supabase = {
  createClient: vi.fn(() => globalThis.__sbMockClient),
};
