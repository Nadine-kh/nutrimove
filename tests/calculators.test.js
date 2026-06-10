/**
 * Tests for assets/js/calculators.js
 * DOM-bound calculator functions — sets up jsdom elements, calls functions,
 * verifies the output HTML contains the expected computed values.
 */

import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Helpers ────────────────────────────────────────────────────────────────
function setInput(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = String(value);
}
function getOutput(id) {
  return document.getElementById(id)?.innerHTML || '';
}
function makeEl(tag, id, attrs = {}) {
  const el = document.createElement(tag);
  el.id = id;
  Object.assign(el, attrs);
  document.body.appendChild(el);
  return el;
}

beforeAll(() => {
  // Mock alert — calculators call alert() on empty inputs
  vi.spyOn(window, 'alert').mockImplementation(() => {});

  const src = readFileSync(resolve(__dirname, '../assets/js/calculators.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    Object.assign(globalThis, {
      calcKBZHU, calcWaterCalc, calcBMI, calcProteinCalc, renderNorms,
    });
  `);
});

// ── Set up DOM once before all tests ────────────────────────────────────────
beforeAll(() => {
  document.body.innerHTML += `
    <!-- calcKBZHU -->
    <input  type="number" id="c-age">
    <select id="c-gender">
      <option value="male">Мужской</option>
      <option value="female">Женский</option>
    </select>
    <input  type="number" id="c-height">
    <input  type="number" id="c-weight">
    <select id="c-activity">
      <option value="1.2">Минимальный</option>
      <option value="1.375">Низкий</option>
      <option value="1.55" selected>Средний</option>
      <option value="1.725">Высокий</option>
      <option value="1.9">Очень высокий</option>
    </select>
    <select id="c-goal">
      <option value="lose">Похудение</option>
      <option value="lose-fast">Быстрое похудение</option>
      <option value="maintain">Поддержание</option>
      <option value="gain">Набор</option>
      <option value="gain-fast">Быстрый набор</option>
    </select>
    <div id="calc-result"></div>

    <!-- calcWaterCalc -->
    <input  type="number" id="cw-weight">
    <select id="cw-activity">
      <option value="low">Низкая</option>
      <option value="medium">Средняя</option>
      <option value="high">Высокая</option>
      <option value="very_high">Очень высокая</option>
    </select>
    <div id="water-result"></div>

    <!-- calcBMI -->
    <input  type="number" id="cb-weight">
    <input  type="number" id="cb-height">
    <select id="cb-gender">
      <option value="male">Мужской</option>
      <option value="female">Женский</option>
    </select>
    <input  type="number" id="cb-waist" value="">
    <div id="bmi-result"></div>

    <!-- calcProteinCalc -->
    <input  type="number" id="cp-weight">
    <select id="cp-goal">
      <option value="lose">Похудение</option>
      <option value="gain">Набор</option>
      <option value="health">Здоровье</option>
      <option value="sport">Спорт</option>
      <option value="recover">Восстановление</option>
    </select>
    <div id="protein-result"></div>
  `;
});

// ══════════════════════════════════════════════════════════════════════════
// calcKBZHU — КБЖУ calculator
// ══════════════════════════════════════════════════════════════════════════
describe('calcKBZHU', () => {
  it('computes correct kcal for male, 30, 175cm, 75kg, 1.55 activity, maintain', () => {
    setInput('c-age',      30);
    setInput('c-height',   175);
    setInput('c-weight',   75);
    setInput('c-activity', 1.55);
    setInput('c-gender',   'male');
    setInput('c-goal',     'maintain');
    calcKBZHU();
    const out = getOutput('calc-result');
    // BMR=1698.75, TDEE=2633, maintain→2633
    expect(out).toContain('2633');
  });

  it('applies lose (-500) goal adjustment', () => {
    setInput('c-age',      30);
    setInput('c-height',   175);
    setInput('c-weight',   75);
    setInput('c-activity', 1.55);
    setInput('c-gender',   'male');
    setInput('c-goal',     'lose');
    calcKBZHU();
    const out = getOutput('calc-result');
    // 2633 - 500 = 2133
    expect(out).toContain('2133');
  });

  it('applies gain (+400) goal adjustment', () => {
    setInput('c-age',      30);
    setInput('c-height',   175);
    setInput('c-weight',   75);
    setInput('c-activity', 1.55);
    setInput('c-gender',   'male');
    setInput('c-goal',     'gain');
    calcKBZHU();
    const out = getOutput('calc-result');
    // 2633 + 400 = 3033
    expect(out).toContain('3033');
  });

  it('female formula gives different BMR', () => {
    setInput('c-age',      30);
    setInput('c-height',   165);
    setInput('c-weight',   60);
    setInput('c-activity', 1.55);
    setInput('c-gender',   'female');
    setInput('c-goal',     'maintain');
    calcKBZHU();
    const out = getOutput('calc-result');
    // BMR = 10*60+6.25*165-5*30-161 = 1320.25 → TDEE=round(1320.25*1.55)=2046 → maintain
    expect(out).toContain('2046');
  });

  it('respects 1200 kcal floor', () => {
    setInput('c-age',      80);
    setInput('c-height',   150);
    setInput('c-weight',   45);
    setInput('c-activity', 1.2);
    setInput('c-gender',   'female');
    setInput('c-goal',     'lose-fast');
    calcKBZHU();
    const out = getOutput('calc-result');
    expect(out).toContain('1200');
  });

  it('shows alert and does not update result when fields empty', () => {
    setInput('c-age',    '');
    setInput('c-height', '');
    setInput('c-weight', '');
    document.getElementById('calc-result').innerHTML = 'old';
    calcKBZHU();
    expect(window.alert).toHaveBeenCalled();
    expect(getOutput('calc-result')).toBe('old'); // not overwritten
  });
});

// ══════════════════════════════════════════════════════════════════════════
// calcWaterCalc
// ══════════════════════════════════════════════════════════════════════════
describe('calcWaterCalc', () => {
  it('computes water for 70kg, low activity', () => {
    setInput('cw-weight', 70);
    setInput('cw-activity', 'low');
    calcWaterCalc();
    const out = getOutput('water-result');
    // 70*30 + 0 = 2100ml → 2.1L, 8 glasses
    expect(out).toContain('2.1');
    expect(out).toContain('8');
  });

  it('adds 600ml for high activity', () => {
    setInput('cw-weight', 70);
    setInput('cw-activity', 'high');
    calcWaterCalc();
    const out = getOutput('water-result');
    // 70*30 + 600 = 2700ml → 2.7L, 11 glasses
    expect(out).toContain('2.7');
  });

  it('shows alert when weight is empty', () => {
    setInput('cw-weight', '');
    calcWaterCalc();
    expect(window.alert).toHaveBeenCalled();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// calcBMI
// ══════════════════════════════════════════════════════════════════════════
describe('calcBMI', () => {
  it('normal BMI (22.0) shows Норма', () => {
    setInput('cb-weight', 70);
    setInput('cb-height', 178);
    setInput('cb-gender', 'male');
    setInput('cb-waist', '');
    calcBMI();
    const out = getOutput('bmi-result');
    // BMI = 70/(1.78^2) = 70/3.1684 ≈ 22.1
    expect(out).toMatch(/22\.\d/);
    expect(out).toContain('Норма');
  });

  it('low BMI (< 18.5) shows Дефицит', () => {
    setInput('cb-weight', 50);
    setInput('cb-height', 175);
    setInput('cb-gender', 'female');
    setInput('cb-waist', '');
    calcBMI();
    const out = getOutput('bmi-result');
    // BMI = 50/3.0625 ≈ 16.3
    expect(out).toContain('Дефицит');
  });

  it('high BMI (≥ 30) shows Ожирение', () => {
    setInput('cb-weight', 110);
    setInput('cb-height', 170);
    setInput('cb-gender', 'male');
    setInput('cb-waist', '');
    calcBMI();
    const out = getOutput('bmi-result');
    // BMI = 110/2.89 ≈ 38.1
    expect(out).toContain('Ожирение');
  });

  it('includes waist risk when waist is provided', () => {
    setInput('cb-weight', 80);
    setInput('cb-height', 175);
    setInput('cb-gender', 'male');
    setInput('cb-waist', 105); // > 102 → high risk
    calcBMI();
    const out = getOutput('bmi-result');
    expect(out).toContain('Высокий риск');
  });

  it('shows alert when weight/height missing', () => {
    setInput('cb-weight', '');
    setInput('cb-height', '');
    calcBMI();
    expect(window.alert).toHaveBeenCalled();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// calcProteinCalc
// ══════════════════════════════════════════════════════════════════════════
describe('calcProteinCalc', () => {
  it('lose goal: 1.6 g/kg × 70kg = 112g', () => {
    setInput('cp-weight', 70);
    setInput('cp-goal', 'lose');
    calcProteinCalc();
    const out = getOutput('protein-result');
    expect(out).toContain('112');
  });

  it('gain goal: 2.0 g/kg × 80kg = 160g', () => {
    setInput('cp-weight', 80);
    setInput('cp-goal', 'gain');
    calcProteinCalc();
    const out = getOutput('protein-result');
    expect(out).toContain('160');
  });

  it('recover goal: 2.2 g/kg × 75kg = 165g', () => {
    setInput('cp-weight', 75);
    setInput('cp-goal', 'recover');
    calcProteinCalc();
    const out = getOutput('protein-result');
    expect(out).toContain('165');
  });

  it('shows alert when weight is empty', () => {
    setInput('cp-weight', '');
    calcProteinCalc();
    expect(window.alert).toHaveBeenCalled();
  });
});

// ══════════════════════════════════════════════════════════════════════════
// renderNorms — returns HTML string
// ══════════════════════════════════════════════════════════════════════════
describe('renderNorms', () => {
  it('returns a non-empty HTML string', () => {
    const html = renderNorms();
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(100);
  });

  it('contains all 5 norms: fiber, sugar, salt, saturated fat, trans fat', () => {
    const html = renderNorms();
    expect(html).toContain('Клетчатка');
    expect(html).toContain('Добавленный сахар');
    expect(html).toContain('Соль');
    expect(html).toContain('Насыщенные жиры');
    expect(html).toContain('Трансжиры');
  });

  it('contains WHO/AHA citation references', () => {
    const html = renderNorms();
    expect(html).toContain('ВОЗ');
  });
});
