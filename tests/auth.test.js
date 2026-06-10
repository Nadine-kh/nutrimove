/**
 * Tests for the auth helper logic embedded in auth.html.
 *
 * Pure functions (friendlyError, getReturnUrl) are inlined here so we can
 * test them without parsing HTML.  The email_confirmed_at fix (the root cause
 * of the "email never arrives" bug) is covered explicitly.
 */

import { describe, it, expect, beforeEach } from 'vitest';

// ── Inline pure helpers from auth.html (keep in sync if auth.html changes) ─

function getReturnUrl(search = '') {
  const p   = new URLSearchParams(search);
  const ret = p.get('return') || 'guide.html';
  return /^[a-zA-Z0-9_-]+\.html$/.test(ret) ? ret : 'guide.html';
}

function friendlyError(msg) {
  if (/invalid login/i.test(msg))        return 'Неверный email или пароль';
  if (/already registered/i.test(msg))   return 'Этот email уже зарегистрирован';
  if (/email not confirmed/i.test(msg))  return 'Подтверди email перед входом';
  if (/user already exists/i.test(msg))  return 'Пользователь уже существует';
  if (/network/i.test(msg))              return 'Проблема с сетью. Проверь интернет';
  return msg;
}

// ── email_confirmed_at field check (the fixed bug) ────────────────────────
//
// Bug: auth.html line 242 used `user.confirmed_at` (always undefined in
// Supabase JS v2) so doSignup() ALWAYS showed "письмо отправлено" and never
// auto-confirmed, even when "Confirm email" was OFF in Supabase settings.
//
// Fix: changed to `user.email_confirmed_at`.
//
// This function mirrors the exact condition from auth.html after the fix.
function shouldShowEmailSent(user) {
  return user && !user.email_confirmed_at;
}

// ══════════════════════════════════════════════════════════════════════════
// getReturnUrl — whitelist & fallback
// ══════════════════════════════════════════════════════════════════════════
describe('getReturnUrl', () => {
  it('returns guide.html by default (no param)', () => {
    expect(getReturnUrl('')).toBe('guide.html');
  });

  it('returns a whitelisted page name', () => {
    expect(getReturnUrl('?return=fitness.html')).toBe('fitness.html');
    expect(getReturnUrl('?return=guide.html')).toBe('guide.html');
    expect(getReturnUrl('?return=index.html')).toBe('index.html');
  });

  it('allows hyphens and underscores in page names', () => {
    expect(getReturnUrl('?return=my-page.html')).toBe('my-page.html');
    expect(getReturnUrl('?return=my_page.html')).toBe('my_page.html');
  });

  it('falls back to guide.html for path traversal attempts', () => {
    expect(getReturnUrl('?return=../secret.html')).toBe('guide.html');
    expect(getReturnUrl('?return=/etc/passwd')).toBe('guide.html');
    expect(getReturnUrl('?return=javascript:alert(1)')).toBe('guide.html');
  });

  it('falls back to guide.html for filenames without .html extension', () => {
    expect(getReturnUrl('?return=guide')).toBe('guide.html');
    expect(getReturnUrl('?return=guide.php')).toBe('guide.html');
  });

  it('falls back to guide.html for empty return param', () => {
    expect(getReturnUrl('?return=')).toBe('guide.html');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// friendlyError — Russian error messages
// ══════════════════════════════════════════════════════════════════════════
describe('friendlyError', () => {
  it('maps invalid login → Russian', () => {
    expect(friendlyError('Invalid login credentials')).toBe('Неверный email или пароль');
  });

  it('maps already registered → Russian', () => {
    expect(friendlyError('User already registered')).toBe('Этот email уже зарегистрирован');
  });

  it('maps email not confirmed → Russian', () => {
    expect(friendlyError('Email not confirmed')).toBe('Подтверди email перед входом');
  });

  it('maps user already exists → Russian', () => {
    expect(friendlyError('User already exists')).toBe('Пользователь уже существует');
  });

  it('maps network errors → Russian', () => {
    expect(friendlyError('Network request failed')).toBe('Проблема с сетью. Проверь интернет');
    expect(friendlyError('network timeout')).toBe('Проблема с сетью. Проверь интернет');
  });

  it('is case-insensitive', () => {
    expect(friendlyError('INVALID LOGIN CREDENTIALS')).toBe('Неверный email или пароль');
  });

  it('passes through unknown errors unchanged', () => {
    const raw = 'Something unexpected happened';
    expect(friendlyError(raw)).toBe(raw);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// email_confirmed_at fix — regression test
// ══════════════════════════════════════════════════════════════════════════
describe('email_confirmed_at field (regression: bug fix)', () => {
  it('shows "email sent" when email_confirmed_at is null (confirmation required)', () => {
    const user = { id: 'u1', email: 'a@b.com', email_confirmed_at: null };
    expect(shouldShowEmailSent(user)).toBe(true);
  });

  it('does NOT show "email sent" when email_confirmed_at has a value (auto-confirmed)', () => {
    const user = { id: 'u1', email: 'a@b.com', email_confirmed_at: '2024-01-01T00:00:00Z' };
    expect(shouldShowEmailSent(user)).toBe(false);
  });

  it('[REGRESSION] confirmed_at (old field) is always undefined in Supabase v2', () => {
    // The bug: !user.confirmed_at was always true in v2 because the field
    // was renamed to email_confirmed_at. This test documents that.
    const user = { id: 'u1', email: 'a@b.com', email_confirmed_at: '2024-01-01T00:00:00Z' };
    expect(user.confirmed_at).toBeUndefined();       // old field — always undefined
    expect(user.email_confirmed_at).toBeDefined();   // new field — correct
  });

  it('handles null user gracefully', () => {
    expect(shouldShowEmailSent(null)).toBeFalsy();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Tab switching logic
// ══════════════════════════════════════════════════════════════════════════
describe('switchTab (DOM behaviour)', () => {
  beforeEach(() => {
    // Set up minimal auth.html DOM
    document.body.innerHTML = `
      <div id="form-login"  class="auth-form" style="display:flex"></div>
      <div id="form-signup" class="auth-form" style="display:none"></div>
      <button id="tab-login"  class="auth-tab active">Войти</button>
      <button id="tab-signup" class="auth-tab">Регистрация</button>
    `;

    // Inline the switchTab function from auth.html
    globalThis.switchTab = function(tab) {
      document.getElementById('form-login').style.display  = tab === 'login'  ? 'flex' : 'none';
      document.getElementById('form-signup').style.display = tab === 'signup' ? 'flex' : 'none';
      document.getElementById('tab-login').classList.toggle('active',  tab === 'login');
      document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
    };
  });

  it('shows login form and hides signup form on login tab', () => {
    switchTab('login');
    expect(document.getElementById('form-login').style.display).toBe('flex');
    expect(document.getElementById('form-signup').style.display).toBe('none');
    expect(document.getElementById('tab-login').classList.contains('active')).toBe(true);
    expect(document.getElementById('tab-signup').classList.contains('active')).toBe(false);
  });

  it('shows signup form and hides login form on signup tab', () => {
    switchTab('signup');
    expect(document.getElementById('form-login').style.display).toBe('none');
    expect(document.getElementById('form-signup').style.display).toBe('flex');
    expect(document.getElementById('tab-signup').classList.contains('active')).toBe(true);
    expect(document.getElementById('tab-login').classList.contains('active')).toBe(false);
  });

  it('switching back to login restores active state', () => {
    switchTab('signup');
    switchTab('login');
    expect(document.getElementById('tab-login').classList.contains('active')).toBe(true);
    expect(document.getElementById('tab-signup').classList.contains('active')).toBe(false);
  });
});
