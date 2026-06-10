/**
 * Tests for inline JS in index.html (onboarding flow).
 * Extracts the <script> block and evals it with a minimal DOM.
 */

import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Build minimal onboarding DOM ────────────────────────────────────────────
function buildDOM() {
  document.body.innerHTML = `
    <div id="ob-progress">
      <div class="ob-dot active" data-step="0"></div>
      <div class="ob-dot" data-step="1"></div>
      <div class="ob-dot" data-step="2"></div>
      <div class="ob-dot" data-step="3"></div>
      <div class="ob-dot" data-step="4"></div>
    </div>

    <div class="ob-step active" id="step-0">
      <div class="option-grid" id="goal-grid">
        <div class="option-card" data-val="health"></div>
        <div class="option-card" data-val="loss"></div>
        <div class="option-card" data-val="gain"></div>
      </div>
    </div>

    <div class="ob-step" id="step-1">
      <input type="text"   id="ob-name"     value="">
      <input type="number" id="ob-age"      value="">
      <select id="ob-gender"><option value="female">F</option><option value="male">M</option></select>
      <input type="number" id="ob-height"   value="">
      <input type="number" id="ob-weight"   value="">
      <select id="ob-activity">
        <option value="1.2">Low</option>
        <option value="1.55" selected>Medium</option>
      </select>
    </div>

    <div class="ob-step" id="step-2">
      <div class="option-tags" id="conditions-tags">
        <div class="option-tag" data-val="diabetes"></div>
        <div class="option-tag" data-val="none" style="border-style:dashed"></div>
      </div>
    </div>

    <div class="ob-step" id="step-3">
      <div class="option-grid" id="diet-grid">
        <div class="option-card" data-val="omni"></div>
        <div class="option-card" data-val="vegan"></div>
      </div>
      <div class="option-tags" id="restrictions-tags">
        <div class="option-tag" data-val="gluten"></div>
        <div class="option-tag" data-val="none" style="border-style:dashed"></div>
      </div>
    </div>

    <div class="ob-step" id="step-4">
      <table id="summary-table"></table>
      <div id="summary-tip"></div>
    </div>

    <button id="btn-back" style="display:none">← Назад</button>
    <button id="btn-next">Далее →</button>
  `;
}

// ── Load profile.js (needed by onboarding for saveProfile / calcCalories) ──
function loadProfileJs() {
  const src = readFileSync(resolve(__dirname, '../assets/js/profile.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`${src}`);
}

// ── Extract and eval the inline <script> from index.html ───────────────────
function loadOnboardingScript() {
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
  // Grab the big inline script (starts with the State comment)
  const match = html.match(/<script>\s*\/\/ ── State ──([\s\S]+?)<\/script>/);
  if (!match) throw new Error('Could not extract onboarding script from index.html');
  const scriptSrc = match[0].replace(/<\/?script>/g, '');
  // eslint-disable-next-line no-eval
  eval(`
    ${scriptSrc}
    Object.assign(globalThis, {
      _obNext: obNext, _obBack: obBack, _showStep: showStep,
      _validateStep: validateStep, _selectOption: selectOption,
      _toggleTag: toggleTag, _toggleExclusive: toggleExclusive,
      _buildSummary: buildSummary,
      _getStep: () => _step,
      _getData: () => _data,
    });
  `);
}

beforeAll(() => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  // Stub window.location.href setter (setup.js stubs it, but finish() sets it)
  buildDOM();
  loadProfileJs();
  loadOnboardingScript();
});

beforeEach(() => {
  buildDOM(); // fresh DOM
  // Reset step to 0 via showStep
  globalThis._showStep(0);
  // Reset _data
  const d = globalThis._getData();
  d.goal = ''; d.goalName = ''; d.name = '';
  d.age = 0; d.gender = 'female'; d.height = 0; d.weight = 0;
  d.activity = 1.55; d.conditions = []; d.diet = ''; d.restrictions = [];
});

// ══════════════════════════════════════════════════════════════════════════
// Step 0 — Goal selection
// ══════════════════════════════════════════════════════════════════════════
describe('validateStep — step 0 (goal)', () => {
  it('fails when no goal selected', () => {
    expect(globalThis._validateStep()).toBe(false);
  });

  it('passes when goal is selected', () => {
    globalThis._getData().goal = 'health';
    expect(globalThis._validateStep()).toBe(true);
  });
});

describe('selectOption', () => {
  it('sets _data[key] to selected value', () => {
    const card = document.querySelector('#goal-grid .option-card[data-val="health"]');
    globalThis._selectOption('goal-grid', card, 'goal');
    expect(globalThis._getData().goal).toBe('health');
  });

  it('sets goalName from GOAL_NAMES map', () => {
    const card = document.querySelector('#goal-grid .option-card[data-val="loss"]');
    globalThis._selectOption('goal-grid', card, 'goal');
    expect(globalThis._getData().goalName).toBe('Похудение');
  });

  it('deselects previous card', () => {
    const health = document.querySelector('#goal-grid .option-card[data-val="health"]');
    const loss   = document.querySelector('#goal-grid .option-card[data-val="loss"]');
    globalThis._selectOption('goal-grid', health, 'goal');
    globalThis._selectOption('goal-grid', loss, 'goal');
    expect(health.classList.contains('sel')).toBe(false);
    expect(loss.classList.contains('sel')).toBe(true);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Step 1 — Body params validation
// ══════════════════════════════════════════════════════════════════════════
describe('validateStep — step 1 (body params)', () => {
  beforeEach(() => {
    globalThis._showStep(1);
    globalThis._getData().goal = 'health'; // step 0 already passed
  });

  it('fails when age is empty', () => {
    document.getElementById('ob-age').value    = '';
    document.getElementById('ob-height').value = '165';
    document.getElementById('ob-weight').value = '65';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('fails when age is below minimum (< 14)', () => {
    document.getElementById('ob-age').value    = '10';
    document.getElementById('ob-height').value = '160';
    document.getElementById('ob-weight').value = '50';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('fails when age is above maximum (> 100)', () => {
    document.getElementById('ob-age').value    = '120';
    document.getElementById('ob-height').value = '160';
    document.getElementById('ob-weight').value = '50';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('fails when height is out of range (< 120)', () => {
    document.getElementById('ob-age').value    = '25';
    document.getElementById('ob-height').value = '90';
    document.getElementById('ob-weight').value = '50';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('fails when weight is out of range (> 250)', () => {
    document.getElementById('ob-age').value    = '25';
    document.getElementById('ob-height').value = '165';
    document.getElementById('ob-weight').value = '300';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('passes with valid age/height/weight and saves to _data', () => {
    document.getElementById('ob-age').value      = '28';
    document.getElementById('ob-height').value   = '170';
    document.getElementById('ob-weight').value   = '70';
    document.getElementById('ob-gender').value   = 'male';
    document.getElementById('ob-activity').value = '1.55';
    expect(globalThis._validateStep()).toBe(true);
    const d = globalThis._getData();
    expect(d.age).toBe(28);
    expect(d.height).toBe(170);
    expect(d.weight).toBe(70);
    expect(d.gender).toBe('male');
    expect(d.activity).toBe(1.55);
  });

  it('accepts boundary values: age 14, height 120, weight 30', () => {
    document.getElementById('ob-age').value    = '14';
    document.getElementById('ob-height').value = '120';
    document.getElementById('ob-weight').value = '30';
    expect(globalThis._validateStep()).toBe(true);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Step 2 — Health conditions (optional, auto-sets 'none')
// ══════════════════════════════════════════════════════════════════════════
describe('validateStep — step 2 (conditions)', () => {
  beforeEach(() => globalThis._showStep(2));

  it('always passes — sets conditions to ["none"] if empty', () => {
    globalThis._getData().conditions = [];
    expect(globalThis._validateStep()).toBe(true);
    expect(globalThis._getData().conditions).toEqual(['none']);
  });

  it('passes and preserves selected conditions', () => {
    globalThis._getData().conditions = ['diabetes'];
    expect(globalThis._validateStep()).toBe(true);
    expect(globalThis._getData().conditions).toEqual(['diabetes']);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Step 3 — Diet & restrictions
// ══════════════════════════════════════════════════════════════════════════
describe('validateStep — step 3 (diet)', () => {
  beforeEach(() => globalThis._showStep(3));

  it('fails when no diet selected', () => {
    globalThis._getData().diet = '';
    expect(globalThis._validateStep()).toBe(false);
  });

  it('passes when diet is set and auto-fills empty restrictions with none', () => {
    globalThis._getData().diet = 'omni';
    globalThis._getData().restrictions = [];
    expect(globalThis._validateStep()).toBe(true);
    expect(globalThis._getData().restrictions).toEqual(['none']);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// Navigation — obNext / obBack
// ══════════════════════════════════════════════════════════════════════════
describe('navigation', () => {
  it('obNext advances step when validation passes', () => {
    globalThis._getData().goal = 'health';
    globalThis._obNext();
    expect(globalThis._getStep()).toBe(1);
  });

  it('obNext stays on step when validation fails', () => {
    globalThis._getData().goal = '';
    globalThis._obNext();
    expect(globalThis._getStep()).toBe(0);
  });

  it('obBack goes to previous step', () => {
    globalThis._showStep(2);
    globalThis._obBack();
    expect(globalThis._getStep()).toBe(1);
  });

  it('obBack does nothing on step 0', () => {
    globalThis._showStep(0);
    globalThis._obBack();
    expect(globalThis._getStep()).toBe(0);
  });

  it('btn-back is hidden on step 0', () => {
    globalThis._showStep(0);
    expect(document.getElementById('btn-back').style.display).toBe('none');
  });

  it('btn-back is visible on step 1+', () => {
    globalThis._showStep(1);
    expect(document.getElementById('btn-back').style.display).not.toBe('none');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// buildSummary
// ══════════════════════════════════════════════════════════════════════════
describe('buildSummary', () => {
  beforeEach(() => {
    // Set up full profile data
    const d = globalThis._getData();
    d.goal = 'health'; d.goalName = 'Здоровье';
    d.name = 'Тест'; d.age = 28; d.gender = 'male';
    d.height = 170; d.weight = 70; d.activity = 1.55;
    d.diet = 'omni'; d.dietName = 'Всеядный';
    d.conditions = ['none']; d.restrictions = ['none'];
    globalThis._showStep(4);
    globalThis._buildSummary();
  });

  it('fills summary table with profile data', () => {
    const table = document.getElementById('summary-table').innerHTML;
    expect(table).toContain('28');   // age
    expect(table).toContain('170'); // height
    expect(table).toContain('70');  // weight
  });

  it('shows calculated calories in summary', () => {
    // male 28, 170, 70, 1.55, health → 2523 kcal
    const table = document.getElementById('summary-table').innerHTML;
    expect(table).toContain('2523');
  });

  it('shows BMI in summary', () => {
    // BMI = 70 / (1.70^2) = 24.2
    const table = document.getElementById('summary-table').innerHTML;
    expect(table).toMatch(/24\.\d/);
    expect(table).toContain('Норма');
  });

  it('shows a goal-specific tip', () => {
    const tip = document.getElementById('summary-tip').innerHTML;
    expect(tip.length).toBeGreaterThan(0);
    expect(tip).toContain('Совет');
  });
});
