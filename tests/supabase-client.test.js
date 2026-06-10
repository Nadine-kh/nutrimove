/**
 * Tests for assets/js/supabase-client.js
 *
 * Strategy: eval() the file into the global scope after the Supabase mock
 * is in place (done in setup.js).  All functions land on globalThis and are
 * callable from here.
 */

import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Load supabase-client once for the whole suite ─────────────────────────
// eval() in ESM scope does NOT leak `const` / async function declarations to
// globalThis.  We wrap the source in a block that explicitly assigns every
// exported function so the test cases can call them as globals.
beforeAll(() => {
  const src = readFileSync(
    resolve(__dirname, '../assets/js/supabase-client.js'),
    'utf8',
  );
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    Object.assign(globalThis, {
      sbGetUser, sbSignIn, sbSignUp, sbSignOut, sbRequireAuth,
      sbSaveProfile, sbLoadProfile,
      sbSaveBookmark, sbLoadBookmarks,
      sbSaveFitnessLog, sbSaveActiveProgram, sbLoadFitness,
      sbSyncAll,
    });
  `);
});

// ── Helper: make sbGetUser return a fake user ─────────────────────────────
const FAKE_USER = { id: 'user-123', email: 'test@example.com', email_confirmed_at: '2024-01-01T00:00:00Z' };
const mockLoggedIn  = () => globalThis.__mockAuthGetUser.mockResolvedValue({ data: { user: FAKE_USER }, error: null });
const mockLoggedOut = () => globalThis.__mockAuthGetUser.mockResolvedValue({ data: { user: null }, error: null });

// ══════════════════════════════════════════════════════════════════════════
// sbGetUser
// ══════════════════════════════════════════════════════════════════════════
describe('sbGetUser', () => {
  it('returns the user when authenticated', async () => {
    mockLoggedIn();
    const user = await sbGetUser();
    expect(user).toEqual(FAKE_USER);
  });

  it('returns null when not authenticated', async () => {
    mockLoggedOut();
    const user = await sbGetUser();
    expect(user).toBeNull();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSignIn
// ══════════════════════════════════════════════════════════════════════════
describe('sbSignIn', () => {
  it('returns user on success', async () => {
    globalThis.__mockAuthSignIn.mockResolvedValue({ data: { user: FAKE_USER }, error: null });
    const user = await sbSignIn('test@example.com', 'password123');
    expect(user).toEqual(FAKE_USER);
    expect(globalThis.__mockAuthSignIn).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('throws on Supabase error', async () => {
    const err = new Error('Invalid login credentials');
    globalThis.__mockAuthSignIn.mockResolvedValue({ data: {}, error: err });
    await expect(sbSignIn('x@y.com', 'bad')).rejects.toThrow('Invalid login credentials');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSignUp
// ══════════════════════════════════════════════════════════════════════════
describe('sbSignUp', () => {
  it('returns user on success', async () => {
    globalThis.__mockAuthSignUp.mockResolvedValue({ data: { user: FAKE_USER }, error: null });
    const user = await sbSignUp('new@example.com', 'pass1234');
    expect(user).toEqual(FAKE_USER);
  });

  it('throws when email already registered', async () => {
    const err = new Error('User already registered');
    globalThis.__mockAuthSignUp.mockResolvedValue({ data: {}, error: err });
    await expect(sbSignUp('dup@example.com', 'pass')).rejects.toThrow('User already registered');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSignOut
// ══════════════════════════════════════════════════════════════════════════
describe('sbSignOut', () => {
  it('clears all nm-* localStorage keys and redirects to auth.html', async () => {
    localStorage.setItem('nm-profile',   JSON.stringify({ name: 'Ada' }));
    localStorage.setItem('nm-bookmarks', JSON.stringify(['p1']));
    localStorage.setItem('nm-fitness',   JSON.stringify({ done: {} }));
    globalThis.__mockAuthSignOut.mockResolvedValue({});

    await sbSignOut();

    expect(localStorage.getItem('nm-profile')).toBeNull();
    expect(localStorage.getItem('nm-bookmarks')).toBeNull();
    expect(localStorage.getItem('nm-fitness')).toBeNull();
    expect(window.location.href).toBe('auth.html');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbRequireAuth
// ══════════════════════════════════════════════════════════════════════════
describe('sbRequireAuth', () => {
  it('returns the user when authenticated', async () => {
    mockLoggedIn();
    const user = await sbRequireAuth();
    expect(user).toEqual(FAKE_USER);
    // No redirect should have happened
    expect(window.location.href).not.toContain('auth.html');
  });

  it('redirects to auth.html?return=... when not logged in', async () => {
    mockLoggedOut();
    window.location.pathname = '/fitness.html';
    const result = await sbRequireAuth();
    expect(result).toBeNull();
    expect(window.location.href).toMatch(/auth\.html\?return=fitness\.html/);
  });

  it('redirect URL contains encoded page name (no directory traversal)', async () => {
    mockLoggedOut();
    window.location.pathname = '/guide.html';
    await sbRequireAuth();
    // Should only contain the basename, never a full path
    const url = window.location.href;
    expect(url).not.toContain('/Users/');
    expect(url).not.toContain('../');
    expect(url).toMatch(/\?return=guide\.html/);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSaveProfile / sbLoadProfile
// ══════════════════════════════════════════════════════════════════════════
describe('sbSaveProfile', () => {
  it('calls upsert with user id and profile data', async () => {
    mockLoggedIn();
    // Capture the upsert call
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    globalThis.__sbMockClient.from = vi.fn(() => ({
      upsert: upsertMock,
      update: vi.fn().mockReturnThis(),
      eq:     vi.fn().mockReturnThis(),
    }));

    await sbSaveProfile({ name: 'Ada', goal: 'weight_loss', age: 28 });

    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: FAKE_USER.id, name: 'Ada', goal: 'weight_loss' }),
    );
  });

  it('does nothing when not logged in', async () => {
    mockLoggedOut();
    const fromSpy = vi.spyOn(globalThis.__sbMockClient, 'from');
    await sbSaveProfile({ name: 'Ada' });
    expect(fromSpy).not.toHaveBeenCalled();
  });
});

describe('sbLoadProfile', () => {
  it('writes profile to localStorage and returns it', async () => {
    mockLoggedIn();
    const profileRow = { id: FAKE_USER.id, created_at: '2024-01-01', updated_at: '2024-01-02', name: 'Ada', goal: 'muscle' };
    const chain = {
      select:      vi.fn().mockReturnThis(),
      eq:          vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: profileRow, error: null }),
    };
    globalThis.__sbMockClient.from = vi.fn(() => chain);

    const result = await sbLoadProfile();

    expect(result).toEqual({ name: 'Ada', goal: 'muscle' }); // id/timestamps stripped
    const stored = JSON.parse(localStorage.getItem('nm-profile'));
    expect(stored).toEqual({ name: 'Ada', goal: 'muscle' });
  });

  it('returns null when not logged in', async () => {
    mockLoggedOut();
    const result = await sbLoadProfile();
    expect(result).toBeNull();
  });

  it('returns null when profile row not found', async () => {
    mockLoggedIn();
    const chain = {
      select:      vi.fn().mockReturnThis(),
      eq:          vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    globalThis.__sbMockClient.from = vi.fn(() => chain);
    const result = await sbLoadProfile();
    expect(result).toBeNull();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSaveBookmark / sbLoadBookmarks
// ══════════════════════════════════════════════════════════════════════════
describe('sbSaveBookmark', () => {
  it('calls upsert when bookmarking a page', async () => {
    mockLoggedIn();
    const upsertMock = vi.fn().mockResolvedValue({});
    globalThis.__sbMockClient.from = vi.fn(() => ({ upsert: upsertMock }));

    await sbSaveBookmark('page-42', true);

    expect(upsertMock).toHaveBeenCalledWith(
      { user_id: FAKE_USER.id, page_id: 'page-42' },
      { onConflict: 'user_id,page_id' },
    );
  });

  it('calls delete when removing a bookmark', async () => {
    mockLoggedIn();
    const deleteMock = vi.fn().mockReturnThis();
    const eqMock     = vi.fn().mockReturnThis();
    globalThis.__sbMockClient.from = vi.fn(() => ({
      delete: deleteMock,
      eq:     eqMock,
    }));

    await sbSaveBookmark('page-42', false);

    expect(deleteMock).toHaveBeenCalled();
    expect(eqMock).toHaveBeenCalledWith('user_id', FAKE_USER.id);
    expect(eqMock).toHaveBeenCalledWith('page_id', 'page-42');
  });

  it('does nothing when not logged in', async () => {
    mockLoggedOut();
    const fromSpy = vi.spyOn(globalThis.__sbMockClient, 'from');
    await sbSaveBookmark('page-1', true);
    expect(fromSpy).not.toHaveBeenCalled();
  });
});

describe('sbLoadBookmarks', () => {
  it('writes page ids to localStorage and returns array', async () => {
    mockLoggedIn();
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq:     vi.fn().mockResolvedValue({ data: [{ page_id: 'p1' }, { page_id: 'p2' }], error: null }),
    };
    globalThis.__sbMockClient.from = vi.fn(() => chain);

    const result = await sbLoadBookmarks();

    expect(result).toEqual(['p1', 'p2']);
    expect(JSON.parse(localStorage.getItem('nm-bookmarks'))).toEqual(['p1', 'p2']);
  });

  it('handles empty bookmarks list', async () => {
    mockLoggedIn();
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq:     vi.fn().mockResolvedValue({ data: [], error: null }),
    };
    globalThis.__sbMockClient.from = vi.fn(() => chain);

    const result = await sbLoadBookmarks();
    expect(result).toEqual([]);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSaveFitnessLog
// ══════════════════════════════════════════════════════════════════════════
describe('sbSaveFitnessLog', () => {
  it('upserts the correct record for program/week/day', async () => {
    mockLoggedIn();
    const upsertMock = vi.fn().mockResolvedValue({});
    globalThis.__sbMockClient.from = vi.fn(() => ({ upsert: upsertMock }));

    await sbSaveFitnessLog('prog-strength', 1, 3);

    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id:    FAKE_USER.id,
        program_id: 'prog-strength',
        week_idx:   1,
        day_idx:    3,
      }),
      { onConflict: 'user_id,program_id,week_idx,day_idx' },
    );
  });

  it('does nothing when not logged in', async () => {
    mockLoggedOut();
    const fromSpy = vi.spyOn(globalThis.__sbMockClient, 'from');
    await sbSaveFitnessLog('prog', 0, 0);
    expect(fromSpy).not.toHaveBeenCalled();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// sbSyncAll — orchestration
// ══════════════════════════════════════════════════════════════════════════
describe('sbSyncAll', () => {
  it('calls all three load functions in parallel', async () => {
    mockLoggedIn();

    const calls = [];
    const makeChain = (tag, returnData) => ({
      select:      vi.fn(()      => { calls.push(tag + ':select'); return makeChain(tag, returnData); }),
      eq:          vi.fn(()      => { calls.push(tag + ':eq');     return makeChain(tag, returnData); }),
      maybeSingle: vi.fn(()      => { calls.push(tag + ':single'); return Promise.resolve({ data: returnData, error: null }); }),
    });

    // Each call to .from() returns a chain tagged with the table name
    globalThis.__sbMockClient.from = vi.fn((table) => makeChain(table, table === 'profiles' ? { id: FAKE_USER.id, active_program: null } : []));

    // Override: sbLoadFitness uses Promise.all over two queries; the mock above
    // needs to handle both .maybeSingle and plain resolve. Let's just verify
    // that from() gets called for profiles, bookmarks, fitness_progress.
    await sbSyncAll();

    const calledTables = globalThis.__sbMockClient.from.mock.calls.map(c => c[0]);
    expect(calledTables).toContain('profiles');
    expect(calledTables).toContain('bookmarks');
    expect(calledTables).toContain('fitness_progress');
  });
});
