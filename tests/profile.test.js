/**
 * Tests for assets/js/profile.js
 * Pure calculation functions + localStorage persistence.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

beforeAll(() => {
  const src = readFileSync(resolve(__dirname, '../assets/js/profile.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    Object.assign(globalThis, {
      getProfile, saveProfile, updateProfile,
      calcCalories, calcProtein, calcWater,
    });
  `);
});

// ══════════════════════════════════════════════════════════════════════════
// calcCalories — Mifflin-St Jeor
// ══════════════════════════════════════════════════════════════════════════
describe('calcCalories', () => {
  it('male, health goal, moderate activity', () => {
    // BMR = 10*75 + 6.25*175 - 5*30 + 5 = 1698.75 → TDEE = round(1698.75*1.55) = 2633
    const p = { gender: 'male', age: 30, height: 175, weight: 75, activity: 1.55, goal: 'health' };
    expect(calcCalories(p)).toBe(2633);
  });

  it('female, health goal, moderate activity', () => {
    // BMR = 10*60 + 6.25*165 - 5*25 - 161 = 1345.25 → TDEE = round(1345.25*1.55) = 2085
    const p = { gender: 'female', age: 25, height: 165, weight: 60, activity: 1.55, goal: 'health' };
    expect(calcCalories(p)).toBe(2085);
  });

  it('lose goal subtracts 500 kcal from TDEE', () => {
    const base = { gender: 'male', age: 30, height: 175, weight: 75, activity: 1.55, goal: 'health' };
    const lose = { ...base, goal: 'lose' };
    expect(calcCalories(lose)).toBe(calcCalories(base) - 500);
  });

  it('gain goal adds 400 kcal', () => {
    const base = { gender: 'male', age: 30, height: 175, weight: 75, activity: 1.55, goal: 'health' };
    const gain = { ...base, goal: 'gain' };
    expect(calcCalories(gain)).toBe(calcCalories(base) + 400);
  });

  it('energy goal adds 100 kcal', () => {
    const base = { gender: 'male', age: 30, height: 175, weight: 75, activity: 1.55, goal: 'health' };
    const energy = { ...base, goal: 'energy' };
    expect(calcCalories(energy)).toBe(calcCalories(base) + 100);
  });

  it('recover goal = same as health (0 adjustment)', () => {
    const base = { gender: 'male', age: 30, height: 175, weight: 75, activity: 1.55, goal: 'health' };
    const recover = { ...base, goal: 'recover' };
    expect(calcCalories(recover)).toBe(calcCalories(base));
  });

  it('floor is 1200 kcal — never returns less', () => {
    // Very low stats + lose goal → would be < 1200
    const p = { gender: 'female', age: 80, height: 120, weight: 30, activity: 1.2, goal: 'lose' };
    expect(calcCalories(p)).toBe(1200);
  });

  it('uses default profile when called with no args (localStorage empty)', () => {
    // defaultProfile: male, 28, 170, 70, 1.55, health
    // BMR = 10*70 + 6.25*170 - 5*28 + 5 = 1627.5 → TDEE = round(1627.5*1.55) = 2523
    expect(calcCalories()).toBe(2523);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// calcProtein
// ══════════════════════════════════════════════════════════════════════════
describe('calcProtein', () => {
  it('lose: 1.6 g/kg', () => {
    expect(calcProtein({ weight: 70, goal: 'lose' })).toBe(112);
  });

  it('gain: 2.0 g/kg', () => {
    expect(calcProtein({ weight: 80, goal: 'gain' })).toBe(160);
  });

  it('health: 1.2 g/kg', () => {
    expect(calcProtein({ weight: 70, goal: 'health' })).toBe(84);
  });

  it('energy: 1.4 g/kg', () => {
    expect(calcProtein({ weight: 70, goal: 'energy' })).toBe(98);
  });

  it('recover: 1.8 g/kg', () => {
    expect(calcProtein({ weight: 75, goal: 'recover' })).toBe(135);
  });

  it('unknown goal falls back to 1.4 g/kg', () => {
    expect(calcProtein({ weight: 70, goal: 'unknown' })).toBe(98);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// calcWater
// ══════════════════════════════════════════════════════════════════════════
describe('calcWater', () => {
  it('sedentary (1.2): weight×30, rounds to 100ml', () => {
    // 70*30 = 2100 + 0 = 2100
    expect(calcWater({ weight: 70, activity: 1.2 })).toBe(2100);
  });

  it('light activity (1.375): +200ml', () => {
    // 70*30 = 2100 + 200 = 2300
    expect(calcWater({ weight: 70, activity: 1.375 })).toBe(2300);
  });

  it('moderate activity (1.55): +400ml', () => {
    // 70*30 = 2100 + 400 = 2500
    expect(calcWater({ weight: 70, activity: 1.55 })).toBe(2500);
  });

  it('high activity (1.725): +600ml', () => {
    // 70*30 = 2100 + 600 = 2700
    expect(calcWater({ weight: 70, activity: 1.725 })).toBe(2700);
  });

  it('very high activity (1.9): +800ml', () => {
    // 80*30 = 2400 + 800 = 3200
    expect(calcWater({ weight: 80, activity: 1.9 })).toBe(3200);
  });

  it('rounds up to nearest 100ml', () => {
    // 55*30 = 1650 + 0 = 1650 → round(1650/100)*100 = 1700
    expect(calcWater({ weight: 55, activity: 1.2 })).toBe(1700);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// getProfile
// ══════════════════════════════════════════════════════════════════════════
describe('getProfile', () => {
  it('returns defaults when localStorage is empty', () => {
    const p = getProfile();
    expect(p.goal).toBe('health');
    expect(p.age).toBe(28);
    expect(p.gender).toBe('male');
    expect(p.height).toBe(170);
    expect(p.weight).toBe(70);
  });

  it('merges stored data over defaults', () => {
    localStorage.setItem('nm-profile', JSON.stringify({ name: 'Anna', age: 30 }));
    const p = getProfile();
    expect(p.name).toBe('Anna');
    expect(p.age).toBe(30);
    expect(p.goal).toBe('health'); // default preserved
  });

  it('does not crash on corrupt JSON — returns defaults', () => {
    localStorage.setItem('nm-profile', '{broken json{{');
    const p = getProfile();
    expect(p.age).toBe(28);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// saveProfile / updateProfile
// ══════════════════════════════════════════════════════════════════════════
describe('saveProfile', () => {
  it('persists profile to localStorage under nm-profile key', () => {
    saveProfile({ name: 'Ivan', age: 25, goal: 'lose' });
    const stored = JSON.parse(localStorage.getItem('nm-profile'));
    expect(stored.name).toBe('Ivan');
    expect(stored.age).toBe(25);
    expect(stored.goal).toBe('lose');
  });

  it('overwrites previous value', () => {
    saveProfile({ name: 'First' });
    saveProfile({ name: 'Second' });
    const stored = JSON.parse(localStorage.getItem('nm-profile'));
    expect(stored.name).toBe('Second');
  });
});

describe('updateProfile', () => {
  it('merges partial update with existing profile', () => {
    localStorage.setItem('nm-profile', JSON.stringify({ name: 'Old', age: 25, goal: 'health' }));
    updateProfile({ name: 'New' });
    const stored = JSON.parse(localStorage.getItem('nm-profile'));
    expect(stored.name).toBe('New');
    expect(stored.age).toBe(25); // preserved
    expect(stored.goal).toBe('health'); // preserved
  });
});
