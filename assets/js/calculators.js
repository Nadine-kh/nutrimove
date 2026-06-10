/* ── КБЖУ (Mifflin-St Jeor) ── */
function calcKBZHU() {
  const age = +document.getElementById('c-age').value;
  const gender = document.getElementById('c-gender').value;
  const height = +document.getElementById('c-height').value;
  const weight = +document.getElementById('c-weight').value;
  const activity = +document.getElementById('c-activity').value;
  const goal = document.getElementById('c-goal').value;

  if (!age || !height || !weight) { alert('Заполните все поля'); return; }

  let bmr = gender === 'female'
    ? 10 * weight + 6.25 * height - 5 * age - 161
    : 10 * weight + 6.25 * height - 5 * age + 5;

  const tdee = Math.round(bmr * activity);
  const goalAdj = { lose: -500, 'lose-fast': -750, maintain: 0, gain: 400, 'gain-fast': 600 };
  const kcal = Math.max(1200, tdee + (goalAdj[goal] || 0));

  const protein = Math.round(weight * (goal === 'gain' || goal === 'gain-fast' ? 2.0 : goal === 'lose' || goal === 'lose-fast' ? 1.8 : 1.4));
  const fat = Math.round(kcal * 0.27 / 9);
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);

  document.getElementById('calc-result').innerHTML = `
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
      <div class="chip chip-sage"><span class="chip-value">${kcal}</span>ккал</div>
      <div class="chip chip-ocean"><span class="chip-value">${protein}</span>г белок</div>
      <div class="chip chip-sunshine"><span class="chip-value">${fat}</span>г жиры</div>
      <div class="chip chip-accent"><span class="chip-value">${carbs}</span>г углеводы</div>
    </div>
    <p style="margin-top:0.75rem;font-size:13px;color:var(--warm-gray);">БМР: ${Math.round(bmr)} ккал · ТДЕЕ: ${tdee} ккал · Формула Миффлина-Сан Жеора</p>
  `;
}

/* ── Вода ── */
function calcWaterCalc() {
  const weight = +document.getElementById('cw-weight').value;
  const activity = document.getElementById('cw-activity').value;
  if (!weight) { alert('Укажите вес'); return; }
  const base = weight * 30;
  const adj = { low: 0, medium: 300, high: 600, very_high: 900 };
  const ml = Math.round((base + (adj[activity] || 0)) / 50) * 50;
  const liters = (ml / 1000).toFixed(1);
  const glasses = Math.round(ml / 250);
  document.getElementById('water-result').innerHTML = `
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
      <div class="chip chip-ocean"><span class="chip-value">${liters}</span>литра</div>
      <div class="chip chip-sage"><span class="chip-value">${glasses}</span>стаканов</div>
    </div>
    <p style="font-size:13px;color:var(--warm-gray);margin-top:0.5rem;">Из расчёта 30 мл/кг + поправка на активность. EFSA 2010.</p>
  `;
}

/* ── ИМТ + талия ── */
function calcBMI() {
  const weight = +document.getElementById('cb-weight').value;
  const height = +document.getElementById('cb-height').value;
  const gender = document.getElementById('cb-gender').value;
  const waist = +document.getElementById('cb-waist').value;
  if (!weight || !height) { alert('Заполните поля'); return; }
  const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
  let cat, color;
  if (bmi < 18.5) { cat = 'Дефицит массы'; color = 'chip-ocean'; }
  else if (bmi < 25) { cat = 'Норма'; color = 'chip-sage'; }
  else if (bmi < 30) { cat = 'Избыточный вес'; color = 'chip-sunshine'; }
  else { cat = 'Ожирение'; color = 'chip-berry'; }

  let waistHTML = '';
  if (waist) {
    const risk1 = gender === 'female' ? 80 : 94;
    const risk2 = gender === 'female' ? 88 : 102;
    let waistRisk, wColor;
    if (waist < risk1) { waistRisk = 'Норма'; wColor = 'chip-sage'; }
    else if (waist < risk2) { waistRisk = 'Повышенный риск'; wColor = 'chip-sunshine'; }
    else { waistRisk = 'Высокий риск'; wColor = 'chip-berry'; }
    waistHTML = `<div class="chip ${wColor}"><span class="chip-value">${waist}</span>см талия · ${waistRisk}</div>`;
  }

  document.getElementById('bmi-result').innerHTML = `
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
      <div class="chip ${color}"><span class="chip-value">${bmi}</span>${cat}</div>
      ${waistHTML}
    </div>
    <p style="font-size:13px;color:var(--warm-gray);margin-top:0.5rem;">ВОЗ классификация ИМТ. Риск по окружности талии: ж>80/88 см, м>94/102 см.</p>
  `;
}

/* ── Белок ── */
function calcProteinCalc() {
  const weight = +document.getElementById('cp-weight').value;
  const goal = document.getElementById('cp-goal').value;
  if (!weight) { alert('Укажите вес'); return; }
  const coeff = { lose: 1.6, gain: 2.0, health: 1.2, sport: 1.8, recover: 2.2 };
  const k = coeff[goal] || 1.4;
  const g = Math.round(weight * k);
  document.getElementById('protein-result').innerHTML = `
    <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
      <div class="chip chip-ocean"><span class="chip-value">${g}</span>г/день</div>
      <div class="chip chip-sage"><span class="chip-value">${k}</span>г/кг веса</div>
    </div>
    <p style="font-size:13px;color:var(--warm-gray);margin-top:0.5rem;">Рекомендации ВОЗ/AHA. При болезнях почек — не более 0.8 г/кг.</p>
  `;
}

/* ── Нормы (клетчатка/сахар/соль) ── */
function renderNorms() {
  const norms = [
    { name: 'Клетчатка', rec: '25–38 г/день', who: 'ВОЗ: ≥25 г', good: '≥25 г', ok: '15–25 г', bad: '<15 г', icon: '🌾' },
    { name: 'Добавленный сахар', rec: '<25 г/день (ж) / <36 г/день (м)', who: 'ВОЗ: <10% от калорий', good: '<25 г', ok: '25–50 г', bad: '>50 г', icon: '🍬' },
    { name: 'Соль (натрий)', rec: '<5 г/день (2 г натрия)', who: 'ВОЗ: <5 г соли', good: '<3 г', ok: '3–5 г', bad: '>5 г', icon: '🧂' },
    { name: 'Насыщенные жиры', rec: '<10% от калорий (~20–22 г)', who: 'AHA: <7% от ккал', good: '<7% ккал', ok: '7–10%', bad: '>10%', icon: '🧈' },
    { name: 'Трансжиры', rec: '<1% от калорий', who: 'ВОЗ: исключить', good: '0', ok: '<0.5 г', bad: '>1 г', icon: '⛔' },
  ];
  return `<div class="grid-2">` + norms.map(n => `
    <div class="card" style="padding:1rem;">
      <div style="font-size:1.5rem;margin-bottom:0.4rem;">${n.icon}</div>
      <h4 style="font-size:14px;margin-bottom:0.3rem;">${n.name}</h4>
      <p style="font-size:13px;margin-bottom:0.5rem;">${n.rec}</p>
      <div>
        <span class="badge badge-good">✓ ${n.good}</span>
        <span class="badge badge-ok" style="margin:0 4px;">~ ${n.ok}</span>
        <span class="badge badge-bad">✗ ${n.bad}</span>
      </div>
      <div><span class="cite">${n.who}</span></div>
    </div>
  `).join('') + `</div>`;
}
