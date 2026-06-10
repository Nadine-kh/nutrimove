'use strict';
/* ═══════════════════════════════════════════════════════
   guide.js — NutriMove Guide renderer
   All section render functions + navigation + search
   ═══════════════════════════════════════════════════════ */

/* ─────────────── DATA ─────────────── */

const diseases = [
  { id:'diabetes',    icon:'🩸', name:'Диабет 2 типа',       tag:'diabetes',
    allow:['Овощи','Бобовые','Цельнозерновые','Нежирный белок','Оливковое масло','Ягоды'],
    avoid:['Белый сахар','Белый хлеб','Сладкая газировка','Фастфуд','Картофельное пюре'],
    tips:['ГИ < 55 для основных продуктов','5–6 небольших приёмов в день','Клетчатка 25–38 г/день снижает пик глюкозы','Уксус перед едой снижает ГИ блюда'],
    cite:'ADA Standards of Care 2025' },
  { id:'hypertension',icon:'❤️', name:'Гипертония',           tag:'heart',
    allow:['Зелёные овощи','Ягоды','Орехи','Рыба','Молочное (нежирное)','Бобовые','Авокадо','Свёкла'],
    avoid:['Соль >3 г/день','Колбасы/консервы','Алкоголь','Кофе >3 чашки','Маринованное'],
    tips:['DASH-диета снижает АД на 8–14 мм рт.ст.','Калий 4700 мг/день (банан, картофель)','Магний 400 мг/день снижает АД на 3–4 мм'],
    cite:'Appel LJ et al., NEJM 1997; AHA 2026' },
  { id:'cvd',         icon:'🫀', name:'ССЗ',                   tag:'heart',
    allow:['Жирная рыба 2–3×/нед','EVOO','Орехи','Ягоды','Тёмный шоколад 70%','Бобовые','Цельные крупы'],
    avoid:['Трансжиры','Насыщ. жиры >7%','Переработанное мясо','Натрий >2300 мг','Рафинированные углеводы'],
    tips:['Омега-3 EPA+DHA 1 г/день снижает ТГ на 30–40%','Средиземноморская диета −30% ССЗ (PREDIMED 2018)','Растворимая клетчатка снижает LDL'],
    cite:'AHA Dietary Guidance 2026; Estruch R et al., NEJM 2018' },
  { id:'gi',          icon:'🫃', name:'ЖКТ (гастрит, СРК)',    tag:'',
    allow:['Варёные/тушёные овощи','Нежирный белок','Каши','Кефир','Отварная рыба','Кисель'],
    avoid:['Жареное','Острое','Кофе натощак','Алкоголь','Газировка','Сырые овощи при обострении'],
    tips:['Low-FODMAP при СРК: исключить лук, чеснок, лактозу, пшеницу','Дробное питание 5–6 раз','Не ложиться 2 ч после еды'],
    cite:'Gibson PR & Shepherd SJ, Am J Gastroenterol 2010' },
  { id:'kidney',      icon:'🫘', name:'Болезни почек',          tag:'',
    allow:['Рис','Белый хлеб','Яичный белок','Капуста','Яблоки','Черника','Огурцы'],
    avoid:['Много белка (>0.8 г/кг при ХПН)','Натрий >2 г/день','Калий (при гиперкалиемии)','Фосфор (Cola, молоко)'],
    tips:['Белок 0.6–0.8 г/кг при ХПН 3–5 ст.','Следить за фосфором и калием','Объём жидкости по назначению врача'],
    cite:'KDIGO Clinical Practice Guidelines 2024' },
  { id:'thyroid',     icon:'🦋', name:'Щитовидная железа',      tag:'',
    allow:['Морепродукты','Яйца','Нежирное мясо','Орехи','Умеренно — зелёные овощи'],
    avoid:['Сырая капуста в больших кол-вах','Соя при приёме L-тироксина','Много клетчатки за 4 ч до лекарства'],
    tips:['Йод 150 мкг/день','Селен 55–200 мкг/день (1–2 бразильских ореха)','L-тироксин натощак, за 30–60 мин до еды'],
    cite:'ETA Guidelines 2023' },
  { id:'gout',        icon:'🦶', name:'Подагра',                tag:'',
    allow:['Вишня, ягоды','Молочные продукты','Яйца','Умеренно — кофе','Вода 2–3 л/день','Овощи'],
    avoid:['Субпродукты (печень, почки)','Анчоусы, сардины','Алкоголь (особенно пиво)','Фруктоза из газировки','Красное мясо'],
    tips:['Вишня снижает риск приступов на 35%','Целевая МК < 6 мг/дл','Вода 2–3 л/день для выведения уратов'],
    cite:'Choi HK et al., NEJM 2004; ACR Guidelines 2020' },
  { id:'osteo',       icon:'🦴', name:'Остеопороз',             tag:'',
    allow:['Молочные продукты','Сардины с костями','Тёмная зелень','Тофу (с Ca)','Яйца (желток)','Миндаль'],
    avoid:['Алкоголь >2 порции/день','Кофе >2 чашки','Избыток натрия','Очень низкокалорийные диеты'],
    tips:['Кальций 1000–1200 мг/день','Витамин D 800–2000 МЕ/день','Силовые упражнения 2–3×/нед — строят кость'],
    cite:'NOF Guidelines 2023; EFSA 2015' },
  { id:'ibd',         icon:'🌀', name:'ВЗК (Крона, НЯК)',        tag:'',
    allow:['Жирная рыба (омега-3)','Пробиотики (ремиссия)','Легко усваиваемый белок','Витамин D','Железо при анемии'],
    avoid:['При обострении: жареное, острое, грубая клетчатка','НПВП без назначения','Алкоголь'],
    tips:['В ремиссии — расширять рацион постепенно','Омега-3 снижают воспаление','Следить за B12, D, железом, цинком'],
    cite:'ECCO Guidelines 2021' },
  { id:'nafld',       icon:'🟤', name:'Жировой гепатоз',         tag:'',
    allow:['Кофе 2–3 чашки/день','Оливковое масло','Рыба','Овощи','Орехи','Бобовые'],
    avoid:['Фруктоза (газировка, соки)','Алкоголь','Насыщенные жиры','Трансжиры','Рафинированные углеводы'],
    tips:['Снижение веса на 7–10% снижает жир в печени на ~40%','Кофе защищает гепатоциты','Средиземноморская диета эффективна'],
    cite:'EASL Clinical Practice Guidelines 2016' },
  { id:'anemia',      icon:'🩹', name:'Анемия',                  tag:'',
    allow:['Красное мясо','Говяжья печень','Бобовые + витамин C','Тёмная зелень','Тыквенные семечки','Свёкла'],
    avoid:['Чай/кофе за 1 ч до/после еды','Кальций одновременно с железом','Голая растительная диета без добавок'],
    tips:['Гемовое железо (мясо) усваивается 15–35% vs негемовое (растения) 2–20%','Витамин C повышает усвоение в 2–3 раза','При B12-анемии — добавка B12'],
    cite:'WHO Iron Deficiency Anaemia 2001; Hurrell 2010' },
  { id:'pregnancy',   icon:'🤰', name:'Беременность',            tag:'pregnancy',
    allow:['Фолат 400–600 мкг/день','Йод 220–290 мкг/день','DHA 200–300 мг/день','Железо 27 мг/день','Кальций 1000 мг/день'],
    avoid:['Сырая рыба (суши)','Непастеризованные сыры','Алкоголь','Кофеин >200 мг/день','Рыба с ртутью (тунец, меч-рыба)'],
    tips:['Фолиевая кислота — за 3 мес до зачатия','Омега-3 для нейроразвития мозга','Дробное питание при токсикозе первого триместра'],
    cite:'WHO 2016; ACOG Guidelines 2023; NIH ODS' }
];

const myths = [
  { myth:'Белок разрушает почки у здоровых людей',
    fact:'У людей без заболеваний почек высокобелковые диеты (1.6–2.2 г/кг) безопасны и не влияют на функцию почек.',
    cite:'Devries MC et al., J Nutr 2018' },
  { myth:'После 18:00 нельзя есть — всё превращается в жир',
    fact:'Важен общий суточный калораж, а не время приёма пищи. Ночные углеводы при нормальном TDEE не откладываются.',
    cite:'Kinsey AW & Ormsbee MJ, Nutrients 2015' },
  { myth:'Завтрак — самый важный приём пищи, его нельзя пропускать',
    fact:'Метаанализ BMJ (2019, n=300+) показал: пропуск завтрака не ведёт к набору веса у здоровых взрослых.',
    cite:'Sievert K et al., BMJ 2019' },
  { myth:'Яичные желтки вредны из-за холестерина',
    fact:'Диетарный холестерин слабо влияет на уровень LDL. Яйца повышают «хороший» HDL и не увеличивают риск ССЗ у здоровых.',
    cite:'Blesso CN & Fernandez ML, Nutrients 2018' },
  { myth:'Детокс-диеты и соки «очищают» организм',
    fact:'Печень и почки — постоянные детокс-органы. Нет клинических данных, что соки ускоряют выведение токсинов.',
    cite:'Klein AV, Kiat H — J Hum Nutr Diet 2015' },
  { myth:'Соль — белая смерть, её нужно полностью исключить',
    fact:'Натрий необходим для жизни: нервная и мышечная функция. Вреден только избыток (>5 г соли/день). 3–5 г — безопасно.',
    cite:'WHO Global Action Plan 2013–2020' },
  { myth:'Молоко вымывает кальций из костей',
    fact:'Молочные продукты — главный источник усвояемого кальция. 2–3 порции/день не подкисляют кровь значимо.',
    cite:'Weaver CM, Am J Clin Nutr 2014' },
  { myth:'Глютен вреден для всех людей',
    fact:'Целиакия — около 1% населения. Для остальных глютен не вреден. Безглютеновые продукты часто содержат больше сахара.',
    cite:'Lebwohl B et al., BMJ 2017' },
  { myth:'Сахар «кормит» раковые клетки и вызывает рак',
    fact:'Все клетки тела используют глюкозу. Исключение сахара не «голодает» опухоль. Важен общий гликемический контроль.',
    cite:'National Cancer Institute, NIH 2023' },
  { myth:'Упражнения на пресс сжигают жир именно на животе',
    fact:'Локальное жиросжигание невозможно. Жир расходуется равномерно по телу при общем дефиците калорий.',
    cite:'Ramírez-Campillo R et al., J Strength Cond Res 2013' }
];

const sourcesData = [
  { num:1, org:'ВОЗ (WHO)',                  title:'Healthy diet fact sheet',                                       domain:'who.int',               url:'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
  { num:2, org:'USDA + HHS',                 title:'Dietary Guidelines for Americans 2025–2030',                    domain:'dietaryguidelines.gov',  url:'https://www.dietaryguidelines.gov' },
  { num:3, org:'American Heart Association', title:'Dietary Guidance for Cardiovascular Health, Circulation 2026',  domain:'ahajournals.org',        url:'https://www.ahajournals.org' },
  { num:4, org:'Harvard T.H. Chan School',   title:'Healthy Eating Plate & The Nutrition Source',                   domain:'hsph.harvard.edu',       url:'https://www.hsph.harvard.edu/nutritionsource/healthy-eating-plate' },
  { num:5, org:'EFSA',                       title:'Dietary Reference Values for Europe (2024)',                    domain:'efsa.europa.eu',         url:'https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values' },
  { num:6, org:'American Diabetes Assoc.',   title:'Standards of Medical Care in Diabetes 2025',                    domain:'diabetesjournals.org',   url:'https://diabetesjournals.org/care' },
  { num:7, org:'NIH Office of Dietary Supplements', title:'Dietary Supplements Fact Sheets',                       domain:'ods.od.nih.gov',         url:'https://ods.od.nih.gov/factsheets/list-all' },
  { num:8, org:'Mifflin MD et al.',          title:'A new predictive equation for resting energy expenditure (1990)',domain:'Am J Clin Nutr, 1990',   url:'https://pubmed.ncbi.nlm.nih.gov/2305711' },
  { num:9, org:'Estruch R et al.',           title:'Primary Prevention of CVD with a Mediterranean Diet (NEJM)',    domain:'NEJM, 2018',             url:'https://www.nejm.org/doi/10.1056/NEJMoa1800389' },
  { num:10,org:'Morris MC et al.',           title:'MIND diet and reduced incidence of Alzheimer\'s disease',        domain:"Alzheimer's & Dementia, 2015", url:'https://www.alzheimersanddementia.com' }
];

const lessonsData = [
  { day:1, title:'Что такое калория?',        page:'macros'   },
  { day:2, title:'Белок — строительный блок', page:'macros'   },
  { day:3, title:'Углеводы и сахар',          page:'macros'   },
  { day:4, title:'Жиры: друг или враг',       page:'macros'   },
  { day:5, title:'Витамины и минералы',       page:'micro'    },
  { day:6, title:'Здоровая тарелка',          page:'plate'    },
  { day:7, title:'Вода и гидратация',         page:'hydration'}
];

const microRef = [
  { name:'Витамин A',   norm:'700–900 мкг', src:'Печень, морковь, тыква, яйца',             fn:'Зрение, иммунитет, кожа' },
  { name:'Витамин C',   norm:'75–90 мг',    src:'Перец, цитрусы, киви, клубника',           fn:'Антиоксидант, иммунитет, коллаген' },
  { name:'Витамин D',   norm:'600–800 МЕ',  src:'Жирная рыба, яйца, солнечный свет',        fn:'Кальций, иммунитет, кости, мышцы' },
  { name:'Витамин E',   norm:'15 мг',       src:'Масло зародышей пшеницы, орехи, семена',   fn:'Антиоксидант, мембраны клеток' },
  { name:'Витамин K',   norm:'90–120 мкг',  src:'Капуста кале, шпинат, брокколи',           fn:'Свёртывание крови, кости' },
  { name:'Витамин B12', norm:'2.4 мкг',     src:'Мясо, рыба, яйца, молочное',               fn:'Нервная система, кроветворение' },
  { name:'Фолат (B9)',  norm:'400 мкг',     src:'Чечевица, спаржа, зелень, обогащ. злаки',  fn:'ДНК, деление клеток, беременность' },
  { name:'Железо',      norm:'8–18 мг',     src:'Говядина, чечевица, тофу, тыквенные семечки', fn:'Перенос кислорода, энергия' },
  { name:'Кальций',     norm:'1000–1200 мг',src:'Молочное, сардины, тёмная зелень, тофу',   fn:'Кости, зубы, нервы, мышцы' },
  { name:'Магний',      norm:'310–420 мг',  src:'Орехи, семена, цельные злаки, тёмный шоколад', fn:'300+ ферментных реакций, сон' },
  { name:'Цинк',        norm:'8–11 мг',     src:'Устрицы, говядина, тыквенные семечки, нут', fn:'Иммунитет, заживление, вкус' },
  { name:'Йод',         norm:'150 мкг',     src:'Морская рыба, водоросли, йодированная соль', fn:'Щитовидная железа, метаболизм' }
];

/* ─────────────── HELPERS ─────────────── */

function switchTab(wrapperId, idx) {
  const w = document.getElementById(wrapperId);
  if (!w) return;
  w.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', i===idx));
  // panes may be direct children of wrapper, or in a .tabs-body child
  const body = w.querySelector('.tabs-body') || w;
  body.querySelectorAll(':scope > .tab-pane').forEach((p,i) => p.classList.toggle('active', i===idx));
}

function tagsHTML(list, cls) {
  return list.map(t => `<span class="tag ${cls}">${t}</span>`).join('');
}

/* ─────────────── NAVIGATION ─────────────── */

let _currentPage = 'home';
const _rendered  = {};

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.bnav-item').forEach(n => n.classList.remove('active'));

  // Support both "page-{id}" and "{id}" element naming
  const pg = document.getElementById('page-' + id) || document.getElementById(id);
  if (pg) pg.classList.add('active');

  document.querySelectorAll(`[data-page="${id}"]`).forEach(n => n.classList.add('active'));

  _currentPage = id;
  updateBookmarkBtn(id);

  if (!_rendered[id]) {
    _rendered[id] = true;
    const fn = window['render_' + id];
    if (fn) fn();
  }

  // close mobile sidebar
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sidebar-overlay');
  if (sb)  sb.classList.remove('open');
  if (ov)  ov.classList.remove('open');
  window.scrollTo(0, 0);
}

function updateBookmarkBtn(id) {
  // Support both "bm-btn" and "bm-toggle" button ids
  const btn = document.getElementById('bm-toggle') || document.getElementById('bm-btn');
  if (!btn) return;
  const bm = isBookmarked(id);
  btn.textContent = bm ? '⭐' : '☆';
  btn.classList.toggle('active', bm);
  btn.title = bm ? 'Убрать из избранного' : 'Добавить в избранное';
}

/* ─────────────── SIDEBAR PROFILE ─────────────── */

function renderSidebarProfile() {
  const p = getProfile();
  const kcal = calcCalories(p);
  const prot = calcProtein(p);
  const goalNames = { lose:'Похудение', gain:'Набор мышц', health:'Здоровье', energy:'Энергия', recover:'Восстановление' };
  // Support both "sidebar-profile-data" and "sidebar-profile" element ids
  const el = document.getElementById('sidebar-profile-data') || document.getElementById('sidebar-profile');
  if (!el) return;
  el.innerHTML = `
    <div class="sp-inner">
      <div class="sp-avatar">🌿</div>
      <div>
        <div class="sp-name">${p.name || 'Пользователь'}</div>
        <div class="sp-stat">${goalNames[p.goal]||'Здоровье'} · ${kcal} ккал</div>
      </div>
    </div>`;
}

/* ─────────────── SEARCH ─────────────── */

function initSearch() {
  const inp = document.getElementById('search-input');
  const dd  = document.getElementById('search-dropdown') || document.getElementById('search-dd');
  if (!inp || !dd) return;

  inp.addEventListener('input', () => {
    const q = inp.value.trim();
    if (q.length < 2) { dd.classList.remove('open'); return; }
    const results = searchFood(q);
    if (!results.length) { dd.classList.remove('open'); return; }
    dd.innerHTML = results.map(f => `
      <div class="search-item" onclick="showFoodPopup(${JSON.stringify(f).replace(/"/g,'&quot;')})">
        <span><span class="si-name">${f[0]}</span><br><span class="si-cat">${f[1]}</span></span>
        <span class="si-kcal">${f[2]} ккал</span>
      </div>`).join('');
    dd.classList.add('open');
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrap')) dd.classList.remove('open');
  });
}

function showFoodPopup(f) {
  document.getElementById('search-input').value = '';
  const _dd = document.getElementById('search-dropdown') || document.getElementById('search-dd');
  if (_dd) _dd.classList.remove('open');
  const ov = document.createElement('div');
  ov.className = 'food-popup-overlay';
  ov.innerHTML = `
    <div class="food-popup">
      <button class="popup-close" onclick="this.closest('.food-popup-overlay').remove()">✕</button>
      <h3>${f[0]}</h3>
      <p class="fp-cat">${f[1]}  ·  на 100 г продукта</p>
      <div class="fp-grid">
        <div class="fp-stat"><div class="fsv">${f[2]}</div><div class="fsl">ккал</div></div>
        <div class="fp-stat"><div class="fsv">${f[3]}</div><div class="fsl">белок</div></div>
        <div class="fp-stat"><div class="fsv">${f[4]}</div><div class="fsl">жиры</div></div>
        <div class="fp-stat"><div class="fsv">${f[5]}</div><div class="fsl">углев.</div></div>
        <div class="fp-stat"><div class="fsv">${f[6]}</div><div class="fsl">клетч.</div></div>
        <div class="fp-stat"><div class="fsv">${f[7]}</div><div class="fsl">сахар</div></div>
      </div>
      ${f[8] ? `<p class="fp-note">💡 ${f[8]}</p>` : ''}
    </div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
}

/* ═══════════════════ SECTION RENDERERS ═══════════════════ */

/* ─── HOME ─── */
window.render_home = function() {
  const p = getProfile();
  const kcal = calcCalories(p);
  const prot = calcProtein(p);
  const bmi  = (p.weight / ((p.height/100)**2)).toFixed(1);
  const goalNames = { lose:'Похудение', gain:'Набор мышц', health:'Здоровье и тонус', energy:'Больше энергии', recover:'Восстановление' };
  const lessons   = JSON.parse(localStorage.getItem('nm-lessons') || '{}');
  const doneCnt   = Object.values(lessons).filter(Boolean).length;

  document.getElementById('page-home').innerHTML = `
    <div class="section-header">
      <h2>Добро пожаловать 🌿</h2>
      <p>Персональный гид по питанию на основе рекомендаций ВОЗ, AHA, USDA и Harvard</p>
    </div>

    <div class="profile-hero">
      <div class="ph-greeting">Твой профиль</div>
      <div class="ph-title">Цель: <em>${goalNames[p.goal]||'Здоровье'}</em></div>
      <div class="ph-stats">
        <span class="ph-stat">🔥 ${kcal} ккал/день</span>
        <span class="ph-stat">🥩 ${prot} г белка</span>
        <span class="ph-stat">⚖️ ИМТ ${bmi}</span>
        <span class="ph-stat">💧 ${Math.round(p.weight*30/100)/10} л воды</span>
      </div>
    </div>

    <h3 style="margin-bottom:.75rem">📚 Программа недели <span style="font-size:13px;font-family:var(--font-sans);font-weight:400;color:var(--warm-gray);margin-left:.5rem">${doneCnt}/7 пройдено</span></h3>
    <div class="lesson-grid" id="lesson-grid"></div>

    <h3 style="margin:1.5rem 0 .75rem">⚡ Быстрые инструменты</h3>
    <div class="tool-grid">
      <div class="tool-card" onclick="showPage('calc')"><div class="tc-icon">🧮</div><div class="tc-label">Рассчитать КБЖУ</div></div>
      <div class="tool-card" onclick="showPage('plate')"><div class="tc-icon">🍽️</div><div class="tc-label">Здоровая тарелка</div></div>
      <div class="tool-card" onclick="showPage('label')"><div class="tc-icon">🏷️</div><div class="tc-label">Анализ этикетки</div></div>
      <div class="tool-card" onclick="showPage('quiz')"><div class="tc-icon">❓</div><div class="tc-label">Проверь себя</div></div>
    </div>`;

  const grid = document.getElementById('lesson-grid');
  lessonsData.forEach(l => {
    const done = !!lessons[l.day];
    const card = document.createElement('div');
    card.className = 'lesson-card' + (done ? ' done' : '');
    card.innerHTML = `<div class="lc-day">День ${l.day}</div><div class="lc-title">${l.title}</div><span class="lc-check">${done ? '✅' : '○'}</span>`;
    card.onclick = () => {
      const ls = JSON.parse(localStorage.getItem('nm-lessons') || '{}');
      ls[l.day] = true;
      localStorage.setItem('nm-lessons', JSON.stringify(ls));
      showPage(l.page);
    };
    grid.appendChild(card);
  });
};

/* ─── MACROS ─── */
window.render_macros = function() {
  document.getElementById('page-macros').innerHTML = `
    <div class="section-header">
      <h2>БЖУ и калории</h2>
      <p>Что такое макронутриенты и как правильно рассчитать суточную норму</p>
    </div>

    <h3>Что такое калория?</h3>
    <p>Калория (ккал) — единица энергии. 1 ккал = 4.184 кДж. Организм получает энергию из трёх макронутриентов и алкоголя. Базальный метаболизм (BMR) — расход энергии в покое; TDEE (total daily energy expenditure) — полные суточные расходы с учётом активности.</p>
    <p><strong>Формула Миффлина–Сан Жеора (1990)</strong> — самая точная для расчёта BMR:</p>
    <div class="info-box ib-ocean"><span class="ib-icon">🧮</span><p><strong>Муж:</strong> 10×вес(кг) + 6.25×рост(см) − 5×возраст + 5<br><strong>Жен:</strong> 10×вес(кг) + 6.25×рост(см) − 5×возраст − 161<br><strong>TDEE</strong> = BMR × коэффициент активности</p></div>
    <span class="cite">USDA Dietary Guidelines 2025</span>
    <span class="cite">Mifflin MD et al., Am J Clin Nutr 1990</span>

    <div class="macro-cards" style="margin-top:1.5rem">
      <div class="macro-card mc-berry">
        <div class="mc-num">4</div>
        <div class="mc-name">Белок</div>
        <p>ккал/г · 10–35% калорий</p>
      </div>
      <div class="macro-card mc-sun">
        <div class="mc-num">4</div>
        <div class="mc-name">Углеводы</div>
        <p>ккал/г · 45–65% калорий</p>
      </div>
      <div class="macro-card mc-ocean">
        <div class="mc-num">9</div>
        <div class="mc-name">Жиры</div>
        <p>ккал/г · 20–35% калорий</p>
      </div>
    </div>

    <hr>
    <h3>Белок</h3>
    <p>Белок — строительный материал мышц, ферментов, гормонов и антител. Состоит из 20 аминокислот, 9 из которых незаменимы (BCAA + лизин, метионин и др.).</p>
    <p><strong>Нормы:</strong> ВОЗ минимум — 0.8 г/кг · активные люди — 1.2–1.6 г/кг · спортсмены — 1.6–2.2 г/кг</p>
    <p><strong>Лучшие источники:</strong></p>
    <div class="tags-row">
      ${tagsHTML(['Куриная грудка','Яйца','Греческий йогурт','Тунец','Лосось','Творог 0%','Чечевица','Нут','Тофу','Эдамаме','Киноа'],'tag-green')}
    </div>
    <span class="cite">WHO Protein Requirements 2007</span>

    <hr>
    <h3>Углеводы</h3>
    <p>Основной источник энергии для мозга и мышц. Делятся на <strong>простые</strong> (быстрые, высокий ГИ) и <strong>сложные</strong> (медленные, низкий ГИ).</p>
    <p><strong>Гликемический индекс (ГИ)</strong> показывает скорость подъёма глюкозы крови относительно чистой глюкозы (100). Предпочитайте ГИ &lt; 55.</p>
    <p><strong>Клетчатка</strong> — неусвояемые углеводы. Растворимая (овёс, бобовые) снижает холестерин. Нерастворимая (цельные злаки) улучшает перистальтику. Норма: 25–38 г/день.</p>
    <div class="info-box ib-sun"><span class="ib-icon">⚠️</span><p>Добавленный сахар: ВОЗ рекомендует &lt;10% от суточных калорий (&lt;50 г), идеально &lt;5% (&lt;25 г).</p></div>
    <span class="cite">AHA 2026</span><span class="cite">WHO 2015</span>

    <hr>
    <h3>Жиры</h3>
    <p>Жиры необходимы для усвоения витаминов A, D, E, K, синтеза гормонов и защиты органов. Качество важнее количества.</p>
    <div class="grid-3" style="margin:1rem 0">
      <div class="card card-sm">
        <div class="card-icon ci-sage">✅</div>
        <h4>Ненасыщенные</h4>
        <p style="font-size:13px">EVOO, авокадо, орехи, жирная рыба (омега-3)</p>
      </div>
      <div class="card card-sm">
        <div class="card-icon ci-sunshine">⚠️</div>
        <h4>Насыщенные</h4>
        <p style="font-size:13px">Мясо, сыр, кокос — &lt;7% от ккал (AHA)</p>
      </div>
      <div class="card card-sm">
        <div class="card-icon ci-berry">❌</div>
        <h4>Трансжиры</h4>
        <p style="font-size:13px">Маргарин, фастфуд — исключить полностью (ВОЗ)</p>
      </div>
    </div>
    <span class="cite">AHA Dietary Guidance 2026</span>

    <hr>
    <h3>🧮 Калькулятор КБЖУ</h3>
    <div class="card" style="margin-top:1rem">
      <div class="input-row">
        <div class="form-group"><label class="form-label">Возраст</label><input class="form-input" id="mc-age" type="number" min="10" max="100" placeholder="лет"></div>
        <div class="form-group"><label class="form-label">Пол</label>
          <select class="form-input form-select" id="mc-sex">
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
          </select>
        </div>
      </div>
      <div class="input-row">
        <div class="form-group"><label class="form-label">Рост (см)</label><input class="form-input" id="mc-h" type="number" min="140" max="220" placeholder="см"></div>
        <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="mc-w" type="number" min="30" max="300" placeholder="кг"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><label class="form-label">Активность</label>
          <select class="form-input form-select" id="mc-act">
            <option value="1.2">Сидячий образ жизни</option>
            <option value="1.375">Слегка активен (1–2×/нед)</option>
            <option value="1.55" selected>Умеренно активен (3–4×/нед)</option>
            <option value="1.725">Очень активен (5–6×/нед)</option>
            <option value="1.9">Спортсмен</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Цель</label>
          <select class="form-input form-select" id="mc-goal">
            <option value="lose">Похудение (−500 ккал)</option>
            <option value="maintain" selected>Поддержание</option>
            <option value="gain">Набор мышц (+400 ккал)</option>
          </select>
        </div>
      </div>
      <button class="btn btn-primary" onclick="calcMacrosPage()">Рассчитать</button>
      <div id="macros-result"></div>
    </div>`;
};

window.calcMacrosPage = function() {
  const age  = +document.getElementById('mc-age').value;
  const sex  = document.getElementById('mc-sex').value;
  const h    = +document.getElementById('mc-h').value;
  const w    = +document.getElementById('mc-w').value;
  const act  = +document.getElementById('mc-act').value;
  const goal = document.getElementById('mc-goal').value;
  if (!age||!h||!w) { alert('Заполните все поля'); return; }
  const bmr  = sex==='female' ? 10*w+6.25*h-5*age-161 : 10*w+6.25*h-5*age+5;
  const tdee = Math.round(bmr * act);
  const adj  = {lose:-500, maintain:0, gain:400}[goal]||0;
  const kcal = Math.max(1200, tdee+adj);
  const prot = Math.round(w * (goal==='gain'?2.0:goal==='lose'?1.8:1.4));
  const fat  = Math.round(kcal*0.27/9);
  const carb = Math.round((kcal-prot*4-fat*9)/4);
  document.getElementById('macros-result').innerHTML = `
    <div class="chips-row">
      <div class="chip chip-sage"><span class="chip-val">${kcal}</span>ккал</div>
      <div class="chip chip-berry"><span class="chip-val">${prot}г</span>белок</div>
      <div class="chip chip-ocean"><span class="chip-val">${fat}г</span>жиры</div>
      <div class="chip chip-sunshine"><span class="chip-val">${carb}г</span>углев.</div>
    </div>
    <p style="margin-top:.75rem;font-size:13px;color:var(--warm-gray)">BMR: ${Math.round(bmr)} · TDEE: ${tdee} · Формула Миффлина–Сан Жеора</p>`;
};

/* ─── MICRO ─── */
window.render_micro = function() {
  const vals = [
    {label:'Белок',    v:75}, {label:'Клетчатка', v:62},
    {label:'Витамин C',v:88}, {label:'Железо',    v:55},
    {label:'Кальций',  v:80}, {label:'Омега-3',   v:40},
    {label:'Калий',    v:65}, {label:'Магний',     v:58}
  ];

  const cx=150,cy=150,maxR=105,n=8;
  const ang = i => -Math.PI/2 + i*(2*Math.PI/n);
  const pt  = (i,frac) => ({ x: cx+maxR*frac*Math.cos(ang(i)), y: cy+maxR*frac*Math.sin(ang(i)) });

  function polyPts(frac) {
    return Array.from({length:n},(_,i)=>{const p=pt(i,frac);return `${p.x.toFixed(1)},${p.y.toFixed(1)}`}).join(' ');
  }

  let svgBg='',svgAxes='',svgData='',svgDots='',svgLabels='';
  [.25,.5,.75,1].forEach(f=>{
    svgBg+=`<polygon points="${polyPts(f)}" fill="none" stroke="var(--cream-dark)" stroke-width="1"/>`;
  });
  for(let i=0;i<n;i++){
    const p=pt(i,1);
    svgAxes+=`<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="var(--cream-dark)" stroke-width="1"/>`;
  }
  const dataPts=vals.map((v,i)=>{const p=pt(i,v.v/100);return`${p.x.toFixed(1)},${p.y.toFixed(1)}`}).join(' ');
  svgData=`<polygon points="${dataPts}" fill="rgba(124,154,110,.25)" stroke="var(--sage)" stroke-width="2"/>`;
  vals.forEach((v,i)=>{
    const p=pt(i,v.v/100);
    svgDots+=`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--sage)"/>`;
    const lp=pt(i,1.28);
    const anchor=lp.x<cx-8?'end':lp.x>cx+8?'start':'middle';
    svgLabels+=`<text x="${lp.x.toFixed(1)}" y="${lp.y.toFixed(1)}" text-anchor="${anchor}" font-size="10" fill="var(--warm-gray)" font-family="DM Sans,sans-serif">${v.label}</text>`;
    const vp=pt(i,v.v/100-0.18);
    svgLabels+=`<text x="${vp.x.toFixed(1)}" y="${(vp.y+4).toFixed(1)}" text-anchor="middle" font-size="9" fill="var(--sage-dark)" font-weight="600">${v.v}%</text>`;
  });

  const radarSVG=`<svg viewBox="0 0 300 300" width="100%" style="max-width:280px;display:block;margin:0 auto">${svgBg}${svgAxes}${svgData}${svgDots}${svgLabels}</svg>`;

  const progressBars=vals.map(v=>{
    const cls=v.v>=80?'pb-green':v.v>=50?'pb-yellow':'pb-red';
    return`<div class="progress-wrap">
      <div class="progress-label"><span>${v.label}</span><span>${v.v}%</span></div>
      <div class="progress-bar"><div class="progress-fill ${cls}" style="width:${v.v}%"></div></div>
    </div>`;
  }).join('');

  const refCards=microRef.map(m=>`
    <div class="card card-sm">
      <h4>${m.name}</h4>
      <p style="font-size:12px;margin:.3rem 0"><strong>Норма:</strong> ${m.norm}</p>
      <p style="font-size:12px;margin:.3rem 0"><strong>Источники:</strong> ${m.src}</p>
      <p style="font-size:12px;margin:0"><strong>Функция:</strong> ${m.fn}</p>
    </div>`).join('');

  document.getElementById('page-micro').innerHTML = `
    <div class="section-header">
      <h2>Микронутриенты</h2>
      <p>Витамины и минералы — незаменимые соединения, которые не синтезирует организм в нужных количествах</p>
    </div>
    <div id="micro-tabs">
      <div class="tabs">
        <button class="tab-btn active" onclick="switchTab('micro-tabs',0)">Спектр нутриентов</button>
        <button class="tab-btn"        onclick="switchTab('micro-tabs',1)">Нормы дня</button>
        <button class="tab-btn"        onclick="switchTab('micro-tabs',2)">Справочник</button>
      </div>
      <div class="tab-pane active">${radarSVG}<p style="text-align:center;font-size:12px;color:var(--warm-gray-light);margin-top:.5rem">Пример профиля нутриентов (% от суточной нормы)</p></div>
      <div class="tab-pane">${progressBars}
        <div class="info-box ib-accent"><span class="ib-icon">💡</span><p>Красный &lt;50% — дефицит, жёлтый 50–80% — допустимо, зелёный &gt;80% — норма</p></div>
        <span class="cite">EFSA Dietary Reference Values 2024</span>
      </div>
      <div class="tab-pane"><div class="grid-2">${refCards}</div><span class="cite">NIH Office of Dietary Supplements</span></div>
    </div>`;
};

/* ─── HYDRATION ─── */
window.render_hydration = function() {
  document.getElementById('page-hydration').innerHTML = `
    <div class="section-header">
      <h2>Гидратация</h2>
      <p>Вода участвует в 100% биохимических реакций организма</p>
    </div>
    <p>Вода регулирует температуру тела, транспортирует питательные вещества, выводит токсины, смазывает суставы и поддерживает когнитивные функции. Уже <strong>1–2% обезвоживания</strong> снижает физическую производительность и концентрацию внимания. При 4% — риск теплового удара.</p>
    <div class="info-box ib-ocean"><span class="ib-icon">💧</span><p><strong>Базовая норма:</strong> 30 мл × вес (кг) / день<br>EFSA: 2 л/день (ж), 2.5 л/день (м) из всех источников</p></div>
    <span class="cite">EFSA 2010</span><span class="cite">Maughan RJ et al., Eur J Sport Sci 2016</span>

    <h3 style="margin:1.5rem 0 .75rem">💧 Калькулятор воды</h3>
    <div class="card">
      <div class="input-row">
        <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="hw-w" type="number" min="30" max="300" placeholder="кг"></div>
        <div class="form-group"><label class="form-label">Активность</label>
          <select class="form-input form-select" id="hw-act">
            <option value="0">Сидячий</option>
            <option value="300">Умеренная (3–4×/нед)</option>
            <option value="600">Высокая (5–7×/нед)</option>
            <option value="900">Очень высокая (2+ ч/день)</option>
          </select>
        </div>
      </div>
      <button class="btn btn-primary" onclick="calcWaterPage()">Рассчитать</button>
      <div id="water-result"></div>
    </div>

    <h3 style="margin:1.5rem 0 .75rem">Что считается, а что обезвоживает</h3>
    <div class="grid-2">
      <div class="card card-sm">
        <h4 style="color:var(--sage-dark);margin-bottom:.75rem">✅ Считается</h4>
        ${tagsHTML(['Вода чистая','Минеральная вода','Травяной чай','Зелёный чай','Суп / бульон','Огурец (96% воды)','Арбуз (92%)','Молоко','Кокосовая вода'],'tag-green')}
      </div>
      <div class="card card-sm">
        <h4 style="color:var(--accent);margin-bottom:.75rem">⚠️ Обезвоживает</h4>
        ${tagsHTML(['Алкоголь','Крепкий кофе 4+ чашки','Энергетики','Сладкая газировка','Спортивные напитки с кофеином'],'tag-orange')}
      </div>
    </div>

    <h3 style="margin:1.5rem 0 .75rem">Признаки обезвоживания</h3>
    <div class="grid-3">
      <div class="card card-sm"><h4>1–2%</h4><p style="font-size:13px">Жажда, снижение концентрации, головная боль</p></div>
      <div class="card card-sm"><h4>3–4%</h4><p style="font-size:13px">Усталость, снижение силы, тёмная моча</p></div>
      <div class="card card-sm"><h4>&gt;5%</h4><p style="font-size:13px">Головокружение, мышечные спазмы, риск обморока</p></div>
    </div>`;
};

window.calcWaterPage = function() {
  const w = +document.getElementById('hw-w').value;
  const a = +document.getElementById('hw-act').value;
  if (!w) { alert('Введите вес'); return; }
  const ml = Math.round((w*30+a)/50)*50;
  document.getElementById('water-result').innerHTML = `
    <div class="chips-row">
      <div class="chip chip-ocean"><span class="chip-val">${(ml/1000).toFixed(1)}</span>литра</div>
      <div class="chip chip-sage"><span class="chip-val">${Math.round(ml/250)}</span>стаканов</div>
    </div>
    <p style="font-size:13px;color:var(--warm-gray);margin-top:.5rem">Из расчёта 30 мл/кг + поправка на активность. EFSA 2010.</p>`;
};

/* ─── PLATE ─── */
window.render_plate = function() {
  // SVG: center(200,200), r=165, 4 equal quarters
  // TL=Vegetables(sage), BL=Fruits(berry), TR=Protein(ocean), BR=Grains(sunshine)
  const plateSVG = `<svg viewBox="0 0 400 400" width="100%" style="max-width:340px;display:block;margin:0 auto">
    <!-- plate shadow -->
    <circle cx="200" cy="204" r="170" fill="rgba(26,26,22,.06)"/>
    <!-- plate base -->
    <circle cx="200" cy="200" r="170" fill="#f8f4ee" stroke="var(--cream-dark)" stroke-width="1.5"/>
    <!-- TL: Vegetables 25% -->
    <path d="M200,200 L200,35 A165,165,0,0,0,35,200 Z" fill="var(--sage-pale)" stroke="#fff" stroke-width="2"/>
    <!-- BL: Fruits 25% -->
    <path d="M200,200 L35,200 A165,165,0,0,0,200,365 Z" fill="var(--berry-pale)" stroke="#fff" stroke-width="2"/>
    <!-- TR: Protein 25% -->
    <path d="M200,200 L200,35 A165,165,0,0,1,365,200 Z" fill="var(--ocean-pale)" stroke="#fff" stroke-width="2"/>
    <!-- BR: Grains 25% -->
    <path d="M200,200 L365,200 A165,165,0,0,1,200,365 Z" fill="var(--sunshine-pale)" stroke="#fff" stroke-width="2"/>
    <!-- dividers -->
    <line x1="200" y1="35" x2="200" y2="365" stroke="#fff" stroke-width="3"/>
    <line x1="35"  y1="200" x2="365" y2="200" stroke="#fff" stroke-width="3"/>
    <!-- center circle -->
    <circle cx="200" cy="200" r="42" fill="#fff" stroke="var(--cream-dark)" stroke-width="1"/>
    <text x="200" y="196" text-anchor="middle" font-size="11" fill="var(--warm-gray)" font-family="DM Sans,sans-serif" font-weight="600">Здоровая</text>
    <text x="200" y="211" text-anchor="middle" font-size="11" fill="var(--warm-gray)" font-family="DM Sans,sans-serif" font-weight="600">тарелка</text>
    <!-- labels -->
    <text x="102" y="120" text-anchor="middle" font-size="13" fill="var(--sage-dark)" font-family="DM Sans,sans-serif" font-weight="700">Овощи</text>
    <text x="102" y="137" text-anchor="middle" font-size="11" fill="var(--sage)" font-family="DM Sans,sans-serif">25%</text>
    <text x="102" y="280" text-anchor="middle" font-size="13" fill="var(--berry)" font-family="DM Sans,sans-serif" font-weight="700">Фрукты</text>
    <text x="102" y="297" text-anchor="middle" font-size="11" fill="var(--berry)" font-family="DM Sans,sans-serif">25%</text>
    <text x="298" y="120" text-anchor="middle" font-size="13" fill="var(--ocean)" font-family="DM Sans,sans-serif" font-weight="700">Белок</text>
    <text x="298" y="137" text-anchor="middle" font-size="11" fill="var(--ocean)" font-family="DM Sans,sans-serif">25%</text>
    <text x="298" y="280" text-anchor="middle" font-size="13" fill="#8a6000" font-family="DM Sans,sans-serif" font-weight="700">Крупы</text>
    <text x="298" y="297" text-anchor="middle" font-size="11" fill="var(--sunshine)" font-family="DM Sans,sans-serif">25%</text>
    <!-- border ring -->
    <circle cx="200" cy="200" r="170" fill="none" stroke="var(--cream-dark)" stroke-width="1.5"/>
    <!-- small water glass -->
    <text x="345" y="50" font-size="22">💧</text>
    <text x="345" y="68" text-anchor="middle" font-size="9" fill="var(--warm-gray)" font-family="DM Sans">вода</text>
    <!-- small oil bottle -->
    <text x="40" y="50" font-size="20">🫒</text>
    <text x="40" y="68" text-anchor="middle" font-size="9" fill="var(--warm-gray)" font-family="DM Sans">масло</text>
  </svg>`;

  document.getElementById('page-plate').innerHTML = `
    <div class="section-header">
      <h2>Здоровая тарелка</h2>
      <p>Визуальный ориентир для сбалансированного питания — каждый приём пищи</p>
    </div>
    ${plateSVG}
    <div style="margin-top:1.5rem">
      <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.6rem">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--sage-pale);border:2px solid var(--sage);flex-shrink:0;display:inline-block"></span>
        <span style="font-size:14px"><strong>Овощи (25–50%)</strong> — некрахмалистые: брокколи, шпинат, морковь, томаты, перец. Заполняйте пол-тарелки вместе с фруктами.</span>
      </div>
      <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.6rem">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--berry-pale);border:2px solid var(--berry);flex-shrink:0;display:inline-block"></span>
        <span style="font-size:14px"><strong>Фрукты (25%)</strong> — свежие или замороженные. Ограничьте соки и сухофрукты.</span>
      </div>
      <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.6rem">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--ocean-pale);border:2px solid var(--ocean);flex-shrink:0;display:inline-block"></span>
        <span style="font-size:14px"><strong>Белок (25%)</strong> — рыба, птица, яйца, бобовые, орехи, тофу. Красное мясо — умеренно.</span>
      </div>
      <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.6rem">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--sunshine-pale);border:2px solid var(--sunshine);flex-shrink:0;display:inline-block"></span>
        <span style="font-size:14px"><strong>Цельные крупы (25%)</strong> — бурый рис, киноа, гречка, цельнозерновой хлеб. Не белый рис и белый хлеб.</span>
      </div>
      <div style="display:flex;align-items:center;gap:.75rem">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--cream-dark);border:2px solid var(--warm-gray-light);flex-shrink:0;display:inline-block"></span>
        <span style="font-size:14px"><strong>Воды</strong> достаточно — не газировки. <strong>Масло</strong> — предпочтительно оливковое extra virgin.</span>
      </div>
    </div>
    <span class="cite" style="margin-top:1rem;display:block">Harvard T.H. Chan School of Public Health — Healthy Eating Plate</span>`;
};

/* ─── GROUPS ─── */
window.render_groups = function() {
  const groups = [
    { name:'Овощи', sub:'Норма: ≥400 г/день (ВОЗ) — половина тарелки',
      green:['Брокколи','Шпинат','Капуста кале','Морковь','Томаты','Перец болгарский','Цв. капуста','Руккола','Авокадо','Свёкла','Цукини','Баклажан','Стручковая фасоль','Спаржа','Тыква','Листовая зелень'],
      orange:['Картофель','Кукуруза','Зелёный горошек','Пастернак'],
      red:['Картошка фри','Луковые кольца в кляре','Консервированные с сахаром'] },
    { name:'Фрукты', sub:'Норма: 200–350 г/день — предпочтительно целые',
      green:['Черника','Малина','Клубника','Яблоко','Груша','Апельсин','Киви','Гранат','Вишня','Персик','Грейпфрут','Лимон','Манго'],
      orange:['Виноград','Бананы (зрелые)','Сухофрукты','Авокадо (высококал.)'],
      red:['Пакетированные соки','Сок с добавленным сахаром','Фруктовые пюре из пакета'] },
    { name:'Белок', sub:'Норма: 1.2–2.0 г/кг · несколько источников в день',
      green:['Куриная грудка','Индейка','Лосось','Тунец','Скумбрия','Яйца','Чечевица','Нут','Тофу','Эдамаме','Греческий йогурт','Творог 0%','Фасоль','Кефир'],
      orange:['Говядина 1–2×/нед','Свинина','Жирные сыры','Моцарелла','Рикотта'],
      red:['Колбасы','Бекон','Сосиски','Ветчина','Наггетсы','Паштет промышл.'] },
    { name:'Крупы', sub:'Норма: 3–6 порций/день — предпочтительно цельнозерновые',
      green:['Гречка','Овсяная крупа','Бурый рис','Киноа','Булгур','Ячмень','Рожь','Амарант','Спельта','Ц/з хлеб','Ц/з паста'],
      orange:['Белый рис','Белая паста','Кускус','Полента','Рисовые хлебцы'],
      red:['Белый хлеб','Сдоба','Слоёное тесто','Вафли','Печенье из бел. муки'] },
    { name:'Жиры', sub:'Норма: 20–35% калорий — качество важнее количества',
      green:['Оливковое масло extra virgin','Авокадо','Грецкие орехи','Миндаль','Кешью','Семена чиа','Льняное семя','Жирная рыба','Тахини'],
      orange:['Сливочное масло','Кокосовое масло','Сметана','Сливки'],
      red:['Маргарин','Кулинарный жир','Масло фастфуда','Пальмовый стеарин','Гидрогенизированные масла'] },
    { name:'Молочка', sub:'Норма: 2–3 порции/день · важен кальций и пробиотики',
      green:['Греческий йогурт (0–2%)','Кефир','Творог 0–5%','Рикотта','Пармезан (немного)','Моцарелла','Фета умеренно','Молоко 1–2%'],
      orange:['Жирные твёрдые сыры','Сметана 20–30%','Сливки','Мороженое 1×/нед'],
      red:['Сладкие йогурты с наполнителем','Плавленые сыры','Молочные коктейли','Кисломолочные напитки с сахаром'] }
  ];

  const btns = groups.map((g,i) => `<button class="tab-btn${i===0?' active':''}" onclick="switchTab('groups-tabs',${i})">${g.name}</button>`).join('');
  const panes = groups.map((g,i) => `
    <div class="tab-pane${i===0?' active':''}">
      <p style="font-size:13px;color:var(--warm-gray);margin-bottom:1rem">${g.sub}</p>
      <div class="tags-row">${tagsHTML(g.green,'tag-green')}</div>
      <div class="tags-row">${tagsHTML(g.orange,'tag-orange')}</div>
      <div class="tags-row">${tagsHTML(g.red,'tag-red')}</div>
      <div style="display:flex;gap:.75rem;margin-top:1rem;font-size:12px;flex-wrap:wrap">
        <span><span class="tag tag-green">●</span> рекомендуется</span>
        <span><span class="tag tag-orange">●</span> умеренно</span>
        <span><span class="tag tag-red">●</span> ограничить</span>
      </div>
    </div>`).join('');

  document.getElementById('page-groups').innerHTML = `
    <div class="section-header"><h2>Группы продуктов</h2><p>Практический гид по выбору продуктов в каждой категории</p></div>
    <div id="groups-tabs"><div class="tabs">${btns}</div>${panes}</div>`;
};

/* ─── DIETS ─── */
window.render_diets = function() {
  const diets = [
    { name:'Средиземно-морская', body:`
      <p><strong>Суть:</strong> изобилие оливкового масла, рыбы, овощей, бобовых, цельных злаков и орехов. Умеренно — молочное и птица. Редко — красное мясо.</p>
      <p><strong>Для кого:</strong> профилактика ССЗ, диабета, долголетие</p>
      <p><strong>Доказательная база:</strong> Исследование PREDIMED (7447 человек) показало снижение риска ССЗ на <strong>30%</strong> у людей с высоким риском.</p>
      <p><strong>Ключевые принципы:</strong> EVOO вместо сливочного масла, 2–3 порции рыбы/нед, ежедневно — бобовые или орехи, вино умеренно.</p>
      <span class="cite">Estruch R et al., NEJM 2018 (PREDIMED)</span>` },
    { name:'DASH', body:`
      <p><strong>Суть:</strong> Dietary Approaches to Stop Hypertension. Низкий натрий (&lt;2300 мг/день), высокий калий, магний, кальций.</p>
      <p><strong>Для кого:</strong> гипертония, профилактика ССЗ, почечные заболевания</p>
      <p><strong>Доказательная база:</strong> Снижает систолическое давление на <strong>8–14 мм рт.ст.</strong> без медикаментов.</p>
      <p><strong>Ключевые продукты:</strong> фрукты, овощи, нежирное молочное, цельные злаки, птица, рыба, орехи; ограничить — красное мясо, соль, сладости.</p>
      <span class="cite">Appel LJ et al., NEJM 1997; Moore TJ 2001</span>` },
    { name:'Флекситарная', body:`
      <p><strong>Суть:</strong> преимущественно растительное питание без строгого запрета мяса. «Флекси» = гибкий вегетарианец.</p>
      <p><strong>Для кого:</strong> те, кто хочет снизить потребление мяса постепенно</p>
      <p><strong>Плюсы:</strong> снижение риска диабета 2 типа и ССЗ, лучший углеродный след, нет жёстких запретов.</p>
      <p><strong>Минусы:</strong> нужен контроль B12, железа и цинка, если мяса очень мало.</p>
      <span class="cite">Derbyshire EJ, Front Nutr 2017</span>` },
    { name:'MIND', body:`
      <p><strong>Суть:</strong> гибрид Средиземноморской и DASH, специально оптимизированный для здоровья мозга. Акцент: зелень, ягоды, рыба, орехи, оливковое масло.</p>
      <p><strong>Для кого:</strong> профилактика болезни Альцгеймера, деменции, когнитивного снижения</p>
      <p><strong>Доказательная база:</strong> Снижение риска болезни Альцгеймера на <strong>53%</strong> при строгом соблюдении, на 35% при умеренном.</p>
      <p><strong>10 «мозговых» продуктов:</strong> зелень, прочие овощи, орехи, ягоды, бобовые, цельные злаки, рыба, птица, оливковое масло, вино.</p>
      <span class="cite">Morris MC et al., Alzheimer's & Dementia 2015</span>` },
    { name:'Растительная', body:`
      <p><strong>Суть:</strong> Whole-food plant-based (WFPB) — цельные растительные продукты, минимум обработанной еды и рафинированных продуктов. Не веганство — акцент на цельность.</p>
      <p><strong>Для кого:</strong> здоровье кишечника, снижение веса, экология</p>
      <p><strong>Плюсы:</strong> высокая клетчатка, антиоксиданты, снижение LDL и воспаления.</p>
      <div class="info-box ib-accent"><span class="ib-icon">⚠️</span><p><strong>Обязательно:</strong> витамин B12 (добавка), следить за железом, цинком, омега-3 (водоросли DHA), витамином D.</p></div>
      <span class="cite">Kahleova H et al., JAMA Intern Med 2018</span>` }
  ];

  const btns  = diets.map((d,i) => `<button class="tab-btn${i===0?' active':''}" onclick="switchTab('diets-tabs',${i})">${d.name}</button>`).join('');
  const panes = diets.map((d,i) => `<div class="tab-pane${i===0?' active':''}">${d.body}</div>`).join('');

  document.getElementById('page-diets').innerHTML = `
    <div class="section-header"><h2>Типы диет</h2><p>Научно обоснованные подходы к питанию с доказательной базой</p></div>
    <div id="diets-tabs"><div class="tabs">${btns}</div>${panes}</div>`;
};

/* ─── GOAL ─── */
window.render_goal = function() {
  const p = getProfile();
  const goalIdx = {lose:0,gain:1,health:2,energy:3,recover:2}[p.goal] || 2;

  const goals = [
    { name:'Похудение', body:`
      <p>Создайте дефицит <strong>15–25% от TDEE</strong> (300–500 ккал/день) — это безопасный темп потери 0.5–1 кг/нед.</p>
      <div class="grid-2" style="margin:1rem 0">
        <div class="card card-sm"><h4>✅ Что делать</h4><ul style="margin-top:.5rem">
          <li>Белок ≥1.6 г/кг — сохраняет мышцы</li><li>Овощи = ½ тарелки</li>
          <li>Дефицит калорий из еды, не голодания</li><li>Силовые 2–3×/нед</li>
          <li>Сон 7–9 часов — контроль грелина</li>
        </ul></div>
        <div class="card card-sm"><h4>❌ Что избегать</h4><ul style="margin-top:.5rem">
          <li>Дефицит &gt;750 ккал — потеря мышц</li>
          <li>Пропуск белка в пользу «меньше есть»</li>
          <li>Жидкие диеты без белка</li>
          <li>Стрессовые «чит-дни»</li>
        </ul></div>
      </div>
      <span class="cite">Hall KD, Am J Clin Nutr 2012</span>` },
    { name:'Набор мышц', body:`
      <p>Создайте профицит <strong>10–15% от TDEE</strong> (200–400 ккал/день) — «чистый» набор без лишнего жира.</p>
      <div class="grid-2" style="margin:1rem 0">
        <div class="card card-sm"><h4>✅ Что делать</h4><ul style="margin-top:.5rem">
          <li>Белок 1.6–2.2 г/кг/день</li><li>Углеводы 4–6 г/кг для тренировок</li>
          <li>4–6 приёмов пищи в день</li><li>Белок после тренировки &lt;2 ч</li>
          <li>Креатин моногидрат 3–5 г/день</li>
        </ul></div>
        <div class="card card-sm"><h4>❌ Что избегать</h4><ul style="margin-top:.5rem">
          <li>«Грязный» набор (вся еда без контроля)</li>
          <li>Профицит &gt;500 ккал — набор жира</li>
          <li>Недостаток сна (гормон роста ночью)</li>
        </ul></div>
      </div>
      <span class="cite">Morton RW et al., Br J Sports Med 2018</span>` },
    { name:'Поддержание', body:`
      <p>Питайтесь на уровне <strong>TDEE</strong> — полных суточных расходов с учётом активности. Фокус на стабильность паттернов.</p>
      <div class="card card-sm" style="margin:1rem 0"><ul>
        <li>Отслеживайте вес 1×/нед (утром, натощак)</li>
        <li>Придерживайтесь постоянного режима питания</li>
        <li>Белок 1.2–1.6 г/кг для сохранения мышц</li>
        <li>Регулярная активность для сохранения метаболизма</li>
        <li>80% — цельные продукты, 20% — гибкость</li>
      </ul></div>` },
    { name:'Больше энергии', body:`
      <p>Хроническая усталость часто связана с дефицитами нутриентов или неправильным режимом питания.</p>
      <div class="grid-2" style="margin:1rem 0">
        <div class="card card-sm"><h4>⚡ Питание</h4><ul style="margin-top:.5rem">
          <li>Завтрак с белком + клетчаткой</li>
          <li>Не пропускать приёмы пищи</li>
          <li>Медленные углеводы (ГИ &lt;55)</li>
          <li>Железо, B12, витамин D, магний 300–400 мг</li>
        </ul></div>
        <div class="card card-sm"><h4>😴 Режим</h4><ul style="margin-top:.5rem">
          <li>Кофеин до 15:00, max 400 мг/день</li>
          <li>Сон 7–9 ч — восстановление митохондрий</li>
          <li>Вода — 1–2% обезвоживания = –20% энергии</li>
          <li>Лёгкая активность 20–30 мин/день</li>
        </ul></div>
      </div>
      <span class="cite">Gröber U et al., Nutrients 2015</span>` }
  ];

  const btns  = goals.map((g,i) => `<button class="tab-btn${i===goalIdx?' active':''}" onclick="switchTab('goal-tabs',${i})">${g.name}</button>`).join('');
  const panes = goals.map((g,i) => `<div class="tab-pane${i===goalIdx?' active':''}">${g.body}</div>`).join('');

  document.getElementById('page-goal').innerHTML = `
    <div class="section-header"><h2>Питание по цели</h2><p>Персональные стратегии в зависимости от вашей задачи</p></div>
    <div id="goal-tabs"><div class="tabs">${btns}</div>${panes}</div>`;
};

/* ─── DISEASES ─── */
window.render_diseases = function() {
  const p = getProfile();
  const userConditions = p.conditions || [];

  const cards = diseases.map(d => {
    const isPriority = userConditions.includes(d.tag) || userConditions.includes(d.id);
    return `<div class="disease-card${isPriority?' priority':''}" id="dc-${d.id}" onclick="toggleDisease('${d.id}')">
      <div class="dc-icon">${d.icon}</div>
      <div class="dc-name">${d.name}</div>
    </div>`;
  }).join('');

  document.getElementById('page-diseases').innerHTML = `
    <div class="section-header">
      <h2>Питание при болезнях</h2>
      <p>Рекомендации адаптированы под конкретные диагнозы. Всегда консультируйтесь с врачом.</p>
    </div>
    ${userConditions.length ? '<div class="info-box ib-accent"><span class="ib-icon">⭐</span><p>Выделены состояния из вашего профиля</p></div>' : ''}
    <div class="disease-grid">${cards}</div>
    <div id="disease-detail-wrap"></div>`;
};

window.toggleDisease = function(id) {
  const d = diseases.find(x => x.id===id);
  if (!d) return;
  const wrap = document.getElementById('disease-detail-wrap');
  const card = document.getElementById('dc-'+id);
  const isOpen = card.classList.contains('selected');

  document.querySelectorAll('.disease-card').forEach(c => c.classList.remove('selected'));

  if (isOpen) { wrap.innerHTML = ''; return; }

  card.classList.add('selected');
  wrap.innerHTML = `
    <div class="disease-detail">
      <h3>${d.icon} ${d.name}</h3>
      <div class="dd-lists">
        <div class="dd-list">
          <h4 style="color:var(--sage-dark)">✅ Рекомендуется</h4>
          <div class="tags-row">${tagsHTML(d.allow,'tag-green')}</div>
        </div>
        <div class="dd-list">
          <h4 style="color:var(--accent)">⚠️ Ограничить</h4>
          <div class="tags-row">${tagsHTML(d.avoid,'tag-orange')}</div>
        </div>
      </div>
      <h4 style="margin-bottom:.5rem">💡 Ключевые советы</h4>
      <ul>${d.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
      <span class="cite" style="margin-top:.75rem;display:block">${d.cite}</span>
    </div>`;
  wrap.scrollIntoView({behavior:'smooth',block:'nearest'});
};

/* ─── ALLERGIES ─── */
window.render_allergies = function() {
  const p = getProfile();
  const restr = p.restrictions || [];
  const tabMap = {'gluten-free':0,'lactose-free':1,'nut-free':2,'egg-free':3,'seafood-free':4};
  const initIdx = restr.reduce((acc,r) => acc !== -1 ? acc : (tabMap[r]!==undefined ? tabMap[r] : -1), -1);
  const startIdx = initIdx >= 0 ? initIdx : 0;

  const allData = [
    { name:'Глютен', excl:['Пшеница','Рожь','Ячмень','Полба','Камут','Тритикале','Обычный овёс (контаминация)'],
      sub:['Гречка','Киноа','Рис','Амарант','Кукуруза','Просо','Теф','Сертифицированный ГФ-овёс','Картофель'],
      watch:'Следить за клетчаткой (замена — псиллиум, chia) и B-витаминами (обогащённые ГФ-злаки).' },
    { name:'Лактоза', excl:['Коровье молоко','Сливки','Мороженое','Сливочный сыр','Творог (иногда)'],
      sub:['Миндальное молоко','Овсяное молоко','Соевое молоко','Кокосовое молоко','Безлактозное молоко','Твёрдые сыры (пармезан, чеддер — малое кол-во лактозы)','Кефир (частичное расщепление)'],
      watch:'Следить за кальцием (зелень, тофу, миндаль) и витамином D.' },
    { name:'Орехи', excl:['Арахис','Миндаль','Кешью','Грецкий орех','Фундук','Бразильский орех','Пекан','Фисташки','Макадамия'],
      sub:['Семена подсолнечника','Тыквенные семечки','Семена кунжута','Семена конопли','Авокадо','Оливковое масло'],
      watch:'Следить за витамином E, магнием, омега-3. Семена — безопасная замена (разные аллергены).' },
    { name:'Яйца', excl:['Куриные яйца','Перепелиные яйца','Майонез','Меренга','Большинство выпечки'],
      sub:['Аквафаба (вода от нута, 3 ст.л. = 1 яйцо)','Льняное яйцо (1 ст.л. + 3 ст.л. воды)','Банан ½ шт.','Яблочное пюре 60г','Тофу шёлковый','Коммерческие заменители яиц'],
      watch:'Следить за холином (печень, рыба, бобовые) и витамином D.' },
    { name:'Море-продукты', excl:['Рыба всех видов','Креветки','Краб','Мидии','Устрицы','Кальмар','Осьминог','Морские соусы (вустерширский)'],
      sub:['Морские водоросли DHA (капсулы) вместо омега-3','Семена чиа, лён — АЛК','Пищевые водоросли для йода'],
      watch:'Критично: омега-3 DHA/EPA (водоросли-добавка), йод (йодированная соль), витамин D.' },
    { name:'Гистамин', excl:['Выдержанные сыры (пармезан, чеддер)','Вино и пиво','Ферментированные продукты','Шпинат, томаты, баклажан','Консервы','Копчёное','Уксус','Шоколад'],
      sub:['Свежее мясо и рыба','Молоко и свежие молочные продукты','Большинство овощей и фруктов (кроме списка)','Рис, гречка, картофель','Масло растительное'],
      watch:'Непереносимость гистамина — часто дефицит фермента DAO. Вести пищевой дневник, рассмотреть DAO-добавку.' }
  ];

  const btns  = allData.map((a,i) => `<button class="tab-btn${i===startIdx?' active':''}" onclick="switchTab('all-tabs',${i})">${a.name}</button>`).join('');
  const panes = allData.map((a,i) => `
    <div class="tab-pane${i===startIdx?' active':''}">
      <p style="font-size:13px;font-weight:600;color:var(--accent);margin-bottom:.3rem">Исключить:</p>
      <div class="tags-row">${tagsHTML(a.excl,'tag-red')}</div>
      <p style="font-size:13px;font-weight:600;color:var(--sage-dark);margin:.75rem 0 .3rem">Заменить на:</p>
      <div class="tags-row">${tagsHTML(a.sub,'tag-green')}</div>
      <div class="info-box ib-sun" style="margin-top:1rem"><span class="ib-icon">⚠️</span><p>${a.watch}</p></div>
    </div>`).join('');

  document.getElementById('page-allergies').innerHTML = `
    <div class="section-header"><h2>Аллергии и исключения</h2><p>Что убрать из рациона, чем заменить и за какими нутриентами следить</p></div>
    <div id="all-tabs"><div class="tabs">${btns}</div>${panes}</div>`;
};

/* ─── MYTHS ─── */
window.render_myths = function() {
  const html = myths.map((m,i) => `
    <div class="myth-card">
      <div class="myth-head">
        <span class="badge badge-myth">МИФ ${i+1}</span>
        <span class="myth-text">${m.myth}</span>
      </div>
      <div class="fact-block">
        <p><span class="badge badge-fact" style="margin-right:.5rem">ФАКТ</span>${m.fact}</p>
        <span class="cite">${m.cite}</span>
      </div>
    </div>`).join('');

  document.getElementById('page-myths').innerHTML = `
    <div class="section-header"><h2>Мифы и факты о питании</h2><p>10 самых распространённых заблуждений с научным опровержением</p></div>
    ${html}`;
};

/* ─── CALC ─── */
window.render_calc = function() {
  document.getElementById('page-calc').innerHTML = `
    <div class="section-header"><h2>Калькуляторы</h2><p>Персональные расчёты по научным формулам</p></div>
    <div id="calc-tabs">
      <div class="tabs">
        <button class="tab-btn active" onclick="switchTab('calc-tabs',0)">КБЖУ</button>
        <button class="tab-btn"        onclick="switchTab('calc-tabs',1)">Вода</button>
        <button class="tab-btn"        onclick="switchTab('calc-tabs',2)">ИМТ</button>
        <button class="tab-btn"        onclick="switchTab('calc-tabs',3)">Белок</button>
        <button class="tab-btn"        onclick="switchTab('calc-tabs',4)">Нормы</button>
      </div>

      <!-- КБЖУ -->
      <div class="tab-pane active">
        <div class="card">
          <h3 style="margin-bottom:1rem">Расчёт КБЖУ</h3>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Возраст</label><input class="form-input" id="c-age" type="number" min="10" max="100" placeholder="лет"></div>
            <div class="form-group"><label class="form-label">Пол</label>
              <select class="form-select" id="c-gender"><option value="male">Мужской</option><option value="female">Женский</option></select>
            </div>
          </div>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Рост (см)</label><input class="form-input" id="c-height" type="number" min="140" max="230" placeholder="см"></div>
            <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="c-weight" type="number" min="30" max="300" placeholder="кг"></div>
          </div>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Активность</label>
              <select class="form-select" id="c-activity">
                <option value="1.2">Сидячий образ жизни</option>
                <option value="1.375">1–2 тренировки/нед</option>
                <option value="1.55" selected>3–5 тренировок/нед</option>
                <option value="1.725">Ежедневные тренировки</option>
                <option value="1.9">Тяжёлый физический труд</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">Цель</label>
              <select class="form-select" id="c-goal">
                <option value="lose">Похудение (−500 ккал)</option>
                <option value="maintain" selected>Поддержание веса</option>
                <option value="gain">Набор мышц (+400 ккал)</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" style="margin-top:.5rem" onclick="calcKBZHU()">Рассчитать</button>
          <div id="calc-result"></div>
        </div>
      </div>

      <!-- Вода -->
      <div class="tab-pane">
        <div class="card">
          <h3 style="margin-bottom:1rem">Норма воды</h3>
          <p style="margin-bottom:1rem">Формула: 30 мл × вес + поправка на активность (EFSA 2010)</p>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="cw-weight" type="number" min="30" max="300" placeholder="кг"></div>
            <div class="form-group"><label class="form-label">Уровень активности</label>
              <select class="form-select" id="cw-activity">
                <option value="low">Низкая (офис, дом)</option>
                <option value="medium" selected>Умеренная (прогулки)</option>
                <option value="high">Высокая (спорт 3–5×/нед)</option>
                <option value="very_high">Очень высокая (ежедневно)</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" style="margin-top:.5rem" onclick="calcWaterCalc()">Рассчитать</button>
          <div id="water-result"></div>
        </div>
      </div>

      <!-- ИМТ -->
      <div class="tab-pane">
        <div class="card">
          <h3 style="margin-bottom:1rem">Индекс массы тела (ИМТ)</h3>
          <p style="margin-bottom:1rem">Классификация ВОЗ. Необязательно: риск по окружности талии.</p>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="cb-weight" type="number" placeholder="кг"></div>
            <div class="form-group"><label class="form-label">Рост (см)</label><input class="form-input" id="cb-height" type="number" placeholder="см"></div>
          </div>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Пол</label>
              <select class="form-select" id="cb-gender"><option value="female">Женский</option><option value="male">Мужской</option></select>
            </div>
            <div class="form-group"><label class="form-label">Талия (см) <span style="color:var(--warm-gray-light);font-weight:400">необязательно</span></label>
              <input class="form-input" id="cb-waist" type="number" placeholder="окружность">
            </div>
          </div>
          <button class="btn btn-primary" style="margin-top:.5rem" onclick="calcBMI()">Рассчитать</button>
          <div id="bmi-result"></div>
        </div>
      </div>

      <!-- Белок -->
      <div class="tab-pane">
        <div class="card">
          <h3 style="margin-bottom:1rem">Норма белка</h3>
          <p style="margin-bottom:1rem">Рекомендации ВОЗ и ISSN в зависимости от цели.</p>
          <div class="input-row">
            <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" id="cp-weight" type="number" placeholder="кг"></div>
            <div class="form-group"><label class="form-label">Цель</label>
              <select class="form-select" id="cp-goal">
                <option value="health">Общее здоровье (0.8 г/кг)</option>
                <option value="active">Активный образ жизни (1.2 г/кг)</option>
                <option value="lose">Похудение, сохранение мышц (1.6 г/кг)</option>
                <option value="gain">Набор мышечной массы (2.0 г/кг)</option>
                <option value="recover">Восстановление / реабилитация (2.2 г/кг)</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" style="margin-top:.5rem" onclick="calcProteinCalc()">Рассчитать</button>
          <div id="protein-result"></div>
        </div>
      </div>

      <!-- Нормы -->
      <div class="tab-pane">${renderNorms()}</div>
    </div>`;
};

/* ─── LABEL ─── */
window.render_label = function() {
  document.getElementById('page-label').innerHTML = `
    <div class="section-header"><h2>Анализ этикетки</h2><p>Оцените состав продукта по нормам FDA и ВОЗ (значения на 100 г)</p></div>
    <div class="card">
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Калории (ккал)</label><input class="form-input" id="lb-kcal" type="number" placeholder="напр. 250"></div>
        <div class="form-group"><label class="form-label">Белок (г)</label><input class="form-input" id="lb-prot" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Жиры (г)</label><input class="form-input" id="lb-fat" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Насыщ. жиры (г)</label><input class="form-input" id="lb-sfat" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Углеводы (г)</label><input class="form-input" id="lb-carb" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Сахар (г)</label><input class="form-input" id="lb-sug" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Клетчатка (г)</label><input class="form-input" id="lb-fib" type="number" placeholder="г"></div>
        <div class="form-group"><label class="form-label">Соль (г)</label><input class="form-input" id="lb-salt" type="number" placeholder="г"></div>
      </div>
      <button class="btn btn-primary" onclick="analyzeLabelPage()">Оценить состав</button>
      <div id="label-result"></div>
    </div>`;
};

window.analyzeLabelPage = function() {
  const v = {
    kcal: +document.getElementById('lb-kcal').value,
    prot: +document.getElementById('lb-prot').value,
    fat:  +document.getElementById('lb-fat').value,
    sfat: +document.getElementById('lb-sfat').value,
    carb: +document.getElementById('lb-carb').value,
    sug:  +document.getElementById('lb-sug').value,
    fib:  +document.getElementById('lb-fib').value,
    salt: +document.getElementById('lb-salt').value
  };
  const rate = (val, good, ok, icon) => {
    if (val === '') return 'lc-neu';
    if (icon === 'low') return val <= good ? 'lc-good' : val <= ok ? 'lc-ok' : 'lc-bad';
    return val >= good ? 'lc-good' : val >= ok ? 'lc-ok' : 'lc-bad';
  };
  const chips = [
    { icon:'🔥', name:'Калории', val:v.kcal, cls: v.kcal<200?'lc-good':v.kcal<400?'lc-ok':'lc-bad' },
    { icon:'💪', name:'Белок',   val:v.prot+'г', cls: rate(v.prot,10,3,'high') },
    { icon:'🫙',  name:'Жиры',   val:v.fat+'г',  cls: v.fat<5?'lc-good':v.fat<17?'lc-ok':'lc-bad' },
    { icon:'🧈', name:'Нас.жиры',val:v.sfat+'г', cls: rate(v.sfat,1.5,5,'low') },
    { icon:'🌾', name:'Углев.',  val:v.carb+'г', cls: v.carb<20?'lc-good':v.carb<40?'lc-ok':'lc-bad' },
    { icon:'🍬', name:'Сахар',   val:v.sug+'г',  cls: rate(v.sug,5,22.5,'low') },
    { icon:'🌱', name:'Клетчатка',val:v.fib+'г', cls: rate(v.fib,6,3,'high') },
    { icon:'🧂', name:'Соль',    val:v.salt+'г', cls: rate(v.salt,0.3,1.5,'low') }
  ];
  const html = chips.map(c => `
    <div class="label-chip ${c.cls}">
      <div class="lc-i">${c.icon}</div>
      <div class="lc-n">${c.name}</div>
      <div class="lc-v">${c.val||'—'}</div>
    </div>`).join('');
  document.getElementById('label-result').innerHTML = `
    <div class="label-results">${html}</div>
    <p style="font-size:12px;color:var(--warm-gray-light);margin-top:.75rem">🟢 хорошо &nbsp;🟡 умеренно &nbsp;🔴 ограничить · нормы FDA / ВОЗ</p>`;
};

/* ─── MEAL PLAN ─── */

(function() {

/* ── Recipe database ── */
const _recipes = {
  breakfast: [
    { id:'b1', name:'Овсянка с бананом и орехами', kcal:380, p:12, f:10, c:60,
      time:'10 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Овсяные хлопья — 80 г','Банан — 1 шт','Грецкие орехи — 20 г','Мёд — 1 ч.л.','Вода или молоко — 200 мл'],
      steps:['Залейте хлопья горячей водой или молоком, оставьте на 5 мин.','Нарежьте банан кружочками.','Выложите сверху банан и орехи, полейте мёдом.'] },
    { id:'b2', name:'Яичница с авокадо и тостом', kcal:430, p:18, f:24, c:32,
      time:'12 мин', tags:['vegetarian','omni','flexitarian','mediterranean','keto'],
      ingredients:['Яйца — 2 шт','Авокадо — ½ шт','Цельнозерновой хлеб — 1 ломтик','Помидор черри — 5 шт','Оливковое масло — 1 ч.л.','Соль, перец'],
      steps:['Разогрейте масло, пожарьте яйца 3–4 мин.','Разомните авокадо, посолите.','Намажьте на тост, выложите яйца и черри.'] },
    { id:'b3', name:'Греческий йогурт с ягодами и гранолой', kcal:340, p:16, f:8, c:48,
      time:'5 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Греческий йогурт 2% — 200 г','Ягоды (черника/клубника) — 100 г','Гранола без сахара — 40 г','Мёд — 1 ч.л.'],
      steps:['Выложите йогурт в миску.','Добавьте ягоды и гранолу.','Полейте мёдом.'] },
    { id:'b4', name:'Творожные оладьи (без муки)', kcal:360, p:22, f:12, c:38,
      time:'20 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Творог 5% — 200 г','Яйца — 2 шт','Банан — 1 шт','Разрыхлитель — ½ ч.л.'],
      steps:['Взбейте банан с яйцами и творогом до однородности.','Добавьте разрыхлитель.','Жарьте оладьи по 2–3 мин с каждой стороны на антипригарной сковороде.'] },
    { id:'b5', name:'Смузи-боул с семенами чиа', kcal:310, p:10, f:9, c:50,
      time:'8 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Замороженный банан — 1 шт','Замороженная клубника — 100 г','Растительное молоко — 100 мл','Семена чиа — 1 ст.л.','Кокосовая стружка — 1 ст.л.','Киви — ½ шт'],
      steps:['Взбейте банан, клубнику и молоко в блендере до густой массы.','Вылейте в миску.','Посыпьте чиа, кокосом, нарежьте киви сверху.'] },
    { id:'b6', name:'Рисовая каша с тыквой', kcal:350, p:8, f:6, c:65,
      time:'25 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Круглый рис — 60 г','Тыква — 150 г','Молоко — 200 мл','Корица — ½ ч.л.','Мёд — 1 ч.л.'],
      steps:['Нарежьте тыкву, отварите 10 мин.','Сварите рис с молоком 15 мин.','Смешайте с тыквой, добавьте корицу и мёд.'] },
    { id:'b7', name:'Омлет с овощами и сыром', kcal:400, p:24, f:26, c:10,
      time:'15 мин', tags:['vegetarian','omni','keto'],
      ingredients:['Яйца — 3 шт','Болгарский перец — ½ шт','Шпинат — 30 г','Твёрдый сыр — 30 г','Оливковое масло — 1 ч.л.'],
      steps:['Взбейте яйца, посолите.','Обжарьте перец 3 мин, добавьте шпинат.','Влейте яйца, накройте крышкой 4 мин. Посыпьте сыром.'] },
    { id:'b8', name:'Гречневая каша с молоком', kcal:330, p:12, f:6, c:58,
      time:'20 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Гречка — 80 г','Молоко — 150 мл','Масло сливочное — 5 г','Соль — щепотка'],
      steps:['Промойте гречку, залейте 200 мл воды.','Варите 15 мин до готовности.','Добавьте молоко и масло, перемешайте.'] },
    { id:'b9', name:'Тосты с рикоттой и клубникой', kcal:370, p:14, f:12, c:52,
      time:'8 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Цельнозерновой хлеб — 2 ломтика','Рикотта — 80 г','Клубника — 100 г','Мёд — 1 ч.л.','Мята — несколько листиков'],
      steps:['Поджарьте хлеб в тостере.','Намажьте рикотту на тосты.','Выложите нарезанную клубнику, полейте мёдом, украсьте мятой.'] },
    { id:'b10', name:'Яичные кексы с овощами', kcal:290, p:20, f:18, c:10,
      time:'25 мин', tags:['vegetarian','omni','keto','flexitarian'],
      ingredients:['Яйца — 4 шт','Шпинат — 50 г','Болгарский перец — ½ шт','Брокколи — 60 г','Соль, специи'],
      steps:['Разогрейте духовку до 180°C.','Нарежьте овощи, разложите в форму для маффинов.','Залейте взбитыми яйцами.','Запекайте 18–20 мин.'] },
    { id:'b11', name:'Каша из киноа с фруктами', kcal:400, p:14, f:8, c:68,
      time:'20 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Киноа — 70 г','Кокосовое молоко — 150 мл','Манго — 80 г','Малина — 60 г','Мёд — 1 ч.л.'],
      steps:['Отварите киноа в кокосовом молоке 15 мин.','Выложите в миску.','Добавьте нарезанный манго и малину, полейте мёдом.'] },
    { id:'b12', name:'Панкейки из банана и яиц', kcal:310, p:16, f:12, c:36,
      time:'15 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Яйца — 2 шт','Банан — 1 шт','Корица — ½ ч.л.','Кокосовое масло — 1 ч.л.'],
      steps:['Разомните банан, взбейте с яйцами и корицей.','Жарьте небольшие панкейки по 2 мин с каждой стороны.','Подайте с ягодами или мёдом.'] },
    { id:'b13', name:'Мюсли с кефиром и ягодами', kcal:360, p:12, f:7, c:62,
      time:'5 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Мюсли без сахара — 70 г','Кефир 1% — 200 мл','Черника — 80 г','Семена льна — 1 ч.л.'],
      steps:['Залейте мюсли кефиром.','Дайте набухнуть 5–10 мин.','Выложите ягоды и семена льна.'] },
    { id:'b14', name:'Яичница-болтунья с лососем', kcal:460, p:32, f:28, c:6,
      time:'10 мин', tags:['omni','flexitarian','mediterranean','keto'],
      ingredients:['Яйца — 3 шт','Слабосолёный лосось — 60 г','Сливочное масло — 8 г','Укроп — пучок','Соль, перец'],
      steps:['Взбейте яйца.','Растопите масло, вылейте яйца, мешайте на слабом огне 4–5 мин.','Добавьте нарезанный лосось и укроп.'] },
    { id:'b15', name:'Пшённая каша с тыквой и изюмом', kcal:370, p:9, f:7, c:68,
      time:'25 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Пшено — 70 г','Тыква — 120 г','Изюм — 20 г','Масло сливочное — 5 г','Соль, сахар — щепотка'],
      steps:['Нарежьте тыкву, отварите 10 мин.','Промойте пшено, варите 20 мин с водой.','Смешайте с тыквой, изюмом и маслом.'] },
    { id:'b16', name:'Авокадо-тост с яйцом пашот', kcal:420, p:16, f:24, c:36,
      time:'15 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Ржаной хлеб — 2 ломтика','Авокадо — 1 шт','Яйцо — 1 шт','Лимон — ¼ шт','Хлопья чили — щепотка','Соль'],
      steps:['Поджарьте хлеб.','Разомните авокадо с лимоном и солью.','Сделайте яйцо пашот: варите 3 мин в кипятке с уксусом.','Выложите авокадо, сверху яйцо, посыпьте чили.'] },
    { id:'b17', name:'Ленивая овсянка с яблоком', kcal:340, p:11, f:7, c:58,
      time:'5 мин + ночь', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Овсяные хлопья — 60 г','Кефир или йогурт — 150 мл','Яблоко — 1 шт','Корица — ½ ч.л.','Семена чиа — 1 ч.л.'],
      steps:['С вечера смешайте хлопья, кефир, семена чиа и корицу в банке.','Уберите в холодильник на ночь.','Утром натрите яблоко и добавьте сверху.'] },
    { id:'b18', name:'Тахини с финиками и хлебом', kcal:450, p:12, f:22, c:54,
      time:'5 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Цельнозерновой хлеб — 2 ломтика','Тахини (кунжутная паста) — 30 г','Финики — 3 шт','Мёд — 1 ч.л.','Кунжут — щепотка'],
      steps:['Поджарьте хлеб.','Намажьте тахини.','Нарежьте финики, выложите сверху, полейте мёдом, посыпьте кунжутом.'] },
    { id:'b19', name:'Кукурузная каша с сыром', kcal:390, p:14, f:14, c:54,
      time:'20 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Кукурузная крупа — 70 г','Вода — 300 мл','Твёрдый сыр — 40 г','Масло сливочное — 8 г','Соль'],
      steps:['Вскипятите воду с солью.','Всыпьте крупу, варите, помешивая, 15 мин.','Добавьте масло и тёртый сыр, перемешайте.'] },
    { id:'b20', name:'Чиа-пудинг с манго', kcal:320, p:9, f:12, c:44,
      time:'5 мин + ночь', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Семена чиа — 40 г','Кокосовое молоко — 200 мл','Манго — 100 г','Ваниль — щепотка','Мёд — 1 ч.л.'],
      steps:['Смешайте чиа с молоком и ванилью, уберите в холодильник на ночь.','Утром нарежьте манго.','Выложите пудинг в стакан, сверху манго, полейте мёдом.'] },
    { id:'b21', name:'Сырники со сметаной', kcal:400, p:20, f:14, c:46,
      time:'25 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Творог 9% — 200 г','Яйцо — 1 шт','Мука — 3 ст.л.','Сахар — 1 ст.л.','Ванилин — щепотка','Сметана — 2 ст.л.'],
      steps:['Смешайте творог, яйцо, муку, сахар и ванилин.','Слепите круглые сырники, обваляйте в муке.','Жарьте на масле по 4 мин с каждой стороны.','Подайте со сметаной.'] },
    { id:'b22', name:'Протеиновые вафли', kcal:390, p:26, f:10, c:46,
      time:'20 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Яйца — 2 шт','Творог — 150 г','Овсяные хлопья — 50 г','Протеин ванильный — 1 мерная ложка','Разрыхлитель — ½ ч.л.'],
      steps:['Взбейте все ингредиенты в блендере до гладкости.','Разогрейте вафельницу.','Выпекайте вафли 4–5 мин.','Подайте с ягодами.'] },
    { id:'b23', name:'Полба с грушей и корицей', kcal:360, p:10, f:6, c:66,
      time:'25 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Крупа полба — 70 г','Молоко/растительное — 200 мл','Груша — 1 шт','Корица — ½ ч.л.','Мёд — 1 ч.л.'],
      steps:['Варите полбу с молоком 20 мин, помешивая.','Нарежьте грушу кубиками.','Выложите кашу, добавьте грушу, корицу и мёд.'] },
    { id:'b24', name:'Бутерброды с тунцом и огурцом', kcal:350, p:24, f:10, c:36,
      time:'8 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Ржаной хлеб — 2 ломтика','Тунец в с/с — 100 г','Огурец — ½ шт','Греческий йогурт — 2 ст.л.','Лимонный сок','Зелень'],
      steps:['Смешайте тунец с йогуртом, лимонным соком и зеленью.','Нарежьте огурец тонкими кружочками.','Намажьте тунец на хлеб, выложите огурец.'] },
    { id:'b25', name:'Тортилья с яйцом и фасолью', kcal:480, p:22, f:14, c:66,
      time:'15 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Цельнозерновая тортилья — 1 шт','Яйца — 2 шт','Чёрная фасоль — 80 г','Авокадо — ¼ шт','Сальса — 2 ст.л.','Специи'],
      steps:['Обжарьте яйца-скрамбл.','Прогрейте фасоль со специями.','Выложите на тортилью яйца, фасоль, авокадо и сальсу.','Сверните.'] },
    { id:'b26', name:'Каша из булгура с сухофруктами', kcal:380, p:10, f:6, c:72,
      time:'20 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Булгур — 70 г','Молоко — 150 мл','Курага — 30 г','Изюм — 20 г','Масло сливочное — 5 г'],
      steps:['Залейте булгур молоком и 100 мл воды, варите 15 мин.','Добавьте нарезанную курагу и изюм.','Заправьте маслом.'] },
    { id:'b27', name:'Кето-омлет с беконом и сыром', kcal:500, p:30, f:42, c:4,
      time:'12 мин', tags:['omni','keto'],
      ingredients:['Яйца — 3 шт','Бекон — 40 г','Сыр чеддер — 40 г','Сливочное масло — 10 г','Соль, перец'],
      steps:['Обжарьте бекон до хруста, отложите.','Растопите масло, вылейте взбитые яйца.','Когда омлет схватится, добавьте сыр и бекон.','Сложите пополам.'] },
    { id:'b28', name:'Нутовые блинчики с зеленью', kcal:340, p:14, f:10, c:48,
      time:'20 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Нутовая мука — 80 г','Вода — 150 мл','Кинза — 10 г','Куркума — ¼ ч.л.','Растительное масло — 1 ч.л.','Соль'],
      steps:['Смешайте муку с водой до однородности, добавьте специи и кинзу.','Жарьте тонкие блинчики по 2 мин с каждой стороны.','Подайте с хумусом или йогуртом.'] },
  ],
  lunch: [
    { id:'l1', name:'Куриная грудка с гречкой и салатом', kcal:520, p:48, f:10, c:58,
      time:'30 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Куриная грудка — 180 г','Гречка — 80 г','Огурец — 1 шт','Помидор — 1 шт','Листья салата — 50 г','Оливковое масло — 1 ч.л.','Соль, специи'],
      steps:['Отварите гречку 15 мин.','Запеките куриную грудку при 180°C 25 мин.','Нарежьте овощи, заправьте маслом.','Подайте всё вместе.'] },
    { id:'l2', name:'Лосось с овощами на пару', kcal:490, p:42, f:22, c:28,
      time:'25 мин', tags:['omni','flexitarian','mediterranean','keto'],
      ingredients:['Лосось — 180 г','Брокколи — 150 г','Морковь — 100 г','Лимон — ½ шт','Оливковое масло — 1 ч.л.','Укроп, соль'],
      steps:['Нарежьте овощи, приготовьте на пару 12–15 мин.','Запеките лосось с лимоном при 200°C 15 мин.','Подайте с овощами, сбрызните маслом.'] },
    { id:'l3', name:'Борщ со сметаной', kcal:280, p:8, f:6, c:48,
      time:'45 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Свёкла — 200 г','Капуста — 150 г','Морковь — 1 шт','Лук — 1 шт','Картофель — 2 шт','Томатная паста — 2 ст.л.','Сметана — 1 ст.л.'],
      steps:['Обжарьте лук и морковь 5 мин.','Добавьте свёклу с томатной пастой.','Сварите картофель 15 мин, добавьте капусту и зажарку.','Варите ещё 10 мин. Подайте со сметаной.'] },
    { id:'l4', name:'Нут с шпинатом и томатами', kcal:420, p:18, f:12, c:60,
      time:'20 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Нут консервированный — 200 г','Шпинат — 100 г','Томаты — 2 шт','Чеснок — 2 зубчика','Оливковое масло — 1 ст.л.','Зира, куркума, соль'],
      steps:['Обжарьте чеснок в масле 1 мин.','Добавьте томаты, тушите 5 мин.','Добавьте нут и специи, варите 7 мин.','Добавьте шпинат, готовьте ещё 2 мин.'] },
    { id:'l5', name:'Паста с тунцом и овощами', kcal:550, p:38, f:14, c:66,
      time:'20 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Цельнозерновая паста — 90 г','Тунец в с/с — 120 г','Помидоры черри — 100 г','Шпинат — 50 г','Оливковое масло — 1 ст.л.','Чеснок — 1 зубчик','Пармезан — 15 г'],
      steps:['Отварите пасту al dente.','Обжарьте чеснок в масле, добавьте черри, тушите 3 мин.','Добавьте тунец, шпинат, пасту. Перемешайте.','Посыпьте пармезаном.'] },
    { id:'l6', name:'Индейка с бурым рисом и брокколи', kcal:510, p:46, f:8, c:62,
      time:'35 мин', tags:['omni','flexitarian'],
      ingredients:['Индейка (филе) — 180 г','Бурый рис — 80 г','Брокколи — 200 г','Соевый соус — 1 ст.л.','Чеснок — 1 зубчик','Имбирь — щепотка'],
      steps:['Отварите бурый рис 25 мин.','Обжарьте индейку с чесноком и имбирём 8–10 мин.','Брокколи приготовьте на пару 5 мин.','Заправьте соевым соусом.'] },
    { id:'l7', name:'Чечевичный суп с куркумой', kcal:360, p:20, f:6, c:58,
      time:'30 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Красная чечевица — 100 г','Морковь — 1 шт','Лук — 1 шт','Томатная паста — 1 ст.л.','Куркума — ½ ч.л.','Зира — ½ ч.л.','Лимон — ¼ шт'],
      steps:['Обжарьте лук и морковь 5 мин.','Добавьте томатную пасту и специи, готовьте 2 мин.','Добавьте чечевицу и 600 мл воды, варите 20 мин.','Пробейте половину блендером, выжмите лимон.'] },
    { id:'l8', name:'Греческий салат с кускусом', kcal:480, p:14, f:20, c:60,
      time:'15 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Кускус — 90 г','Помидоры черри — 100 г','Огурец — 1 шт','Маслины — 30 г','Фета — 60 г','Оливковое масло — 1 ст.л.','Лимон, орегано'],
      steps:['Залейте кускус кипятком (1:1), накройте на 5 мин, разрыхлите вилкой.','Нарежьте овощи.','Смешайте кускус, овощи, маслины и фету.','Заправьте маслом, лимоном и орегано.'] },
    { id:'l9', name:'Куриный суп с овощами', kcal:310, p:28, f:7, c:32,
      time:'35 мин', tags:['omni','flexitarian'],
      ingredients:['Куриное филе — 150 г','Морковь — 1 шт','Лук — ½ шт','Сельдерей — 1 стебель','Картофель — 1 шт','Петрушка, лавровый лист, соль'],
      steps:['Отварите курицу с луком и морковью 20 мин.','Достаньте курицу, добавьте картофель и сельдерей.','Через 10 мин верните нарезанную курицу.','Подайте с петрушкой.'] },
    { id:'l10', name:'Фалафель с питой и хумусом', kcal:560, p:18, f:20, c:74,
      time:'20 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Нут консервированный — 200 г','Чеснок — 2 зубчика','Петрушка — 20 г','Зира — ½ ч.л.','Мука нутовая — 2 ст.л.','Пита — 1 шт','Хумус — 40 г','Помидор, огурец'],
      steps:['Измельчите нут с чесноком, петрушкой и специями.','Добавьте муку, слепите шарики.','Обжарьте или запеките при 200°C 20 мин.','Подайте в пите с хумусом и овощами.'] },
    { id:'l11', name:'Говядина с картофелем и зелёным салатом', kcal:580, p:44, f:18, c:58,
      time:'40 мин', tags:['omni','keto'],
      ingredients:['Говядина (вырезка) — 180 г','Картофель — 2 шт','Руккола — 40 г','Помидоры черри — 80 г','Оливковое масло — 1 ст.л.','Розмарин, чеснок, соль'],
      steps:['Запеките картофель при 200°C 30 мин.','Обжарьте говядину с чесноком и розмарином по 4 мин с каждой стороны.','Подайте с рукколой и черри, заправленными маслом.'] },
    { id:'l12', name:'Дал из чечевицы', kcal:400, p:20, f:8, c:62,
      time:'30 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Красная чечевица — 120 г','Помидоры — 2 шт','Лук — 1 шт','Чеснок — 2 зубчика','Кокосовое молоко — 100 мл','Куркума, гарам-масала, соль'],
      steps:['Обжарьте лук и чеснок 5 мин.','Добавьте специи, помидоры, тушите 5 мин.','Добавьте чечевицу и 400 мл воды, варите 15 мин.','Влейте кокосовое молоко, прогрейте 5 мин.'] },
    { id:'l13', name:'Запечённая курица с овощами в рукаве', kcal:490, p:44, f:16, c:38,
      time:'50 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Куриные бёдра (без кожи) — 200 г','Болгарский перец — 1 шт','Цукини — 1 шт','Помидоры черри — 80 г','Оливковое масло — 1 ст.л.','Прованские травы, соль'],
      steps:['Нарежьте овощи.','Выложите курицу и овощи в рукав для запекания.','Добавьте масло и специи.','Запекайте при 180°C 40–45 мин.'] },
    { id:'l14', name:'Ризотто с грибами', kcal:520, p:14, f:14, c:82,
      time:'35 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Рис арборио — 90 г','Шампиньоны — 150 г','Лук — ½ шт','Белое вино — 50 мл','Пармезан — 20 г','Сливочное масло — 10 г','Бульон — 500 мл'],
      steps:['Обжарьте лук, добавьте грибы, готовьте 8 мин.','Добавьте рис, обжарьте 2 мин.','Влейте вино, дайте впитаться.','Добавляйте бульон по одному черпаку, помешивая, 18–20 мин.','Добавьте масло и пармезан.'] },
    { id:'l15', name:'Тайский суп том-ям с тофу', kcal:320, p:16, f:14, c:32,
      time:'25 мин', tags:['vegan','vegetarian','flexitarian'],
      ingredients:['Тофу — 150 г','Кокосовое молоко — 150 мл','Грибы шиитаке — 80 г','Лемонграсс — 1 стебель','Лайм — ½ шт','Имбирь — 10 г','Перец чили — ½ шт'],
      steps:['Вскипятите 500 мл воды с лемонграссом и имбирём 10 мин.','Добавьте кокосовое молоко, грибы и тофу.','Варите 7 мин.','Заправьте лаймом и чили.'] },
    { id:'l16', name:'Куриные котлеты с пюре', kcal:530, p:44, f:16, c:48,
      time:'40 мин', tags:['omni','flexitarian'],
      ingredients:['Куриный фарш — 200 г','Лук — ½ шт','Яйцо — 1 шт','Картофель — 3 шт','Молоко — 50 мл','Масло сл. — 10 г','Соль, специи'],
      steps:['Смешайте фарш с луком, яйцом и специями.','Слепите котлеты, запеките при 180°C 25 мин.','Отварите картофель, разомните с молоком и маслом.'] },
    { id:'l17', name:'Марокканский кускус с нутом и овощами', kcal:490, p:16, f:10, c:84,
      time:'25 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Кускус — 90 г','Нут конс. — 100 г','Морковь — 1 шт','Цукини — 1 шт','Помидоры — 2 шт','Куркума, зира, корица','Оливковое масло — 1 ст.л.'],
      steps:['Залейте кускус кипятком (1:1), накройте на 5 мин.','Тушите овощи с нутом и специями 15 мин.','Подайте овощи на кускусе.'] },
    { id:'l18', name:'Скумбрия с картофелем и свёклой', kcal:500, p:34, f:24, c:38,
      time:'40 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Скумбрия — 200 г','Картофель — 2 шт','Свёкла — 1 шт','Лук красный — ½ шт','Оливковое масло — 1 ст.л.','Уксус, укроп, соль'],
      steps:['Отварите картофель и свёклу.','Запеките скумбрию при 200°C 20 мин.','Нарежьте овощи, заправьте маслом и уксусом.','Подайте с рыбой и укропом.'] },
    { id:'l19', name:'Суп-пюре из брокколи', kcal:280, p:10, f:12, c:32,
      time:'25 мин', tags:['vegetarian','omni','flexitarian','mediterranean','keto'],
      ingredients:['Брокколи — 300 г','Лук — ½ шт','Картофель — 1 шт','Сливки 10% — 50 мл','Оливковое масло — 1 ч.л.','Чеснок — 1 зубчик','Соль, мускатный орех'],
      steps:['Обжарьте лук и чеснок 3 мин.','Добавьте картофель и брокколи, залейте 500 мл воды.','Варите 15 мин.','Пробейте блендером, добавьте сливки, прогрейте.'] },
    { id:'l20', name:'Боул с тунцом и рисом', kcal:510, p:38, f:10, c:66,
      time:'20 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Рис для суши — 80 г','Тунец в с/с — 120 г','Авокадо — ½ шт','Огурец — ½ шт','Нори — 1 лист','Соевый соус, кунжут'],
      steps:['Отварите рис 15 мин.','Нарежьте авокадо и огурец.','Выложите рис в миску, сверху тунец, авокадо, огурец.','Покрошите нори, посыпьте кунжутом, сбрызните соевым соусом.'] },
    { id:'l21', name:'Запечённые баклажаны с фетой', kcal:340, p:12, f:16, c:38,
      time:'35 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Баклажан — 2 шт (400 г)','Фета — 80 г','Помидоры черри — 80 г','Оливковое масло — 1 ст.л.','Чеснок — 2 зубчика','Тимьян, орегано'],
      steps:['Нарежьте баклажаны пополам, надрежьте мякоть ромбами.','Смажьте маслом, посыпьте чесноком и травами.','Запекайте при 200°C 25 мин.','Выложите черри и фету, запекайте ещё 10 мин.'] },
    { id:'l22', name:'Пад-тай с креветками', kcal:540, p:32, f:14, c:70,
      time:'25 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Рисовая лапша — 80 г','Креветки — 150 г','Яйцо — 1 шт','Ростки сои — 60 г','Соус пад-тай — 2 ст.л.','Арахис — 20 г','Лайм, кинза'],
      steps:['Замочите лапшу в горячей воде 8 мин.','Обжарьте креветки 3 мин, добавьте яйцо, перемешайте.','Добавьте лапшу, соус и ростки, жарьте 3 мин.','Посыпьте арахисом, подайте с лаймом.'] },
    { id:'l23', name:'Тыквенный крем-суп', kcal:300, p:6, f:10, c:46,
      time:'30 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Тыква — 400 г','Лук — 1 шт','Кокосовое молоко — 100 мл','Имбирь — 10 г','Куркума — ½ ч.л.','Оливковое масло — 1 ч.л.'],
      steps:['Обжарьте лук с имбирём 5 мин.','Добавьте тыкву и 500 мл воды, варите 20 мин.','Пробейте блендером.','Добавьте кокосовое молоко и куркуму, прогрейте.'] },
    { id:'l24', name:'Печёночный паштет с гречкой', kcal:470, p:34, f:18, c:44,
      time:'30 мин', tags:['omni'],
      ingredients:['Куриная печень — 200 г','Лук — 1 шт','Морковь — 1 шт','Гречка — 80 г','Сливочное масло — 10 г','Сливки — 30 мл'],
      steps:['Отварите гречку 15 мин.','Обжарьте лук и морковь, добавьте печень, жарьте 8 мин.','Взбейте печень со сливками и маслом в блендере.','Подайте паштет с гречкой.'] },
    { id:'l25', name:'Кабачки фаршированные', kcal:440, p:28, f:16, c:46,
      time:'50 мин', tags:['omni','flexitarian'],
      ingredients:['Кабачок — 2 шт','Фарш куриный — 150 г','Рис — 3 ст.л.','Лук — ½ шт','Томатный соус — 100 г','Твёрдый сыр — 30 г'],
      steps:['Разрежьте кабачки пополам, выберите мякоть.','Смешайте фарш с рисом, луком и мякотью.','Наполните кабачки, залейте соусом.','Запекайте при 180°C 35 мин, посыпьте сыром.'] },
    { id:'l26', name:'Суши-боул с лососем', kcal:520, p:34, f:16, c:62,
      time:'20 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Рис — 90 г','Лосось с/с — 120 г','Авокадо — ½ шт','Огурец — ½ шт','Кунжут — 1 ч.л.','Соевый соус, рисовый уксус'],
      steps:['Сварите рис, заправьте уксусом.','Нарежьте лосось, авокадо и огурец.','Выложите рис в миску, сверху лосось и овощи.','Посыпьте кунжутом, сбрызните соевым соусом.'] },
    { id:'l27', name:'Котлеты из чечевицы', kcal:380, p:18, f:8, c:60,
      time:'35 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Красная чечевица — 150 г','Лук — ½ шт','Морковь — 1 шт','Чеснок — 2 зубчика','Зира, кориандр','Оливковое масло — 1 ч.л.'],
      steps:['Отварите чечевицу 15 мин до готовности.','Обжарьте лук, морковь и чеснок.','Смешайте с чечевицей и специями, слепите котлеты.','Запеките при 200°C 20 мин.'] },
    { id:'l28', name:'Минестроне', kcal:320, p:12, f:6, c:56,
      time:'40 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Фасоль белая конс. — 100 г','Цукини — 1 шт','Морковь — 1 шт','Сельдерей — 1 стебель','Помидоры — 2 шт','Паста мелкая — 40 г','Пармезан — 10 г'],
      steps:['Обжарьте лук и сельдерей 5 мин.','Добавьте морковь и цукини, готовьте 5 мин.','Добавьте помидоры, фасоль и 800 мл воды, варите 15 мин.','Добавьте пасту, варите до готовности.','Посыпьте пармезаном.'] },
    { id:'l29', name:'Карри с нутом и шпинатом', kcal:440, p:18, f:14, c:62,
      time:'25 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Нут конс. — 200 г','Шпинат — 100 г','Томаты — 2 шт','Кокосовое молоко — 100 мл','Лук — 1 шт','Карри — 1 ч.л.','Чеснок, имбирь'],
      steps:['Обжарьте лук, чеснок и имбирь 3 мин.','Добавьте карри, томаты, тушите 5 мин.','Добавьте нут и кокосовое молоко, варите 10 мин.','Добавьте шпинат, прогрейте 2 мин.'] },
    { id:'l30', name:'Запечённая форель с лимоном', kcal:460, p:44, f:20, c:18,
      time:'30 мин', tags:['omni','flexitarian','mediterranean','keto'],
      ingredients:['Форель — 200 г','Лимон — ½ шт','Оливковое масло — 1 ст.л.','Укроп — пучок','Картофель молодой — 150 г','Розмарин, соль'],
      steps:['Натрите форель лимонным соком, маслом, укропом.','Выложите на противень с картофелем.','Запекайте при 200°C 20–25 мин.'] },
    { id:'l31', name:'Макароны по-флотски', kcal:560, p:36, f:16, c:66,
      time:'25 мин', tags:['omni','flexitarian'],
      ingredients:['Цельнозерновые макароны — 90 г','Говяжий фарш — 150 г','Лук — 1 шт','Томатная паста — 2 ст.л.','Чеснок, соль, перец'],
      steps:['Отварите макароны.','Обжарьте лук и фарш 8 мин.','Добавьте томатную пасту и чеснок, тушите 5 мин.','Смешайте с макаронами.'] },
    { id:'l32', name:'Вегетарианские голубцы', kcal:390, p:14, f:10, c:60,
      time:'55 мин', tags:['vegetarian','vegan','flexitarian'],
      ingredients:['Капуста белокочанная — 8 листьев','Рис — 80 г','Морковь — 1 шт','Лук — 1 шт','Нут — 80 г','Томатный соус — 200 мл'],
      steps:['Отварите капустные листья 3 мин.','Приготовьте начинку из риса, нута, лука и моркови.','Заверните начинку в листья.','Тушите в томатном соусе под крышкой 35 мин.'] },
  ],
  dinner: [
    { id:'d1', name:'Запечённая треска с картофелем', kcal:420, p:38, f:8, c:50,
      time:'35 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Треска — 200 г','Картофель — 2 шт','Помидор — 1 шт','Оливковое масло — 1 ст.л.','Лимон, укроп, соль'],
      steps:['Нарежьте картофель дольками, запекайте при 200°C 20 мин.','Выложите треску с помидором.','Сбрызните маслом и лимоном. Запекайте ещё 15 мин.'] },
    { id:'d2', name:'Куриный суп с вермишелью', kcal:320, p:28, f:8, c:32,
      time:'35 мин', tags:['omni','flexitarian'],
      ingredients:['Куриное филе — 150 г','Морковь — 1 шт','Лук — ½ шт','Вермишель — 40 г','Картофель — 1 шт','Лавровый лист, соль'],
      steps:['Отварите курицу с луком и морковью 20 мин.','Достаньте курицу, добавьте картофель.','Через 10 мин добавьте вермишель, варите 5 мин.','Верните нарезанную курицу.'] },
    { id:'d3', name:'Тефтели из индейки с овощным рагу', kcal:440, p:40, f:14, c:38,
      time:'40 мин', tags:['omni','flexitarian'],
      ingredients:['Фарш индейки — 200 г','Лук — ½ шт','Кабачок — 150 г','Перец болгарский — 1 шт','Томатный соус — 100 г','Рис — 2 ст.л.'],
      steps:['Смешайте фарш с луком, рисом и специями. Сформируйте тефтели.','Обжарьте кабачок и перец 5 мин.','Выложите тефтели к овощам, залейте соусом.','Тушите под крышкой 25 мин.'] },
    { id:'d4', name:'Стир-фрай с тофу и овощами', kcal:360, p:20, f:14, c:42,
      time:'20 мин', tags:['vegan','vegetarian','flexitarian'],
      ingredients:['Тофу твёрдый — 200 г','Брокколи — 150 г','Морковь — 1 шт','Болгарский перец — 1 шт','Соевый соус — 2 ст.л.','Кунжутное масло — 1 ч.л.'],
      steps:['Нарежьте тофу, обжарьте до золотистости.','Добавьте овощи, жарьте на сильном огне 5–7 мин.','Заправьте соевым соусом и кунжутным маслом.'] },
    { id:'d5', name:'Гречотто с грибами', kcal:400, p:14, f:10, c:64,
      time:'25 мин', tags:['vegetarian','vegan','omni','flexitarian'],
      ingredients:['Гречка — 100 г','Шампиньоны — 200 г','Лук — 1 шт','Чеснок — 2 зубчика','Масло — 10 г','Тимьян, соль'],
      steps:['Обжарьте лук и чеснок 3 мин.','Добавьте грибы, жарьте 8 мин.','Добавьте гречку и 250 мл воды, варите 15 мин.','Добавьте масло и тимьян.'] },
    { id:'d6', name:'Рыбные котлеты с пюре и салатом', kcal:460, p:36, f:14, c:48,
      time:'40 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Минтай — 250 г','Лук — ½ шт','Яйцо — 1 шт','Картофель — 3 шт','Молоко — 50 мл','Огурец, зелень'],
      steps:['Прокрутите рыбу с луком, добавьте яйцо. Сформируйте котлеты.','Запеките при 180°C 25 мин.','Сварите картофель, разомните с молоком.','Подайте с огурцом и зеленью.'] },
    { id:'d7', name:'Фасоль с томатами и зеленью', kcal:340, p:16, f:6, c:58,
      time:'20 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Белая фасоль конс. — 200 г','Томаты — 2 шт','Чеснок — 2 зубчика','Шпинат — 80 г','Оливковое масло — 1 ст.л.','Базилик, орегано'],
      steps:['Обжарьте чеснок в масле 1 мин.','Добавьте томаты, тушите 5 мин.','Добавьте фасоль, прогрейте 5 мин.','Добавьте шпинат, перемешайте.'] },
    { id:'d8', name:'Куриные бёдра с гречкой', kcal:530, p:42, f:20, c:42,
      time:'45 мин', tags:['omni','flexitarian'],
      ingredients:['Куриные бёдра (без кожи) — 200 г','Гречка — 90 г','Лук — 1 шт','Морковь — 1 шт','Чеснок — 2 зубчика','Соевый соус — 1 ст.л.'],
      steps:['Замаринуйте бёдра в соевом соусе 20 мин.','Запеките при 180°C 35 мин.','Обжарьте лук и морковь, отварите гречку.','Подайте вместе.'] },
    { id:'d9', name:'Паэлья с морепродуктами', kcal:550, p:36, f:12, c:72,
      time:'40 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Рис арборио — 100 г','Мидии — 100 г','Креветки — 80 г','Кальмар — 60 г','Болгарский перец — 1 шт','Шафран — щепотка','Бульон — 400 мл'],
      steps:['Обжарьте перец в масле 3 мин.','Добавьте рис, обжарьте 2 мин.','Влейте бульон с шафраном, варите 15 мин.','Выложите морепродукты, накройте, готовьте ещё 8 мин.'] },
    { id:'d10', name:'Лазанья с рикоттой и шпинатом', kcal:520, p:26, f:20, c:62,
      time:'55 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Листы лазаньи — 100 г','Рикотта — 150 г','Шпинат — 200 г','Томатный соус — 200 г','Пармезан — 30 г','Мускатный орех'],
      steps:['Смешайте рикотту со шпинатом и мускатным орехом.','Чередуйте слои: томатный соус, листы, начинка.','Посыпьте пармезаном.','Запекайте при 180°C 40 мин.'] },
    { id:'d11', name:'Тушёная говядина с овощами', kcal:520, p:44, f:20, c:38,
      time:'1 ч 20 мин', tags:['omni','keto'],
      ingredients:['Говядина (лопатка) — 200 г','Морковь — 1 шт','Картофель — 2 шт','Лук — 1 шт','Томатная паста — 1 ст.л.','Лавровый лист, тимьян'],
      steps:['Обжарьте говядину кубиками до корочки.','Добавьте лук, морковь, тушите 10 мин.','Добавьте картофель, томатную пасту и 300 мл воды.','Тушите под крышкой 1 час.'] },
    { id:'d12', name:'Запечённые овощи с хумусом', kcal:360, p:10, f:14, c:50,
      time:'35 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Баклажан — 1 шт','Болгарский перец — 2 шт','Цукини — 1 шт','Оливковое масло — 1 ст.л.','Хумус — 60 г','Зелень, лимон'],
      steps:['Нарежьте овощи, смажьте маслом.','Запекайте при 200°C 25–30 мин.','Подайте с хумусом и лимонным соком.'] },
    { id:'d13', name:'Индейка с брюссельской капустой', kcal:470, p:48, f:14, c:36,
      time:'40 мин', tags:['omni','flexitarian','keto'],
      ingredients:['Филе индейки — 200 г','Брюссельская капуста — 200 г','Бекон — 30 г','Чеснок — 2 зубчика','Оливковое масло — 1 ст.л.','Бальзамик — 1 ч.л.'],
      steps:['Разрежьте капусту пополам, смажьте маслом.','Заверните индейку с чесноком, запеките при 180°C 30 мин.','Обжарьте капусту с беконом 10 мин.','Полейте бальзамиком.'] },
    { id:'d14', name:'Суп из чечевицы с колбасой', kcal:450, p:28, f:16, c:50,
      time:'35 мин', tags:['omni','flexitarian'],
      ingredients:['Зелёная чечевица — 100 г','Охотничьи колбаски — 80 г','Морковь — 1 шт','Лук — 1 шт','Помидоры конс. — 200 г','Копчёная паприка, тимьян'],
      steps:['Обжарьте колбаски ломтиками, отложите.','Обжарьте лук и морковь 5 мин.','Добавьте чечевицу, помидоры, специи и 700 мл воды.','Варите 25 мин, добавьте колбаски.'] },
    { id:'d15', name:'Рататуй', kcal:280, p:6, f:10, c:40,
      time:'50 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Баклажан — 1 шт','Цукини — 1 шт','Помидоры — 3 шт','Болгарский перец — 1 шт','Лук — 1 шт','Оливковое масло — 2 ст.л.','Прованские травы, чеснок'],
      steps:['Тонко нарежьте все овощи кружочками.','Обжарьте лук с чесноком и травами 5 мин в форме.','Выложите чередующиеся кружочки овощей в форму.','Сбрызните маслом, запекайте при 180°C 40 мин.'] },
    { id:'d16', name:'Телятина с зелёной фасолью', kcal:490, p:44, f:22, c:28,
      time:'35 мин', tags:['omni','keto'],
      ingredients:['Телятина (эскалоп) — 200 г','Зелёная фасоль — 200 г','Чеснок — 2 зубчика','Сливочное масло — 10 г','Лимон, тимьян, соль'],
      steps:['Отбейте телятину, посолите, поперчите.','Обжарьте по 3 мин с каждой стороны на масле с чесноком.','Бланшируйте фасоль 3 мин.','Подайте вместе с лимоном.'] },
    { id:'d17', name:'Запечённая цветная капуста с соусом', kcal:310, p:10, f:16, c:32,
      time:'35 мин', tags:['vegetarian','vegan','flexitarian','mediterranean','keto'],
      ingredients:['Цветная капуста — 400 г','Нутовая мука — 2 ст.л.','Куркума — ½ ч.л.','Оливковое масло — 1 ст.л.','Тахини — 2 ст.л.','Лимон, чеснок, петрушка'],
      steps:['Разберите капусту на соцветия, смажьте маслом с куркумой.','Запекайте при 200°C 25 мин.','Смешайте тахини с лимоном и чесноком для соуса.','Подайте капусту с соусом.'] },
    { id:'d18', name:'Долма в виноградных листьях', kcal:420, p:18, f:16, c:52,
      time:'55 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Виноградные листья — 20 шт','Рис — 80 г','Фарш баранина/говядина — 100 г','Лук — 1 шт','Мята, укроп','Лимон, оливковое масло'],
      steps:['Смешайте фарш с рисом, луком и зеленью.','Заверните в листья.','Плотно уложите в кастрюлю, залейте бульоном.','Тушите на малом огне 40 мин.'] },
    { id:'d19', name:'Котлеты из шпината и нута', kcal:370, p:16, f:10, c:54,
      time:'30 мин', tags:['vegan','vegetarian','flexitarian','mediterranean'],
      ingredients:['Нут конс. — 200 г','Шпинат — 150 г','Лук — ½ шт','Нутовая мука — 3 ст.л.','Зира, кориандр, чеснок'],
      steps:['Измельчите нут в пюре.','Обжарьте шпинат с луком 3 мин.','Смешайте всё с мукой и специями, слепите котлеты.','Запеките при 200°C 20 мин.'] },
    { id:'d20', name:'Лапша соба с курицей', kcal:480, p:36, f:10, c:62,
      time:'25 мин', tags:['omni','flexitarian'],
      ingredients:['Лапша соба — 80 г','Куриное филе — 150 г','Шпинат — 60 г','Грибы шиитаке — 80 г','Соевый соус — 2 ст.л.','Кунжутное масло — 1 ч.л.'],
      steps:['Отварите лапшу 5 мин.','Обжарьте курицу с грибами 8 мин.','Добавьте шпинат, тушите 2 мин.','Смешайте с лапшой, заправьте соусом и кунжутным маслом.'] },
    { id:'d21', name:'Запечённые фрикадельки с рисом', kcal:510, p:36, f:16, c:56,
      time:'40 мин', tags:['omni','flexitarian'],
      ingredients:['Фарш говяжий — 200 г','Рис — 80 г','Лук — ½ шт','Яйцо — 1 шт','Томатный соус — 150 г','Специи, зелень'],
      steps:['Смешайте фарш с луком, яйцом и специями. Слепите фрикадельки.','Выложите в форму с рисом и соусом.','Залейте 150 мл воды.','Запекайте при 180°C 35 мин.'] },
    { id:'d22', name:'Тофу карри с рисом', kcal:430, p:18, f:14, c:60,
      time:'25 мин', tags:['vegan','vegetarian','flexitarian'],
      ingredients:['Тофу — 180 г','Рис — 80 г','Кокосовое молоко — 150 мл','Болгарский перец — 1 шт','Шпинат — 60 г','Паста карри — 1 ст.л.','Чеснок, имбирь'],
      steps:['Отварите рис.','Обжарьте тофу до корочки.','Обжарьте чеснок и имбирь, добавьте пасту карри.','Влейте молоко, добавьте перец, тофу и шпинат, тушите 10 мин.','Подайте с рисом.'] },
    { id:'d23', name:'Сёмга в сливочном соусе', kcal:520, p:40, f:30, c:18,
      time:'20 мин', tags:['omni','flexitarian','mediterranean','keto'],
      ingredients:['Сёмга — 200 г','Сливки 20% — 80 мл','Чеснок — 2 зубчика','Шпинат — 80 г','Лимон — ¼ шт','Масло оливковое — 1 ч.л.'],
      steps:['Обжарьте рыбу по 3 мин с каждой стороны.','Обжарьте чеснок, влейте сливки, варите 3 мин.','Добавьте шпинат и лимонный сок.','Полейте рыбу соусом.'] },
    { id:'d24', name:'Пелёдка солёная с картофелем', kcal:380, p:26, f:16, c:34,
      time:'20 мин', tags:['omni','flexitarian'],
      ingredients:['Сельдь слабосолёная — 150 г','Картофель — 3 шт','Лук красный — ½ шт','Масло растительное — 1 ч.л.','Укроп, уксус'],
      steps:['Отварите картофель в кожуре 20 мин.','Нарежьте сельдь и лук.','Подайте с картофелем, полейте маслом, посыпьте укропом.'] },
    { id:'d25', name:'Куриный стейк с руколой и пармезаном', kcal:450, p:46, f:22, c:14,
      time:'20 мин', tags:['omni','flexitarian','mediterranean','keto'],
      ingredients:['Куриная грудка — 200 г','Руккола — 60 г','Пармезан — 25 г','Помидоры черри — 80 г','Оливковое масло — 1 ст.л.','Бальзамический уксус — 1 ч.л.'],
      steps:['Отбейте грудку, посолите, поперчите.','Обжарьте по 4–5 мин с каждой стороны.','Подайте на подушке из руколы с черри.','Сбрызните маслом и бальзамиком, посыпьте пармезаном.'] },
    { id:'d26', name:'Мисо-суп с тофу и водорослями', kcal:240, p:14, f:8, c:28,
      time:'10 мин', tags:['vegan','vegetarian','flexitarian'],
      ingredients:['Мисо-паста — 2 ст.л.','Тофу шёлковый — 100 г','Водоросли вакамэ — 5 г','Зелёный лук — 2 пера','Даши-бульон — 500 мл'],
      steps:['Доведите бульон до кипения (не кипятить).','Растворите мисо в небольшом количестве бульона.','Добавьте тофу кубиками, водоросли и лук.','Влейте мисо, сразу подавайте.'] },
    { id:'d27', name:'Курица в томатно-базиликовом соусе', kcal:460, p:44, f:16, c:32,
      time:'30 мин', tags:['omni','flexitarian','mediterranean'],
      ingredients:['Куриное филе — 200 г','Помидоры — 2 шт','Базилик — 10 г','Чеснок — 2 зубчика','Оливковое масло — 1 ст.л.','Каперсы — 1 ч.л.'],
      steps:['Обжарьте курицу до корочки 5 мин, достаньте.','Обжарьте чеснок, добавьте помидоры, тушите 10 мин.','Добавьте курицу и каперсы, тушите 12 мин.','Добавьте базилик перед подачей.'] },
    { id:'d28', name:'Гороховый суп', kcal:350, p:18, f:8, c:52,
      time:'1 ч', tags:['omni','flexitarian'],
      ingredients:['Горох колотый — 150 г','Картофель — 2 шт','Морковь — 1 шт','Лук — 1 шт','Копчёная грудинка — 50 г','Лавровый лист, соль'],
      steps:['Замочите горох на 2 часа.','Отварите с грудинкой 40 мин.','Добавьте картофель, морковь и лук, варите ещё 20 мин.','Разомните часть гороха вилкой.'] },
    { id:'d29', name:'Запечённые куриные крылья', kcal:480, p:38, f:28, c:18,
      time:'45 мин', tags:['omni','keto'],
      ingredients:['Куриные крылья — 300 г','Мёд — 1 ст.л.','Соевый соус — 2 ст.л.','Чеснок — 2 зубчика','Имбирь — 5 г','Кунжут'],
      steps:['Смешайте мёд, соус, чеснок и имбирь.','Замаринуйте крылья на 30 мин.','Запекайте при 200°C 35 мин, переворачивая.','Посыпьте кунжутом.'] },
    { id:'d30', name:'Пицца на цветной капусте', kcal:380, p:20, f:18, c:34,
      time:'45 мин', tags:['vegetarian','omni','flexitarian','keto'],
      ingredients:['Цветная капуста — 400 г','Яйца — 2 шт','Моцарелла — 60 г','Томатный соус — 60 г','Сладкий перец, оливки, базилик'],
      steps:['Измельчите капусту в блендере, отожмите.','Смешайте с яйцами, сформируйте корж.','Запекайте 20 мин при 200°C.','Добавьте соус, сыр и начинку.','Запекайте ещё 12 мин.'] },
    { id:'d31', name:'Запечённая баранина с розмарином', kcal:580, p:44, f:36, c:14,
      time:'1 ч 10 мин', tags:['omni','mediterranean','keto'],
      ingredients:['Баранина (каре) — 200 г','Картофель — 2 шт','Розмарин — 2 веточки','Чеснок — 3 зубчика','Оливковое масло — 1 ст.л.','Лимон, соль, перец'],
      steps:['Натрите мясо чесноком, розмарином и маслом.','Нарежьте картофель дольками.','Запекайте при 200°C 25 мин (розовый) или 35 мин (полностью).','Дайте отдохнуть 5 мин.'] },
    { id:'d32', name:'Морковные оладьи с йогуртом', kcal:310, p:10, f:8, c:50,
      time:'20 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Морковь — 2 шт','Яйцо — 1 шт','Мука — 4 ст.л.','Лук зелёный — 20 г','Кефир — 50 мл','Греческий йогурт — 80 г'],
      steps:['Натрите морковь, смешайте с яйцом, мукой, луком и кефиром.','Жарьте оладьи по 3 мин с каждой стороны.','Подайте с йогуртом и зеленью.'] },
  ],
  snack: [
    { id:'s1', name:'Яблоко с арахисовой пастой', kcal:220, p:6, f:10, c:28,
      time:'2 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Яблоко — 1 шт','Арахисовая паста — 1 ст.л.'],
      steps:['Нарежьте яблоко дольками. Используйте пасту как дип.'] },
    { id:'s2', name:'Творог с орехами и мёдом', kcal:240, p:18, f:10, c:18,
      time:'3 мин', tags:['vegetarian','omni'],
      ingredients:['Творог 5% — 150 г','Кешью или миндаль — 20 г','Мёд — 1 ч.л.'],
      steps:['Выложите творог в миску, добавьте орехи и мёд.'] },
    { id:'s3', name:'Хумус с овощными палочками', kcal:180, p:8, f:8, c:20,
      time:'5 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Хумус — 60 г','Морковь — 1 шт','Огурец — ½ шт','Сельдерей — 1 стебель'],
      steps:['Нарежьте овощи палочками. Подайте с хумусом.'] },
    { id:'s4', name:'Протеиновый смузи', kcal:280, p:24, f:5, c:35,
      time:'5 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Банан — ½ шт','Молоко — 200 мл','Греческий йогурт — 100 г','Какао — 1 ч.л.'],
      steps:['Взбейте все ингредиенты блендером.'] },
    { id:'s5', name:'Горсть орехов и сухофруктов', kcal:200, p:5, f:14, c:18,
      time:'1 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Грецкие орехи — 15 г','Миндаль — 15 г','Чернослив — 2 шт','Инжир — 1 шт'],
      steps:['Смешайте все ингредиенты.'] },
    { id:'s6', name:'Рисовые хлебцы с авокадо', kcal:190, p:4, f:10, c:22,
      time:'3 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Рисовые хлебцы — 3 шт','Авокадо — ¼ шт','Соль, перец, лимонный сок'],
      steps:['Разомните авокадо, посолите, добавьте лимонный сок.','Намажьте на хлебцы.'] },
    { id:'s7', name:'Яйцо всмятку с огурцом', kcal:130, p:10, f:8, c:4,
      time:'8 мин', tags:['vegetarian','omni','keto'],
      ingredients:['Яйцо — 1 шт','Огурец — 1 шт','Соль'],
      steps:['Варите яйцо 6 мин. Подайте с огурцом.'] },
    { id:'s8', name:'Нарезка сыра с виноградом', kcal:210, p:10, f:14, c:14,
      time:'3 мин', tags:['vegetarian','omni','keto'],
      ingredients:['Твёрдый сыр — 40 г','Виноград — 80 г','Крекеры — 2 шт'],
      steps:['Нарежьте сыр, выложите с виноградом и крекерами.'] },
    { id:'s9', name:'Греческий йогурт с семенами', kcal:190, p:14, f:7, c:18,
      time:'3 мин', tags:['vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Греческий йогурт 0% — 200 г','Семена подсолнуха — 15 г','Семена тыквы — 10 г','Мёд — ½ ч.л.'],
      steps:['Смешайте йогурт с семенами, полейте мёдом.'] },
    { id:'s10', name:'Дольки апельсина с миндалём', kcal:170, p:5, f:8, c:20,
      time:'3 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Апельсин — 1 шт','Миндаль — 20 г'],
      steps:['Очистите апельсин, разделите на дольки.','Подайте с миндалём.'] },
    { id:'s11', name:'Тост с рикоттой и огурцом', kcal:200, p:10, f:8, c:24,
      time:'5 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Ржаной хлеб — 1 ломтик','Рикотта — 60 г','Огурец — ½ шт','Зелень, соль'],
      steps:['Поджарьте хлеб.','Намажьте рикотту.','Выложите нарезанный огурец и зелень.'] },
    { id:'s12', name:'Банан с арахисовой пастой', kcal:250, p:8, f:10, c:34,
      time:'2 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Банан — 1 шт','Арахисовая паста — 1 ст.л.'],
      steps:['Нарежьте банан, подайте с пастой.'] },
    { id:'s13', name:'Горох нут жареный', kcal:170, p:9, f:5, c:24,
      time:'25 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Нут конс. — 150 г','Оливковое масло — 1 ч.л.','Паприка, зира, соль'],
      steps:['Просушите нут, смешайте с маслом и специями.','Запекайте при 200°C 20 мин до хруста.'] },
    { id:'s14', name:'Эдамамэ с морской солью', kcal:150, p:12, f:5, c:14,
      time:'5 мин', tags:['vegan','vegetarian','omni','flexitarian'],
      ingredients:['Эдамамэ замороженные — 150 г','Морская соль — щепотка'],
      steps:['Отварите или разогрейте эдамамэ 4 мин.','Посыпьте морской солью.'] },
    { id:'s15', name:'Кефир с ягодами', kcal:160, p:6, f:2, c:28,
      time:'2 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Кефир 1% — 200 мл','Замороженные ягоды — 100 г'],
      steps:['Разморозьте ягоды.','Выложите в стакан кефира или взбейте блендером.'] },
    { id:'s16', name:'Сельдерей с миндальной пастой', kcal:130, p:5, f:8, c:10,
      time:'3 мин', tags:['vegan','vegetarian','omni','flexitarian','keto'],
      ingredients:['Стебли сельдерея — 3 шт','Миндальная паста — 1 ст.л.'],
      steps:['Нарежьте сельдерей на палочки.','Наполните бороздки миндальной пастой.'] },
    { id:'s17', name:'Протеиновые шары из овсянки', kcal:230, p:12, f:8, c:28,
      time:'15 мин', tags:['vegetarian','omni','flexitarian'],
      ingredients:['Овсяные хлопья — 60 г','Арахисовая паста — 2 ст.л.','Мёд — 1 ст.л.','Шоколадные чипсы — 10 г','Ванилин — щепотка'],
      steps:['Смешайте все ингредиенты.','Скатайте шары размером с грецкий орех.','Уберите в холодильник на 30 мин.'] },
    { id:'s18', name:'Зелёный смузи', kcal:180, p:5, f:4, c:34,
      time:'5 мин', tags:['vegan','vegetarian','omni','flexitarian','mediterranean'],
      ingredients:['Шпинат — 50 г','Банан — ½ шт','Яблоко — ½ шт','Огурец — ¼ шт','Вода — 150 мл','Лимонный сок — 1 ч.л.'],
      steps:['Взбейте все ингредиенты в блендере.','Подавайте сразу.'] },
    { id:'s19', name:'Чипсы из нори с кунжутом', kcal:110, p:5, f:5, c:12,
      time:'10 мин', tags:['vegan','vegetarian','omni','flexitarian','keto'],
      ingredients:['Листы нори — 4 шт','Кунжутное масло — ½ ч.л.','Кунжут — 1 ч.л.','Соль'],
      steps:['Нарежьте нори квадратами.','Смажьте маслом, посыпьте кунжутом и солью.','Подсушите в духовке при 150°C 5 мин.'] },
    { id:'s20', name:'Моцарелла с помидорами черри', kcal:200, p:12, f:14, c:6,
      time:'3 мин', tags:['vegetarian','omni','keto','mediterranean'],
      ingredients:['Моцарелла мини — 80 г','Помидоры черри — 100 г','Базилик — 5 листиков','Оливковое масло — ½ ч.л.','Соль, перец'],
      steps:['Нарежьте черри пополам.','Выложите с моцареллой и базиликом.','Сбрызните маслом.'] },
  ]
};

const _DAYS = ['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const _DAYS_SHORT = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

/* ── Generate week plan ── */
function _buildWeekPlan(targetKcal, diet) {
  // Distribution: breakfast 25%, lunch 35%, dinner 30%, snack 10%
  const targets = {
    breakfast: Math.round(targetKcal * 0.25),
    lunch:     Math.round(targetKcal * 0.35),
    dinner:    Math.round(targetKcal * 0.30),
    snack:     Math.round(targetKcal * 0.10),
  };

  function bestFit(pool, target, dietKey) {
    const filtered = pool.filter(r => !dietKey || dietKey === 'omni' || r.tags.includes(dietKey));
    const src = filtered.length ? filtered : pool; // fallback
    // pick the one closest to target
    return src.slice().sort((a, b) => Math.abs(a.kcal - target) - Math.abs(b.kcal - target))[0];
  }

  // Rotate recipes across days so we don't repeat
  function rotatePick(pool, dayIdx, target, dietKey) {
    const filtered = (pool.filter(r => !dietKey || dietKey === 'omni' || r.tags.includes(dietKey)));
    const src = filtered.length ? filtered : pool;
    // sort by closeness to target, then rotate by day
    const sorted = src.slice().sort((a, b) => Math.abs(a.kcal - target) - Math.abs(b.kcal - target));
    return sorted[dayIdx % sorted.length];
  }

  return _DAYS.map((day, i) => ({
    day,
    dayShort: _DAYS_SHORT[i],
    breakfast: rotatePick(_recipes.breakfast, i,   targets.breakfast, diet),
    lunch:     rotatePick(_recipes.lunch,     i,   targets.lunch,     diet),
    dinner:    rotatePick(_recipes.dinner,    i,   targets.dinner,    diet),
    snack:     rotatePick(_recipes.snack,     i+2, targets.snack,     diet),
  }));
}

/* ── Render helpers ── */
function _macroBar(p, f, c) {
  const total = p*4 + f*9 + c*4 || 1;
  const pp = Math.round(p*4/total*100);
  const fp = Math.round(f*9/total*100);
  const cp = 100-pp-fp;
  return `<div style="display:flex;height:6px;border-radius:3px;overflow:hidden;margin:.35rem 0">
    <div style="width:${pp}%;background:var(--ocean)"></div>
    <div style="width:${fp}%;background:var(--sunshine)"></div>
    <div style="width:${cp}%;background:var(--sage-light)"></div>
  </div>
  <div style="display:flex;gap:.75rem;font-size:11px;color:var(--warm-gray)">
    <span style="color:var(--ocean)">Б ${p}г</span>
    <span style="color:var(--sunshine)">Ж ${f}г</span>
    <span style="color:var(--sage-dark)">У ${c}г</span>
  </div>`;
}

function _mealCard(meal, label, icon) {
  if (!meal) return '';
  return `<div class="mp-meal-card" onclick="showMealRecipe('${meal.id}')">
    <div class="mp-meal-label">${icon} ${label}</div>
    <div class="mp-meal-name">${meal.name}</div>
    <div style="display:flex;align-items:center;gap:.5rem;margin:.25rem 0">
      <span style="font-size:13px;font-weight:700;color:var(--warm-black)">${meal.kcal} ккал</span>
      <span style="font-size:11px;color:var(--warm-gray-light)">· ⏱ ${meal.time}</span>
    </div>
    ${_macroBar(meal.p, meal.f, meal.c)}
  </div>`;
}

window.render_mealplan = function() {
  const profile = getProfile();
  const targetKcal = calcCalories(profile);
  const targetP    = calcProtein(profile);
  const diet       = profile.diet || 'omni';
  const plan       = _buildWeekPlan(targetKcal, diet);

  // Day totals
  function dayTotal(d) {
    const meals = [d.breakfast, d.lunch, d.dinner, d.snack].filter(Boolean);
    return meals.reduce((acc, m) => ({
      kcal: acc.kcal + m.kcal,
      p: acc.p + m.p, f: acc.f + m.f, c: acc.c + m.c
    }), {kcal:0,p:0,f:0,c:0});
  }

  // Day tabs
  const dayTabs = plan.map((d, i) => {
    const tot = dayTotal(d);
    const pct = Math.round(tot.kcal / targetKcal * 100);
    const col = pct < 85 ? 'var(--ocean)' : pct <= 115 ? 'var(--sage)' : 'var(--accent)';
    return `<button class="tab-btn${i===0?' active':''}" onclick="switchTab('mp-tabs',${i})" style="min-width:56px">
      <div style="font-weight:700;font-size:13px">${d.dayShort}</div>
      <div style="font-size:11px;color:${col};margin-top:1px">${tot.kcal} ккал</div>
    </button>`;
  }).join('');

  // Day panes
  const dayPanes = plan.map((d, i) => {
    const tot = dayTotal(d);
    const pct = Math.round(tot.kcal / targetKcal * 100);
    const diffText = tot.kcal >= targetKcal
      ? `+${tot.kcal - targetKcal} от нормы`
      : `${targetKcal - tot.kcal} до нормы`;
    const diffColor = Math.abs(pct-100) <= 10 ? 'var(--sage)' : 'var(--accent)';
    return `<div class="tab-pane${i===0?' active':''}">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem;margin-bottom:1rem">
        <div>
          <span style="font-size:1.5rem;font-weight:700;font-family:var(--font-serif)">${tot.kcal}</span>
          <span style="color:var(--warm-gray);font-size:14px"> / ${targetKcal} ккал</span>
        </div>
        <div style="font-size:13px;color:${diffColor};font-weight:600">${diffText}</div>
      </div>
      <div style="display:flex;height:8px;border-radius:4px;overflow:hidden;background:var(--cream-dark);margin-bottom:.75rem">
        <div style="width:${Math.min(pct,100)}%;background:${diffColor};transition:width .4s ease"></div>
      </div>
      ${_macroBar(tot.p, tot.f, tot.c)}
      <div style="font-size:12px;color:var(--warm-gray-light);margin-bottom:1.25rem">
        Норма белка: <strong style="color:var(--warm-black)">${targetP} г</strong> · Факт: <strong style="color:var(--ocean)">${tot.p} г</strong>
      </div>
      <div class="mp-meals-grid">
        ${_mealCard(d.breakfast, 'Завтрак', '🌅')}
        ${_mealCard(d.lunch,     'Обед',    '☀️')}
        ${_mealCard(d.dinner,    'Ужин',    '🌙')}
        ${_mealCard(d.snack,     'Перекус', '🍎')}
      </div>
    </div>`;
  }).join('');

  // Weekly summary
  const weekTotals = plan.map(dayTotal);
  const avgKcal = Math.round(weekTotals.reduce((s,d) => s+d.kcal, 0) / 7);
  const avgP    = Math.round(weekTotals.reduce((s,d) => s+d.p, 0) / 7);

  document.getElementById('page-mealplan').innerHTML = `
    <div class="section-header">
      <h2>🥘 План питания на неделю</h2>
      <p>Персональный рацион под ваши цели · ${targetKcal} ккал/день · ${targetP} г белка</p>
    </div>

    <div class="chips-row" style="margin-bottom:1.5rem">
      <div class="chip chip-sage"><span>🎯 Цель:</span><span class="chip-val">${profile.goalName || 'Здоровье'}</span></div>
      <div class="chip chip-ocean"><span>⚡ Калории:</span><span class="chip-val">${targetKcal} ккал</span></div>
      <div class="chip chip-accent"><span>💪 Белок:</span><span class="chip-val">${targetP} г</span></div>
      <div class="chip chip-sun"><span>🥗 Питание:</span><span class="chip-val">${profile.dietName || 'Всеядный'}</span></div>
    </div>

    <div class="info-box ib-sage" style="margin-bottom:1.5rem">
      <span class="ib-icon">📊</span>
      <p>Среднее за неделю: <strong>${avgKcal} ккал</strong> и <strong>${avgP} г белка</strong> в день.
      Нажмите на приём пищи, чтобы увидеть рецепт с ингредиентами и шагами приготовления.</p>
    </div>

    <div id="mp-tabs">
      <div class="tabs" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">${dayTabs}</div>
      <div class="tabs-body">${dayPanes}</div>
    </div>

    <div id="mp-recipe-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:200;display:none;align-items:center;justify-content:center;padding:1rem">
      <div style="background:#fff;border-radius:var(--radius);max-width:520px;width:100%;max-height:85vh;overflow-y:auto;padding:1.75rem;position:relative">
        <button onclick="document.getElementById('mp-recipe-modal').style.display='none'"
          style="position:absolute;top:1rem;right:1rem;font-size:1.25rem;background:none;border:none;cursor:pointer;color:var(--warm-gray)">✕</button>
        <div id="mp-recipe-content"></div>
      </div>
    </div>`;

  // Store plan globally for recipe modal
  window._mpPlan = plan;
};

window.showMealRecipe = function(id) {
  // find in all meals
  const all = [..._recipes.breakfast, ..._recipes.lunch, ..._recipes.dinner, ..._recipes.snack];
  const r = all.find(x => x.id === id);
  if (!r) return;

  const profile = getProfile();
  const targetKcal = calcCalories(profile);
  const pct = Math.round(r.kcal / targetKcal * 100);

  document.getElementById('mp-recipe-content').innerHTML = `
    <h3 style="margin-bottom:.25rem">${r.name}</h3>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem">
      <span class="tag tag-green">⏱ ${r.time}</span>
      <span class="tag">${r.kcal} ккал (${pct}% дневной нормы)</span>
    </div>
    <div style="display:flex;gap:1rem;margin-bottom:1.25rem">
      <div class="chip chip-ocean" style="flex:1;justify-content:center"><span>Белки</span><span class="chip-val">${r.p} г</span></div>
      <div class="chip chip-sun"   style="flex:1;justify-content:center"><span>Жиры</span><span class="chip-val">${r.f} г</span></div>
      <div class="chip chip-sage"  style="flex:1;justify-content:center"><span>Углев.</span><span class="chip-val">${r.c} г</span></div>
    </div>
    <h4 style="margin-bottom:.5rem">🛒 Ингредиенты</h4>
    <ul style="margin-bottom:1.25rem">${r.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
    <h4 style="margin-bottom:.5rem">👨‍🍳 Приготовление</h4>
    <ol>${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;

  const modal = document.getElementById('mp-recipe-modal');
  modal.style.display = 'flex';
};

})(); // end IIFE

/* ─── QUIZ ─── */
window.render_quiz = function() {
  document.getElementById('page-quiz').innerHTML = `
    <div class="section-header"><h2>Квиз по питанию</h2><p>Проверьте свои знания — 10 случайных вопросов</p></div>
    <div class="card">
      <div style="text-align:center;padding:1.5rem">
        <div style="font-size:3rem;margin-bottom:.75rem">🧠</div>
        <h3 style="margin-bottom:.5rem">Готовы проверить знания?</h3>
        <p style="margin-bottom:1.5rem">20+ вопросов о питании, нутриентах, нормах ВОЗ и научных фактах</p>
        <button class="btn btn-primary btn-lg" onclick="startQuiz()">Начать квиз</button>
      </div>
      <div id="quiz-body"></div>
    </div>`;
};

/* ─── BOOKMARKS ─── */
window.render_bookmarks = function() {
  const bm = getBookmarks();
  const el = document.getElementById('page-bookmarks');
  if (!bm.length) {
    el.innerHTML = `
      <div class="section-header"><h2>Избранное</h2><p>Сохранённые разделы</p></div>
      <div class="card" style="text-align:center;padding:2.5rem">
        <div style="font-size:3rem;margin-bottom:.75rem">⭐</div>
        <p>Нет сохранённых разделов.<br>Нажмите ☆ в верхней панели, чтобы добавить.</p>
      </div>`;
    return;
  }
  const cards = bm.map(id => `
    <div class="card" style="cursor:pointer;text-align:center;padding:1.25rem" onclick="showPage('${id}')">
      <div style="font-size:2rem;margin-bottom:.5rem">${sectionIcons[id]||'📄'}</div>
      <div style="font-weight:600;font-size:14px">${sectionNames[id]||id}</div>
    </div>`).join('');
  el.innerHTML = `
    <div class="section-header"><h2>Избранное</h2><p>${bm.length} сохранённых разделов</p></div>
    <div class="grid-auto">${cards}</div>`;
};

/* ─── SOURCES ─── */
window.render_sources = function() {
  const cards = sourcesData.map(s => `
    <a class="source-card" href="${s.url}" target="_blank" rel="noopener">
      <div class="src-num">${s.num}</div>
      <div class="src-info">
        <p class="src-org">${s.org}</p>
        <h4>${s.title}</h4>
        <span class="src-link">${s.domain}</span>
      </div>
    </a>`).join('');

  document.getElementById('page-sources').innerHTML = `
    <div class="section-header"><h2>Научные источники</h2><p>Официальные рекомендации и рецензируемые исследования, на которых основан гид</p></div>
    <div class="grid-2">${cards}</div>
    <div class="info-box ib-sage" style="margin-top:1.5rem"><span class="ib-icon">🔬</span><p>Все данные основаны на официальных рекомендациях международных организаций здравоохранения и рецензируемых публикациях. Последнее обновление: 2025–2026.</p></div>`;
};

/* ═════════════════════ GLOBALS ═════════════════════ */

// Called by topbar bookmark button (id="bm-toggle")
window.toggleBookmarkCurrent = function() {
  toggleBookmark(_currentPage);
  updateBookmarkUI(_currentPage);
  if (_currentPage === 'bookmarks') {
    _rendered['bookmarks'] = false;
    window.render_bookmarks && window.render_bookmarks();
  }
};

// Called by food popup overlay click / close button
window.closeFoodPopup = function() {
  // Remove any dynamically created overlays
  document.querySelectorAll('.food-popup-overlay').forEach(el => el.remove());
};

/* ═════════════════════ INIT ═════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  renderSidebarProfile();
  initSearch();
  updateBookmarkCount();
  setLang(currentLang);

  // Render home immediately
  _rendered['home'] = true;
  window.render_home();
  document.getElementById('page-home').classList.add('active');
  document.querySelectorAll('[data-page="home"]').forEach(n => n.classList.add('active'));

  // Sidebar toggle
  const hamburger = document.getElementById('hamburger');
  const sidebar    = document.getElementById('sidebar');
  const overlay    = document.getElementById('sidebar-overlay');
  hamburger?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });
  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });

  // Bookmark button (topbar)
  document.getElementById('bm-toggle')?.addEventListener('click', () => {
    window.toggleBookmarkCurrent();
  });
});
