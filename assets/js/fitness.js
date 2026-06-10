'use strict';

/* ═══════════════════════════════════════════════════════════
   FITNESS.JS — NutriMove fitness module
   • Exercise library (70 exercises, 10 muscle groups)
   • 5 goal-based workout programs
   • 1RM calculator, calories-burned calculator
   • localStorage key: nm-fitness
═══════════════════════════════════════════════════════════ */

const FM_KEY = 'nm-fitness';

/* ─── Persistence helpers ─── */
function fmGet() {
  try { return JSON.parse(localStorage.getItem(FM_KEY) || '{}'); } catch(e) { return {}; }
}
function fmSet(data) {
  localStorage.setItem(FM_KEY, JSON.stringify(data));
}
function fmLog(programId, weekIdx, dayIdx) {
  const d = fmGet();
  if (!d.done) d.done = {};
  const key = `${programId}-w${weekIdx}-d${dayIdx}`;
  d.done[key] = Date.now();
  fmSet(d);
  // Sync to Supabase if available
  if (typeof sbSaveFitnessLog === 'function') {
    sbSaveFitnessLog(programId, weekIdx, dayIdx).catch(e => console.error('[sb] fmLog:', e));
  }
  renderFitnessHome();
}
function fmIsDone(programId, weekIdx, dayIdx) {
  const d = fmGet();
  return !!(d.done && d.done[`${programId}-w${weekIdx}-d${dayIdx}`]);
}
function fmActiveProgram(programId) {
  const d = fmGet();
  d.active = programId;
  fmSet(d);
  // Sync to Supabase if available
  if (typeof sbSaveActiveProgram === 'function') {
    sbSaveActiveProgram(programId).catch(e => console.error('[sb] activeProgram:', e));
  }
}
function fmGetActive() {
  return fmGet().active || null;
}

/* ─── Muscle group colours ─── */
const MG_COLOR = {
  chest:    '#e8a598',
  back:     '#98b4c8',
  shoulders:'#b8a8d4',
  biceps:   '#a8c4b0',
  triceps:  '#c4b8a0',
  legs:     '#c8a898',
  glutes:   '#d4a8b4',
  core:     '#a8c8c4',
  cardio:   '#f0c070',
  mobility: '#b4d4a8',
};

/* ═══════════════════════════════════════════════════════════
   EXERCISE DATABASE — 70 exercises
═══════════════════════════════════════════════════════════ */
const EXERCISES = [
  /* ── CHEST ── */
  { id:'e01', name:'Жим штанги лёжа',       en:'Bench Press',           group:'chest',    equip:'barbell', level:'intermediate', muscles:'Грудь, трицепс, плечи',  desc:'Лягте на скамью, возьмите штангу хватом чуть шире плеч. Опустите до касания груди, выжмите вверх до полного выпрямления рук.', sets:'3–5', reps:'5–12', rest:120, tips:'Держите лопатки прижатыми. Не отрывайте ягодицы от скамьи.' },
  { id:'e02', name:'Жим гантелей лёжа',      en:'Dumbbell Bench Press',  group:'chest',    equip:'dumbbell', level:'beginner',    muscles:'Грудь, трицепс',         desc:'Лёжа на скамье, гантели на уровне груди. Жмите вверх, соединяя гантели над грудью.', sets:'3–4', reps:'8–15', rest:90,  tips:'Держите локти под углом 45°, не разводите их широко.' },
  { id:'e03', name:'Отжимания',               en:'Push-Up',               group:'chest',    equip:'none',     level:'beginner',    muscles:'Грудь, трицепс, кор',    desc:'Упор лёжа, руки чуть шире плеч. Опустите грудь до 5 см от пола, вернитесь вверх.', sets:'3–4', reps:'10–20', rest:60, tips:'Тело — прямая линия. Не провисайте в пояснице.' },
  { id:'e04', name:'Разводка гантелей лёжа', en:'Dumbbell Flyes',        group:'chest',    equip:'dumbbell', level:'intermediate', muscles:'Грудь (внутренняя)',     desc:'Лёжа на скамье с гантелями, опускайте руки в стороны с лёгким сгибом в локтях. Сводите над грудью.', sets:'3', reps:'12–15', rest:60, tips:'Контролируйте опускание, не бросайте вес.' },
  { id:'e05', name:'Кроссовер (блок)',        en:'Cable Crossover',       group:'chest',    equip:'machine',  level:'intermediate', muscles:'Грудь (нижняя)',        desc:'Из блочного тренажёра тяните рукояти вниз и к центру, сводя руки перед телом.', sets:'3', reps:'12–15', rest:60, tips:'Не сгибайте локти — руки почти прямые.' },
  { id:'e06', name:'Отжимания на брусьях',   en:'Dips',                  group:'chest',    equip:'none',     level:'intermediate', muscles:'Грудь, трицепс',         desc:'На брусьях наклонитесь слегка вперёд, опустите тело вниз и выжмите вверх.', sets:'3–4', reps:'8–12', rest:90, tips:'Наклон вперёд усиливает нагрузку на грудь.' },
  { id:'e07', name:'Жим в наклоне',          en:'Incline Bench Press',   group:'chest',    equip:'barbell',  level:'intermediate', muscles:'Верхняя грудь, плечи',  desc:'Скамья под углом 30–45°. Техника как у классического жима лёжа.', sets:'3–4', reps:'8–12', rest:90, tips:'Не берите слишком большой угол — больше 45° нагружает плечи.' },
  { id:'e08', name:'Сведение рук в тренажёре',en:'Pec Dec / Chest Fly',  group:'chest',    equip:'machine',  level:'beginner',    muscles:'Грудь (средняя)',        desc:'В тренажёре-бабочка сводите рукоятки перед грудью, чувствуя растяжение грудных мышц.', sets:'3', reps:'12–15', rest:60, tips:'В крайней точке задержитесь на секунду.' },

  /* ── BACK ── */
  { id:'e09', name:'Становая тяга',          en:'Deadlift',              group:'back',     equip:'barbell',  level:'advanced',    muscles:'Спина, ноги, ягодицы',  desc:'Стоя перед штангой, согнитесь в бёдрах (не в пояснице), возьмитесь за гриф, поднимите штангу, выпрямляясь.', sets:'3–5', reps:'3–8', rest:180, tips:'Держите спину ровной — нейтральный позвоночник обязателен.' },
  { id:'e10', name:'Подтягивания',           en:'Pull-Up',               group:'back',     equip:'none',     level:'intermediate', muscles:'Широчайшие, бицепс',    desc:'Хват сверху шире плеч. Подтяните грудь к перекладине, опуститесь контролируемо.', sets:'3–4', reps:'5–12', rest:90, tips:'Не раскачивайтесь. Избегайте рывков.' },
  { id:'e11', name:'Тяга штанги в наклоне',  en:'Barbell Row',           group:'back',     equip:'barbell',  level:'intermediate', muscles:'Широчайшие, ромбовидные', desc:'Наклон 45°, тяните штангу к поясу, сводя лопатки.', sets:'3–4', reps:'8–12', rest:90, tips:'Спина параллельна полу, поясница нейтральная.' },
  { id:'e12', name:'Тяга гантели одной рукой',en:'One-Arm DB Row',       group:'back',     equip:'dumbbell', level:'beginner',    muscles:'Широчайшие, бицепс',    desc:'Опирайтесь на скамью. Тяните гантель к бедру, ведя локоть вверх.', sets:'3', reps:'10–15', rest:60, tips:'Поворот туловища — нормально. Главное — тянуть локтём.' },
  { id:'e13', name:'Вертикальная тяга блока', en:'Lat Pulldown',         group:'back',     equip:'machine',  level:'beginner',    muscles:'Широчайшие',             desc:'Широкий хват, тяните рукоять к верхней части груди, сводя лопатки вниз.', sets:'3–4', reps:'10–15', rest:60, tips:'Не отклоняйтесь сильно назад.' },
  { id:'e14', name:'Горизонтальная тяга блока',en:'Cable Row',           group:'back',     equip:'machine',  level:'beginner',    muscles:'Ромбовидные, трапеции',  desc:'Тяните рукоять к животу, сводя лопатки в конечной точке.', sets:'3', reps:'12–15', rest:60, tips:'Не округляйте спину, тяните грудью вперёд.' },
  { id:'e15', name:'Гиперэкстензия',         en:'Back Extension',        group:'back',     equip:'machine',  level:'beginner',    muscles:'Разгибатели спины',      desc:'В тренажёре для гиперэкстензии наклонитесь вниз и вернитесь в прямое положение.', sets:'3', reps:'15–20', rest:60, tips:'Не переразгибайтесь вверх — достаточно нейтральной спины.' },
  { id:'e16', name:'Шраги с гантелями',      en:'DB Shrugs',             group:'back',     equip:'dumbbell', level:'beginner',    muscles:'Трапеции',               desc:'Гантели по бокам, поднимите плечи к ушам и задержитесь на секунду.', sets:'3', reps:'15–20', rest:45, tips:'Не вращайте плечами — только вертикальное движение.' },

  /* ── SHOULDERS ── */
  { id:'e17', name:'Жим штанги стоя',        en:'Overhead Press',        group:'shoulders',equip:'barbell',  level:'intermediate', muscles:'Дельты, трицепс',       desc:'Штанга на уровне ключиц, жмите строго вертикально, убирая голову назад.', sets:'3–5', reps:'5–10', rest:120, tips:'Не прогибайтесь в пояснице. Ягодицы напряжены.' },
  { id:'e18', name:'Жим гантелей сидя',      en:'DB Shoulder Press',     group:'shoulders',equip:'dumbbell', level:'beginner',    muscles:'Дельты, трицепс',        desc:'Сидя, гантели на уровне ушей, жмите вверх до почти полного выпрямления.', sets:'3–4', reps:'10–15', rest:60, tips:'Спина прямая, поясница не прогибается.' },
  { id:'e19', name:'Разводка в стороны',     en:'Lateral Raise',         group:'shoulders',equip:'dumbbell', level:'beginner',    muscles:'Средняя дельта',         desc:'Небольшой наклон вперёд, поднимите гантели в стороны до уровня плеч.', sets:'3–4', reps:'12–20', rest:45, tips:'Локти слегка согнуты. Не поднимайте выше плеч.' },
  { id:'e20', name:'Тяга штанги к подбородку',en:'Upright Row',          group:'shoulders',equip:'barbell',  level:'intermediate', muscles:'Трапеции, средняя дельта', desc:'Узкий хват, тяните штангу вертикально вдоль тела к подбородку.', sets:'3', reps:'10–12', rest:60, tips:'Локти выше кистей в верхней точке.' },
  { id:'e21', name:'Разводка в наклоне',     en:'Rear Delt Fly',         group:'shoulders',equip:'dumbbell', level:'beginner',    muscles:'Задняя дельта',          desc:'Наклон 45–90°, разводите руки в стороны, ведя локти вверх.', sets:'3', reps:'15–20', rest:45, tips:'Не поднимайте корпус, сохраняйте наклон.' },
  { id:'e22', name:'Жим Арнольда',           en:'Arnold Press',          group:'shoulders',equip:'dumbbell', level:'intermediate', muscles:'Все пучки дельты',       desc:'Начните с гантелями ладонями к себе, вращайте при жиме наружу.', sets:'3', reps:'10–12', rest:60, tips:'Медленно — контроль движения важнее веса.' },
  { id:'e23', name:'Подъём перед собой',     en:'Front Raise',           group:'shoulders',equip:'dumbbell', level:'beginner',    muscles:'Передняя дельта',        desc:'Попеременно поднимайте гантель перед собой до уровня глаз.', sets:'3', reps:'12–15', rest:45, tips:'Не используйте инерцию, не кидайте руку.' },

  /* ── BICEPS ── */
  { id:'e24', name:'Сгибание рук со штангой',en:'Barbell Curl',          group:'biceps',   equip:'barbell',  level:'beginner',    muscles:'Бицепс',                 desc:'Гриф хватом снизу на ширине плеч. Сгибайте руки, не двигая локтями.', sets:'3–4', reps:'8–12', rest:60, tips:'Локти прижаты к корпусу. Не раскачивайтесь.' },
  { id:'e25', name:'Сгибание с гантелями',   en:'Dumbbell Curl',         group:'biceps',   equip:'dumbbell', level:'beginner',    muscles:'Бицепс, брахиалис',      desc:'Попеременно или одновременно поднимайте гантели с супинацией запястья.', sets:'3', reps:'10–15', rest:60, tips:'Поворачивайте ладонь вверх в верхней точке.' },
  { id:'e26', name:'Молотковые сгибания',    en:'Hammer Curl',           group:'biceps',   equip:'dumbbell', level:'beginner',    muscles:'Брахиалис, бицепс',      desc:'Нейтральный хват (ладони друг к другу), поднимайте гантели.', sets:'3', reps:'10–15', rest:60, tips:'Отлично прокачивает брахиалис — увеличивает «пик» бицепса.' },
  { id:'e27', name:'Сгибание на скамье Скотта',en:'Preacher Curl',       group:'biceps',   equip:'machine',  level:'intermediate', muscles:'Нижняя часть бицепса', desc:'Оприте плечи на подставку под углом 45°. Сгибайте руки без читинга.', sets:'3', reps:'10–12', rest:60, tips:'Полный диапазон движения важнее веса.' },
  { id:'e28', name:'Концентрационное сгибание',en:'Concentration Curl',  group:'biceps',   equip:'dumbbell', level:'beginner',    muscles:'Вершина бицепса',        desc:'Сидя, локоть упирается во внутреннюю поверхность бедра. Сгибайте руку изолированно.', sets:'2–3', reps:'12–15', rest:45, tips:'Максимальное сжатие в верхней точке.' },

  /* ── TRICEPS ── */
  { id:'e29', name:'Жим узким хватом',       en:'Close-Grip Bench Press',group:'triceps',  equip:'barbell',  level:'intermediate', muscles:'Трицепс, грудь',        desc:'Гриф хватом 30–40 см. Техника жима лёжа — нагрузка смещается на трицепс.', sets:'3–4', reps:'8–12', rest:90, tips:'Локти прижаты к корпусу, не разводите.' },
  { id:'e30', name:'Разгибание из-за головы',en:'Overhead Triceps Ext',  group:'triceps',  equip:'dumbbell', level:'beginner',    muscles:'Длинная головка трицепса', desc:'Сидя, обе руки держат гантель за головой, разгибайте руки вверх.', sets:'3', reps:'12–15', rest:60, tips:'Локти смотрят строго вперёд, не в стороны.' },
  { id:'e31', name:'Французский жим',        en:'French Press',          group:'triceps',  equip:'barbell',  level:'intermediate', muscles:'Трицепс',                desc:'Лёжа, штанга над головой. Опускайте штангу ко лбу, разгибая в обратную сторону.', sets:'3', reps:'10–12', rest:60, tips:'Запястья нейтральные. Локти стабильны.' },
  { id:'e32', name:'Разгибание на блоке',    en:'Triceps Pushdown',      group:'triceps',  equip:'machine',  level:'beginner',    muscles:'Трицепс',                desc:'У блочного тренажёра жмите рукоять вниз до полного разгибания рук.', sets:'3', reps:'12–15', rest:45, tips:'Локти прижаты, двигаются только предплечья.' },
  { id:'e33', name:'Отжимания от скамьи',    en:'Bench Dip',             group:'triceps',  equip:'none',     level:'beginner',    muscles:'Трицепс',                desc:'Опритесь руками на скамью за спиной, опускайте и поднимайте тело.', sets:'3', reps:'12–20', rest:60, tips:'Чем дальше ноги — тем сложнее.' },

  /* ── LEGS ── */
  { id:'e34', name:'Приседания со штангой',  en:'Back Squat',            group:'legs',     equip:'barbell',  level:'intermediate', muscles:'Квадрицепс, ягодицы, бицепс бедра', desc:'Штанга на трапециях. Присядьте до параллели или ниже, вернитесь вверх.', sets:'3–5', reps:'5–10', rest:180, tips:'Колени следуют за носками. Пятки на полу.' },
  { id:'e35', name:'Жим ногами',             en:'Leg Press',             group:'legs',     equip:'machine',  level:'beginner',    muscles:'Квадрицепс, ягодицы',    desc:'В тренажёре для жима ног жмите платформу, выпрямляя ноги, не до блокировки.', sets:'3–4', reps:'10–15', rest:90, tips:'Спина и поясница прижаты к сиденью.' },
  { id:'e36', name:'Выпады с гантелями',     en:'DB Lunges',             group:'legs',     equip:'dumbbell', level:'beginner',    muscles:'Квадрицепс, ягодицы, бицепс бедра', desc:'Шагните вперёд, опустите заднее колено почти до пола, вернитесь.', sets:'3', reps:'10–15 каждая нога', rest:60, tips:'Переднее колено не выходит за носок.' },
  { id:'e37', name:'Сгибание ног в тренажёре',en:'Leg Curl',             group:'legs',     equip:'machine',  level:'beginner',    muscles:'Бицепс бедра',           desc:'Лёжа или сидя в тренажёре, сгибайте ноги, не отрывая бёдра от подушки.', sets:'3', reps:'12–15', rest:60, tips:'Полный диапазон — опускайте медленно.' },
  { id:'e38', name:'Разгибание ног',         en:'Leg Extension',         group:'legs',     equip:'machine',  level:'beginner',    muscles:'Квадрицепс',             desc:'В тренажёре разгибайте ноги до полного выпрямления, задержитесь на секунду.', sets:'3', reps:'12–15', rest:60, tips:'Не используйте инерцию, работайте в медленном темпе.' },
  { id:'e39', name:'Румынская тяга',         en:'Romanian Deadlift',     group:'legs',     equip:'barbell',  level:'intermediate', muscles:'Бицепс бедра, ягодицы', desc:'С прямой спиной наклонитесь вперёд, опуская штангу вдоль ног. Почувствуйте растяжение.', sets:'3–4', reps:'8–12', rest:90, tips:'Движение в бёдрах, а не в спине.' },
  { id:'e40', name:'Подъём на носки стоя',   en:'Standing Calf Raise',   group:'legs',     equip:'machine',  level:'beginner',    muscles:'Икры',                   desc:'Встаньте на край ступеньки, поднимитесь на носки максимально высоко.', sets:'3–4', reps:'15–25', rest:45, tips:'Полный диапазон: опускайтесь ниже уровня ступеньки.' },
  { id:'e41', name:'Болгарский сплит-присед',en:'Bulgarian Split Squat', group:'legs',     equip:'dumbbell', level:'intermediate', muscles:'Квадрицепс, ягодицы',    desc:'Задняя нога на скамье. Присядьте до параллели на передней ноге.', sets:'3', reps:'10–12 каждая нога', rest:90, tips:'Держите торс прямым, не наклоняйтесь вперёд.' },
  { id:'e42', name:'Зашагивания на скамью',  en:'Step-Up',               group:'legs',     equip:'dumbbell', level:'beginner',    muscles:'Квадрицепс, ягодицы',    desc:'С гантелями зашагните на скамью поочерёдно, выталкивая через пятку.', sets:'3', reps:'12 каждая нога', rest:60, tips:'Толчок через пятку передней ноги.' },
  { id:'e43', name:'Пистолетик (приседание на одной ноге)',en:'Pistol Squat', group:'legs', equip:'none',    level:'advanced',    muscles:'Квадрицепс, кор, равновесие', desc:'Стоя на одной ноге, присядьте, вытянув другую ногу вперёд.', sets:'2–3', reps:'5–10 каждая нога', rest:90, tips:'Начните с неполной амплитудой.' },

  /* ── GLUTES ── */
  { id:'e44', name:'Ягодичный мостик',       en:'Glute Bridge',          group:'glutes',   equip:'none',     level:'beginner',    muscles:'Ягодицы, бицепс бедра',  desc:'Лёжа на спине, ноги согнуты. Поднимите таз вверх, сжав ягодицы в верхней точке.', sets:'3', reps:'15–20', rest:45, tips:'В верхней точке — пауза 2 секунды.' },
  { id:'e45', name:'Становая на одной ноге', en:'Single-Leg Deadlift',   group:'glutes',   equip:'dumbbell', level:'intermediate', muscles:'Ягодицы, бицепс бедра', desc:'Стоя на одной ноге, наклонитесь вперёд с гантелью в руке, поднимите заднюю ногу.', sets:'3', reps:'10–12 каждая нога', rest:60, tips:'Фокус на балансе — замедлите движение.' },
  { id:'e46', name:'Отведение ноги в тренажёре',en:'Cable Kickback',     group:'glutes',   equip:'machine',  level:'beginner',    muscles:'Ягодицы',                desc:'С манжетой на лодыжке отводите ногу назад, не прогибаясь в пояснице.', sets:'3', reps:'15 каждая нога', rest:45, tips:'Изолированное движение — только в ягодице.' },
  { id:'e47', name:'Сумо-приседание',        en:'Sumo Squat',            group:'glutes',   equip:'dumbbell', level:'beginner',    muscles:'Ягодицы, приводящие, квадрицепс', desc:'Широкая постановка ног, носки развёрнуты. Присядьте, держа гантель между ногами.', sets:'3', reps:'15–20', rest:60, tips:'Колени разводите в стороны, следуя за носками.' },
  { id:'e48', name:'Ягодичный мостик со штангой',en:'Barbell Hip Thrust',group:'glutes',   equip:'barbell',  level:'intermediate', muscles:'Ягодицы',               desc:'Лопатки на скамье, штанга на бёдрах. Поднимите таз до параллели с полом.', sets:'3–4', reps:'10–15', rest:90, tips:'Лучшее упражнение для изоляции ягодиц.' },
  { id:'e49', name:'Отведение ноги в сторону',en:'Side-Lying Leg Raise', group:'glutes',   equip:'none',     level:'beginner',    muscles:'Средняя ягодичная',      desc:'Лёжа на боку, поднимайте прямую ногу вверх, удерживая корпус стабильным.', sets:'3', reps:'20 каждая сторона', rest:30, tips:'Не тряситесь — медленное, контролируемое движение.' },

  /* ── CORE ── */
  { id:'e50', name:'Планка',                 en:'Plank',                 group:'core',     equip:'none',     level:'beginner',    muscles:'Поперечная мышца живота, стабилизаторы', desc:'Упор на предплечьях, тело — ровная линия от головы до пяток.', sets:'3', reps:'30–90 сек', rest:45, tips:'Не поднимайте таз. Смотрите в пол.' },
  { id:'e51', name:'Скручивания',            en:'Crunches',              group:'core',     equip:'none',     level:'beginner',    muscles:'Прямая мышца живота',    desc:'Лёжа на спине, руки за головой. Поднимайте лопатки, сокращая пресс.', sets:'3', reps:'20–30', rest:30, tips:'Не тяните шею руками — поднимайте корпус.' },
  { id:'e52', name:'Боковая планка',         en:'Side Plank',            group:'core',     equip:'none',     level:'beginner',    muscles:'Косые мышцы живота',     desc:'Упор на одном предплечье сбоку, тело — прямая линия.', sets:'3', reps:'30–60 сек каждая сторона', rest:30, tips:'Не опускайте таз, держите стабильно.' },
  { id:'e53', name:'Подъём ног лёжа',        en:'Leg Raise',             group:'core',     equip:'none',     level:'intermediate', muscles:'Нижний пресс',          desc:'Лёжа на спине, поднимайте прямые ноги до 90°, опускайте не касаясь пола.', sets:'3', reps:'15–20', rest:45, tips:'Поясница прижата к полу на протяжении всего движения.' },
  { id:'e54', name:'Велосипед',              en:'Bicycle Crunch',        group:'core',     equip:'none',     level:'beginner',    muscles:'Прямая и косые мышцы', desc:'Поочерёдно скручивайтесь к согнутому колену, имитируя езду на велосипеде.', sets:'3', reps:'20–30', rest:30, tips:'Медленнее = эффективнее. Не спешите.' },
  { id:'e55', name:'«Мёртвый жук»',          en:'Dead Bug',              group:'core',     equip:'none',     level:'beginner',    muscles:'Глубокие мышцы кора',    desc:'Лёжа, руки и ноги вверх. Опускайте противоположные руку и ногу, не касаясь пола.', sets:'3', reps:'10–15 каждая сторона', rest:45, tips:'Спина плотно прижата к полу всё время.' },
  { id:'e56', name:'Колесо для пресса',      en:'Ab Wheel Rollout',      group:'core',     equip:'other',    level:'advanced',    muscles:'Кор, плечи, грудь',     desc:'Встаньте на колени с колесом. Медленно катите вперёд до почти горизонтального положения.', sets:'3', reps:'8–12', rest:60, tips:'Начните с половинным диапазоном.' },
  { id:'e57', name:'Подъём корпуса на римском стуле',en:'Roman Chair Sit-Up', group:'core', equip:'machine', level:'intermediate', muscles:'Прямая мышца живота', desc:'Зафиксируйте ноги, отклонитесь назад ниже горизонтали и поднимитесь.', sets:'3', reps:'15–20', rest:45, tips:'Не дёргайтесь. Плавное движение.' },

  /* ── CARDIO ── */
  { id:'e58', name:'Бег трусцой',            en:'Jogging',               group:'cardio',   equip:'none',     level:'beginner',    muscles:'Всё тело, сердце',       desc:'Бег в умеренном темпе (120–140 уд/мин). Минимум 20–30 минут непрерывно.', sets:'1', reps:'20–40 мин', rest:0, tips:'Приземляйтесь на среднюю часть стопы, не на пятку.' },
  { id:'e59', name:'Интервальный бег (HIIT)',en:'Sprint Intervals',       group:'cardio',   equip:'none',     level:'intermediate', muscles:'Всё тело, сердце',      desc:'30 сек максимальный спринт + 90 сек лёгкий бег. Повторить 6–10 раз.', sets:'6–10', reps:'30 сек', rest:90, tips:'Полный разогрев обязателен — 10 минут лёгкого бега.' },
  { id:'e60', name:'Прыжки на скакалке',     en:'Jump Rope',             group:'cardio',   equip:'other',    level:'beginner',    muscles:'Икры, кор, координация',desc:'Прыгайте в удобном темпе, приземляясь на носки.', sets:'3–5', reps:'2–5 мин', rest:60, tips:'Рукоятки на уровне бёдер, вращение запястьями.' },
  { id:'e61', name:'Берпи',                  en:'Burpee',                group:'cardio',   equip:'none',     level:'intermediate', muscles:'Всё тело',              desc:'Присядьте — прыжком в планку — отжимание — прыжок обратно — прыжок вверх.', sets:'3–5', reps:'10–15', rest:60, tips:'Темп — умеренный. Качество важнее скорости.' },
  { id:'e62', name:'Приседания с прыжком',   en:'Jump Squat',            group:'cardio',   equip:'none',     level:'intermediate', muscles:'Ноги, ягодицы, кор',    desc:'Присядьте и выпрыгните максимально высоко, мягко приземлитесь.', sets:'3–4', reps:'10–15', rest:60, tips:'Мягкое приземление через носки с переходом на пятку.' },
  { id:'e63', name:'Велотренажёр',           en:'Stationary Bike',       group:'cardio',   equip:'machine',  level:'beginner',    muscles:'Сердце, ноги',           desc:'Кардио сессия на велотренажёре 20–45 минут в зоне 60–75% ЧСС.', sets:'1', reps:'20–45 мин', rest:0, tips:'Зона 2 (разговорный темп) — лучшая для жиросжигания.' },

  /* ── MOBILITY ── */
  { id:'e64', name:'Поза собаки мордой вниз',en:'Downward Dog',          group:'mobility', equip:'none',     level:'beginner',    muscles:'Задняя поверхность тела, плечи', desc:'Из положения на четвереньках выпрямите ноги, образуя перевёрнутую V.', sets:'1', reps:'5–10 дыханий', rest:0, tips:'Пятки стремятся к полу. Спина прямая.' },
  { id:'e65', name:'Поза голубя',            en:'Pigeon Pose',           group:'mobility', equip:'none',     level:'beginner',    muscles:'Сгибатели бедра, ягодицы',desc:'Из позиции планки выведите одну ногу вперёд и согните. Опустите корпус.', sets:'1', reps:'30–60 сек каждая сторона', rest:0, tips:'Дышите глубоко, расслабьтесь в растяжке.' },
  { id:'e66', name:'Мировая гимнастика',     en:'World\'s Greatest Stretch', group:'mobility', equip:'none', level:'beginner',   muscles:'Всё тело',               desc:'Из выпада поверните корпус, поднимая руку вверх. Затем опустите локоть к полу.', sets:'1', reps:'5–8 каждая сторона', rest:0, tips:'Отличная разминка на всё тело.' },
  { id:'e67', name:'Растяжка грудного отдела',en:'Thoracic Rotation',   group:'mobility', equip:'none',     level:'beginner',    muscles:'Грудной отдел позвоночника', desc:'Лёжа на боку с согнутыми ногами, вращайте верхний плечевой пояс назад.', sets:'1', reps:'10 каждая сторона', rest:0, tips:'Нижнее колено остаётся прижатым к полу.' },
  { id:'e68', name:'Крокодил (растяжка бёдер)',en:'Hip Flexor Stretch',  group:'mobility', equip:'none',     level:'beginner',    muscles:'Сгибатели бедра',        desc:'В низком выпаде опустите заднее колено на пол, продвиньтесь вперёд, чувствуя растяжение.', sets:'1', reps:'30–45 сек каждая нога', rest:0, tips:'Таз вперёд, поясница нейтральная.' },
  { id:'e69', name:'Кошка-корова',           en:'Cat-Cow',               group:'mobility', equip:'none',     level:'beginner',    muscles:'Позвоночник',            desc:'На четвереньках поочерёдно выгибайте и скругляйте спину в такт дыханию.', sets:'1', reps:'10–15 повторений', rest:0, tips:'Выдох — скругление (кошка). Вдох — прогиб (корова).' },
  { id:'e70', name:'Растяжка ягодиц лёжа',   en:'Figure-4 Stretch',     group:'mobility', equip:'none',     level:'beginner',    muscles:'Ягодицы, пириформис',    desc:'Лёжа на спине, закиньте одну лодыжку на колено другой ноги. Подтяните обе ноги к груди.', sets:'1', reps:'30–60 сек каждая сторона', rest:0, tips:'Усиливайте нажимая рукой на ближнее колено.' },
];

/* group metadata */
const GROUPS = [
  { key:'chest',    label:'Грудь',          icon:'💪' },
  { key:'back',     label:'Спина',          icon:'🏋️' },
  { key:'shoulders',label:'Плечи',          icon:'🔝' },
  { key:'biceps',   label:'Бицепс',         icon:'💪' },
  { key:'triceps',  label:'Трицепс',        icon:'🦾' },
  { key:'legs',     label:'Ноги',           icon:'🦵' },
  { key:'glutes',   label:'Ягодицы',        icon:'🍑' },
  { key:'core',     label:'Пресс / Кор',    icon:'🎯' },
  { key:'cardio',   label:'Кардио',         icon:'🏃' },
  { key:'mobility', label:'Мобильность',    icon:'🧘' },
];

/* ═══════════════════════════════════════════════════════════
   WORKOUT PROGRAMS
═══════════════════════════════════════════════════════════ */
const PROGRAMS = [
  {
    id: 'loss',
    name: 'Похудение',
    icon: '🔥',
    goal: 'Снизить жировую массу, сохранив мышцы',
    days: 4,
    duration: '45–55 мин',
    level: 'beginner',
    desc: 'Сочетание силовых и кардио нагрузок для максимального жиросжигания. Высокая интенсивность, короткий отдых.',
    color: '#f0a070',
    weeks: [
      {
        week: 1,
        days: [
          { label:'День 1 — Верхняя часть тела', exercises:[
            { id:'e03', sets:3, reps:'15', rest:45 },
            { id:'e13', sets:3, reps:'15', rest:45 },
            { id:'e19', sets:3, reps:'15', rest:45 },
            { id:'e25', sets:3, reps:'15', rest:45 },
            { id:'e32', sets:3, reps:'15', rest:45 },
            { id:'e50', sets:3, reps:'30 сек', rest:30 },
            { id:'e58', sets:1, reps:'20 мин', rest:0 },
          ]},
          { label:'День 2 — Нижняя часть тела', exercises:[
            { id:'e35', sets:3, reps:'15', rest:45 },
            { id:'e37', sets:3, reps:'15', rest:45 },
            { id:'e44', sets:3, reps:'20', rest:30 },
            { id:'e42', sets:3, reps:'12 кажд.', rest:45 },
            { id:'e40', sets:4, reps:'20', rest:30 },
            { id:'e54', sets:3, reps:'20', rest:30 },
            { id:'e63', sets:1, reps:'25 мин', rest:0 },
          ]},
          { label:'День 3 — Кардио + Кор', exercises:[
            { id:'e61', sets:4, reps:'10', rest:60 },
            { id:'e62', sets:4, reps:'12', rest:60 },
            { id:'e60', sets:3, reps:'3 мин', rest:60 },
            { id:'e50', sets:3, reps:'45 сек', rest:30 },
            { id:'e52', sets:3, reps:'30 сек', rest:30 },
            { id:'e53', sets:3, reps:'15', rest:45 },
            { id:'e55', sets:3, reps:'10 кажд.', rest:30 },
          ]},
          { label:'День 4 — Полное тело', exercises:[
            { id:'e36', sets:3, reps:'12 кажд.', rest:60 },
            { id:'e11', sets:3, reps:'12', rest:60 },
            { id:'e17', sets:3, reps:'12', rest:60 },
            { id:'e44', sets:3, reps:'20', rest:30 },
            { id:'e24', sets:3, reps:'12', rest:45 },
            { id:'e51', sets:3, reps:'20', rest:30 },
            { id:'e59', sets:6, reps:'30 сек', rest:90 },
          ]},
        ]
      }
    ]
  },
  {
    id: 'gain',
    name: 'Набор массы',
    icon: '💪',
    goal: 'Увеличить мышечную массу и силу',
    days: 4,
    duration: '60–75 мин',
    level: 'intermediate',
    desc: 'Прогрессивная перегрузка с базовыми упражнениями. Длинный отдых, тяжёлые веса, сплит по группам мышц.',
    color: '#70a0f0',
    weeks: [
      {
        week: 1,
        days: [
          { label:'День 1 — Грудь + Трицепс', exercises:[
            { id:'e01', sets:4, reps:'8', rest:120 },
            { id:'e07', sets:3, reps:'10', rest:90 },
            { id:'e06', sets:3, reps:'10', rest:90 },
            { id:'e04', sets:3, reps:'12', rest:60 },
            { id:'e29', sets:4, reps:'8', rest:90 },
            { id:'e31', sets:3, reps:'10', rest:60 },
            { id:'e33', sets:3, reps:'15', rest:60 },
          ]},
          { label:'День 2 — Спина + Бицепс', exercises:[
            { id:'e09', sets:4, reps:'5', rest:180 },
            { id:'e10', sets:4, reps:'8', rest:120 },
            { id:'e11', sets:3, reps:'10', rest:90 },
            { id:'e15', sets:3, reps:'12', rest:60 },
            { id:'e24', sets:4, reps:'10', rest:60 },
            { id:'e26', sets:3, reps:'12', rest:60 },
            { id:'e27', sets:3, reps:'12', rest:60 },
          ]},
          { label:'День 3 — Плечи + Кор', exercises:[
            { id:'e17', sets:4, reps:'8', rest:120 },
            { id:'e22', sets:3, reps:'10', rest:90 },
            { id:'e19', sets:4, reps:'12', rest:60 },
            { id:'e21', sets:3, reps:'15', rest:45 },
            { id:'e16', sets:4, reps:'15', rest:45 },
            { id:'e50', sets:3, reps:'60 сек', rest:45 },
            { id:'e56', sets:3, reps:'10', rest:60 },
          ]},
          { label:'День 4 — Ноги', exercises:[
            { id:'e34', sets:5, reps:'5', rest:180 },
            { id:'e39', sets:4, reps:'8', rest:120 },
            { id:'e35', sets:3, reps:'12', rest:90 },
            { id:'e41', sets:3, reps:'10 кажд.', rest:90 },
            { id:'e38', sets:3, reps:'15', rest:60 },
            { id:'e40', sets:4, reps:'20', rest:45 },
            { id:'e48', sets:3, reps:'12', rest:90 },
          ]},
        ]
      }
    ]
  },
  {
    id: 'health',
    name: 'Здоровье',
    icon: '🌿',
    goal: 'Улучшить общее здоровье и самочувствие',
    days: 3,
    duration: '40–50 мин',
    level: 'beginner',
    desc: 'Сбалансированная программа для укрепления тела, суставов и сердечно-сосудистой системы без перегрузки.',
    color: '#70c090',
    weeks: [
      {
        week: 1,
        days: [
          { label:'День 1 — Полное тело', exercises:[
            { id:'e03', sets:3, reps:'12', rest:60 },
            { id:'e12', sets:3, reps:'12', rest:60 },
            { id:'e18', sets:3, reps:'12', rest:60 },
            { id:'e35', sets:3, reps:'15', rest:60 },
            { id:'e44', sets:3, reps:'15', rest:45 },
            { id:'e50', sets:3, reps:'30 сек', rest:30 },
            { id:'e64', sets:1, reps:'8 дых.', rest:0 },
          ]},
          { label:'День 2 — Кардио + Растяжка', exercises:[
            { id:'e58', sets:1, reps:'30 мин', rest:0 },
            { id:'e66', sets:1, reps:'5 кажд.', rest:0 },
            { id:'e65', sets:1, reps:'45 сек кажд.', rest:0 },
            { id:'e68', sets:1, reps:'30 сек кажд.', rest:0 },
            { id:'e67', sets:1, reps:'10 кажд.', rest:0 },
            { id:'e70', sets:1, reps:'45 сек кажд.', rest:0 },
          ]},
          { label:'День 3 — Кор и стабилизация', exercises:[
            { id:'e50', sets:3, reps:'45 сек', rest:30 },
            { id:'e52', sets:3, reps:'30 сек', rest:30 },
            { id:'e55', sets:3, reps:'12 кажд.', rest:45 },
            { id:'e54', sets:3, reps:'20', rest:30 },
            { id:'e45', sets:3, reps:'10 кажд.', rest:60 },
            { id:'e49', sets:3, reps:'20 кажд.', rest:30 },
            { id:'e69', sets:1, reps:'15', rest:0 },
          ]},
        ]
      }
    ]
  },
  {
    id: 'energy',
    name: 'Энергия',
    icon: '⚡',
    goal: 'Повысить выносливость и уровень энергии',
    days: 3,
    duration: '50–60 мин',
    level: 'intermediate',
    desc: 'Атлетическая программа с акцентом на функциональные движения, плиометрику и интервальные кардио-нагрузки.',
    color: '#f0d060',
    weeks: [
      {
        week: 1,
        days: [
          { label:'День 1 — Сила + Плиометрика', exercises:[
            { id:'e34', sets:4, reps:'6', rest:120 },
            { id:'e01', sets:4, reps:'6', rest:120 },
            { id:'e62', sets:4, reps:'8', rest:60 },
            { id:'e10', sets:3, reps:'8', rest:90 },
            { id:'e06', sets:3, reps:'10', rest:60 },
            { id:'e61', sets:3, reps:'10', rest:60 },
            { id:'e50', sets:2, reps:'45 сек', rest:30 },
          ]},
          { label:'День 2 — Интервальное кардио', exercises:[
            { id:'e66', sets:1, reps:'5 кажд.', rest:0 },
            { id:'e59', sets:8, reps:'30 сек', rest:90 },
            { id:'e60', sets:4, reps:'3 мин', rest:60 },
            { id:'e61', sets:4, reps:'12', rest:60 },
            { id:'e62', sets:4, reps:'10', rest:60 },
            { id:'e54', sets:3, reps:'20', rest:30 },
          ]},
          { label:'День 3 — Функциональное полное тело', exercises:[
            { id:'e09', sets:3, reps:'5', rest:120 },
            { id:'e17', sets:3, reps:'8', rest:90 },
            { id:'e36', sets:3, reps:'10 кажд.', rest:60 },
            { id:'e11', sets:3, reps:'10', rest:60 },
            { id:'e47', sets:3, reps:'15', rest:60 },
            { id:'e48', sets:3, reps:'12', rest:60 },
            { id:'e53', sets:3, reps:'15', rest:45 },
          ]},
        ]
      }
    ]
  },
  {
    id: 'recovery',
    name: 'Восстановление',
    icon: '🧘',
    goal: 'Снять напряжение и улучшить подвижность',
    days: 2,
    duration: '30–40 мин',
    level: 'beginner',
    desc: 'Мягкая программа для тех, кто восстанавливается после травм, длительного перерыва или высокоинтенсивных нагрузок.',
    color: '#b8a0d4',
    weeks: [
      {
        week: 1,
        days: [
          { label:'День 1 — Мобильность и кор', exercises:[
            { id:'e66', sets:2, reps:'5 кажд.', rest:0 },
            { id:'e69', sets:1, reps:'15', rest:0 },
            { id:'e67', sets:2, reps:'10 кажд.', rest:0 },
            { id:'e64', sets:2, reps:'8 дых.', rest:0 },
            { id:'e55', sets:3, reps:'8 кажд.', rest:30 },
            { id:'e50', sets:3, reps:'30 сек', rest:30 },
            { id:'e44', sets:3, reps:'15', rest:30 },
          ]},
          { label:'День 2 — Растяжка и кардио-восстановление', exercises:[
            { id:'e63', sets:1, reps:'20 мин (лёгко)', rest:0 },
            { id:'e65', sets:2, reps:'45 сек кажд.', rest:0 },
            { id:'e70', sets:2, reps:'45 сек кажд.', rest:0 },
            { id:'e68', sets:2, reps:'30 сек кажд.', rest:0 },
            { id:'e49', sets:2, reps:'15 кажд.', rest:30 },
            { id:'e64', sets:2, reps:'10 дых.', rest:0 },
          ]},
        ]
      }
    ]
  }
];

/* expose persistence helpers for inline onclick handlers */
window.fmLog = fmLog;

/* ═══════════════════════════════════════════════════════════
   RENDER HELPERS
═══════════════════════════════════════════════════════════ */
function exById(id) {
  return EXERCISES.find(e => e.id === id);
}

const LEVEL_LABEL = { beginner:'Начинающий', intermediate:'Средний', advanced:'Продвинутый' };
const LEVEL_COLOR = { beginner:'#70c090', intermediate:'#f0a070', advanced:'#e07070' };
const EQUIP_LABEL = { barbell:'Штанга', dumbbell:'Гантели', machine:'Тренажёр', none:'Без оборудования', other:'Другое' };

/* ─── Current state ─── */
let _libFilter = { group: 'all', equip: 'all', level: 'all', q: '' };
let _activeEx = null;

/* ─── Fitness home page ─── */
function renderFitnessHome() {
  const el = document.getElementById('page-fit-home');
  if (!el) return;

  const profile = (() => { try { return JSON.parse(localStorage.getItem('nm-profile')||'null'); } catch(e) { return null; } })();
  const fmData = fmGet();
  const activeId = fmData.active || null;
  const activeProgram = activeId ? PROGRAMS.find(p => p.id === activeId) : null;
  const doneDays = fmData.done ? Object.keys(fmData.done).length : 0;

  // stats
  const totalExercises = EXERCISES.length;
  const totalPrograms = PROGRAMS.length;

  let activeBlock = '';
  if (activeProgram) {
    const week = activeProgram.weeks[0];
    const nextDayIdx = week.days.findIndex((_, i) => !fmIsDone(activeId, 0, i));
    const pct = Math.round(((week.days.length - (nextDayIdx === -1 ? 0 : week.days.length - nextDayIdx)) / week.days.length) * 100);
    activeBlock = `
      <div class="fit-active-program">
        <div class="fit-active-header">
          <span class="fit-active-icon">${activeProgram.icon}</span>
          <div>
            <div class="fit-active-name">Активная программа</div>
            <div class="fit-active-title">${activeProgram.name}</div>
          </div>
          <button class="btn btn-sm btn-outline" onclick="showFitPage('programs')">Изменить</button>
        </div>
        <div class="fit-progress-bar-wrap">
          <div class="fit-progress-bar" style="width:${pct}%"></div>
        </div>
        <div class="fit-active-days">
          ${week.days.map((d,i)=>`
            <div class="fit-day-chip ${fmIsDone(activeId,0,i)?'done':''}" title="${d.label}">
              ${fmIsDone(activeId,0,i)?'✓':'D'+(i+1)}
            </div>
          `).join('')}
        </div>
        ${nextDayIdx !== -1 ? `
          <button class="btn btn-primary fit-start-btn" onclick="showWorkoutDay('${activeId}',0,${nextDayIdx})">
            ▶ Начать тренировку
          </button>
        ` : `<div class="fit-week-done">🎉 Неделя завершена!</div>`}
      </div>`;
  } else {
    activeBlock = `
      <div class="fit-no-program">
        <div class="fit-no-icon">🏋️</div>
        <p>Программа не выбрана.<br>Выберите план под вашу цель.</p>
        <button class="btn btn-primary" onclick="showFitPage('programs')">Выбрать программу</button>
      </div>`;
  }

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">🏋️ Фитнес</h1>
      <p class="page-subtitle">Тренировочные планы и база упражнений</p>
    </div>

    <div class="fit-stats-row">
      <div class="fit-stat-card">
        <div class="fit-stat-val">${totalExercises}</div>
        <div class="fit-stat-label">упражнений в базе</div>
      </div>
      <div class="fit-stat-card">
        <div class="fit-stat-val">${totalPrograms}</div>
        <div class="fit-stat-label">программ тренировок</div>
      </div>
      <div class="fit-stat-card">
        <div class="fit-stat-val">${doneDays}</div>
        <div class="fit-stat-label">тренировок выполнено</div>
      </div>
    </div>

    ${activeBlock}

    <h2 class="section-title">Быстрый старт</h2>
    <div class="fit-quick-grid">
      <button class="fit-quick-card" onclick="showFitPage('programs')">
        <span class="fit-quick-icon">📋</span>
        <span class="fit-quick-label">Программы</span>
        <span class="fit-quick-sub">5 планов по целям</span>
      </button>
      <button class="fit-quick-card" onclick="showFitPage('library')">
        <span class="fit-quick-icon">📚</span>
        <span class="fit-quick-label">Библиотека</span>
        <span class="fit-quick-sub">${totalExercises} упражнений</span>
      </button>
      <button class="fit-quick-card" onclick="showFitPage('calc')">
        <span class="fit-quick-icon">🧮</span>
        <span class="fit-quick-label">Калькуляторы</span>
        <span class="fit-quick-sub">1RM и ккал</span>
      </button>
    </div>

    <h2 class="section-title">Группы мышц</h2>
    <div class="fit-groups-grid">
      ${GROUPS.map(g=>`
        <button class="fit-group-chip" onclick="showLibraryGroup('${g.key}')" style="--gc:${MG_COLOR[g.key]}">
          <span>${g.icon}</span>
          <span>${g.label}</span>
        </button>
      `).join('')}
    </div>
  `;
}

/* ─── Programs page ─── */
function renderFitnessPrograms() {
  const el = document.getElementById('page-fit-programs');
  if (!el) return;
  const activeId = fmGetActive();
  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">📋 Программы тренировок</h1>
      <p class="page-subtitle">Выберите план под вашу цель</p>
    </div>
    <div class="fit-programs-grid">
      ${PROGRAMS.map(p=>`
        <div class="fit-program-card ${activeId===p.id?'active':''}">
          <div class="fit-pc-top" style="background:${p.color}20;border-left:4px solid ${p.color}">
            <span class="fit-pc-icon">${p.icon}</span>
            <div class="fit-pc-meta">
              <div class="fit-pc-name">${p.name}</div>
              <div class="fit-pc-goal">${p.goal}</div>
            </div>
            ${activeId===p.id?'<span class="fit-pc-badge">Активна</span>':''}
          </div>
          <div class="fit-pc-body">
            <p class="fit-pc-desc">${p.desc}</p>
            <div class="fit-pc-info">
              <span>📅 ${p.days} дн/неделю</span>
              <span>⏱ ${p.duration}</span>
              <span style="color:${LEVEL_COLOR[p.level]}">● ${LEVEL_LABEL[p.level]}</span>
            </div>
          </div>
          <div class="fit-pc-actions">
            <button class="btn btn-outline btn-sm" onclick="showProgramDetail('${p.id}')">Посмотреть</button>
            ${activeId===p.id
              ? `<button class="btn btn-sm" style="background:#eee;color:#666" onclick="showWorkoutDay('${p.id}',0,0)">Открыть тренировку</button>`
              : `<button class="btn btn-primary btn-sm" onclick="activateProgram('${p.id}')">Начать</button>`
            }
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/* ─── Program detail ─── */
function showProgramDetail(programId) {
  const p = PROGRAMS.find(pr => pr.id === programId);
  if (!p) return;
  const week = p.weeks[0];
  const overlay = document.createElement('div');
  overlay.className = 'fit-modal-overlay';
  overlay.innerHTML = `
    <div class="fit-modal">
      <div class="fit-modal-header" style="background:${p.color}30">
        <span class="fit-modal-icon">${p.icon}</span>
        <div>
          <h2>${p.name}</h2>
          <p>${p.goal}</p>
        </div>
        <button class="fit-modal-close" onclick="this.closest('.fit-modal-overlay').remove()">✕</button>
      </div>
      <div class="fit-modal-body">
        <p>${p.desc}</p>
        <div class="fit-modal-stats">
          <div><strong>${p.days}</strong><br>дн/нед</div>
          <div><strong>${p.duration}</strong><br>длительность</div>
          <div><strong style="color:${LEVEL_COLOR[p.level]}">${LEVEL_LABEL[p.level]}</strong><br>уровень</div>
        </div>
        <h3>Расписание тренировок</h3>
        ${week.days.map((d,i)=>`
          <div class="fit-day-row">
            <div class="fit-day-num">День ${i+1}</div>
            <div class="fit-day-info">
              <div class="fit-day-label">${d.label}</div>
              <div class="fit-day-ex">${d.exercises.length} упражнений</div>
            </div>
            <button class="btn btn-sm btn-outline" onclick="this.closest('.fit-modal-overlay').remove();showWorkoutDay('${p.id}',0,${i})">→</button>
          </div>
        `).join('')}
      </div>
      <div class="fit-modal-footer">
        <button class="btn btn-primary" onclick="activateProgram('${p.id}');this.closest('.fit-modal-overlay').remove()">
          ${fmGetActive()===p.id ? 'Продолжить программу' : 'Начать программу'}
        </button>
      </div>
    </div>
  `;
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

/* ─── Activate program ─── */
window.activateProgram = function(programId) {
  fmActiveProgram(programId);
  renderFitnessPrograms();
  renderFitnessHome();
  showFitPage('programs');
};

/* ─── Workout day ─── */
window.showWorkoutDay = function(programId, weekIdx, dayIdx) {
  const p = PROGRAMS.find(pr => pr.id === programId);
  if (!p) return;
  const week = p.weeks[weekIdx];
  const day = week.days[dayIdx];
  const isDone = fmIsDone(programId, weekIdx, dayIdx);

  const overlay = document.createElement('div');
  overlay.className = 'fit-modal-overlay';
  overlay.innerHTML = `
    <div class="fit-modal fit-modal-workout">
      <div class="fit-modal-header" style="background:${p.color}30">
        <div>
          <div style="font-size:12px;opacity:.7">${p.icon} ${p.name} · Неделя ${weekIdx+1}</div>
          <h2>${day.label}</h2>
        </div>
        <button class="fit-modal-close" onclick="this.closest('.fit-modal-overlay').remove()">✕</button>
      </div>
      <div class="fit-modal-body">
        <div class="fit-workout-list">
          ${day.exercises.map((item, idx) => {
            const ex = exById(item.id);
            if (!ex) return '';
            return `
              <div class="fit-workout-ex">
                <div class="fit-wex-num">${idx+1}</div>
                <div class="fit-wex-info">
                  <div class="fit-wex-name" onclick="showExerciseDetail('${ex.id}')">${ex.name}</div>
                  <div class="fit-wex-meta">
                    <span style="background:${MG_COLOR[ex.group]}20;color:${MG_COLOR[ex.group]};padding:2px 8px;border-radius:4px;font-size:11px">${GROUPS.find(g=>g.key===ex.group)?.label||''}</span>
                    <span class="fit-wex-sets">${item.sets||ex.sets} × ${item.reps||ex.reps}</span>
                    ${item.rest ? `<span class="fit-wex-rest">Отдых: ${item.rest}с</span>` : ''}
                  </div>
                </div>
                <button class="fit-wex-info-btn" onclick="showExerciseDetail('${ex.id}')">ℹ</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div class="fit-modal-footer">
        ${isDone
          ? `<div class="fit-done-badge">✓ Тренировка выполнена</div>`
          : `<button class="btn btn-primary" onclick="fmLog('${programId}',${weekIdx},${dayIdx});this.closest('.fit-modal-overlay').remove();renderFitnessHome()">
               ✓ Отметить как выполненную
             </button>`
        }
      </div>
    </div>
  `;
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
};

/* ─── Exercise library ─── */
function renderFitnessLibrary() {
  const el = document.getElementById('page-fit-library');
  if (!el) return;
  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">📚 Библиотека упражнений</h1>
      <p class="page-subtitle">${EXERCISES.length} упражнений · 10 групп мышц</p>
    </div>

    <div class="fit-lib-filters">
      <input class="fit-lib-search" type="text" id="fit-lib-q" placeholder="Поиск упражнения…" oninput="filterLibrary()" value="${_libFilter.q}">
      <div class="fit-lib-filter-row">
        <select id="fit-lib-group" onchange="filterLibrary()">
          <option value="all">Все группы</option>
          ${GROUPS.map(g=>`<option value="${g.key}" ${_libFilter.group===g.key?'selected':''}>${g.icon} ${g.label}</option>`).join('')}
        </select>
        <select id="fit-lib-equip" onchange="filterLibrary()">
          <option value="all">Любое оборудование</option>
          ${Object.entries(EQUIP_LABEL).map(([k,v])=>`<option value="${k}" ${_libFilter.equip===k?'selected':''}>${v}</option>`).join('')}
        </select>
        <select id="fit-lib-level" onchange="filterLibrary()">
          <option value="all">Любой уровень</option>
          ${Object.entries(LEVEL_LABEL).map(([k,v])=>`<option value="${k}" ${_libFilter.level===k?'selected':''}>${v}</option>`).join('')}
        </select>
      </div>
    </div>

    <div id="fit-lib-results"></div>
  `;
  filterLibrary();
}

window.filterLibrary = function() {
  _libFilter.q     = (document.getElementById('fit-lib-q')?.value||'').toLowerCase();
  _libFilter.group = document.getElementById('fit-lib-group')?.value || 'all';
  _libFilter.equip = document.getElementById('fit-lib-equip')?.value || 'all';
  _libFilter.level = document.getElementById('fit-lib-level')?.value || 'all';

  let results = EXERCISES.filter(e => {
    if (_libFilter.group !== 'all' && e.group !== _libFilter.group) return false;
    if (_libFilter.equip !== 'all' && e.equip !== _libFilter.equip) return false;
    if (_libFilter.level !== 'all' && e.level !== _libFilter.level) return false;
    if (_libFilter.q && !e.name.toLowerCase().includes(_libFilter.q) && !e.muscles.toLowerCase().includes(_libFilter.q)) return false;
    return true;
  });

  const container = document.getElementById('fit-lib-results');
  if (!container) return;

  if (results.length === 0) {
    container.innerHTML = '<div class="fit-lib-empty">Упражнений не найдено. Измените фильтры.</div>';
    return;
  }

  // group by muscle group
  const byGroup = {};
  results.forEach(e => {
    if (!byGroup[e.group]) byGroup[e.group] = [];
    byGroup[e.group].push(e);
  });

  container.innerHTML = Object.entries(byGroup).map(([gKey, exes]) => {
    const g = GROUPS.find(gg=>gg.key===gKey);
    return `
      <div class="fit-lib-group">
        <h3 class="fit-lib-group-title" style="border-left:3px solid ${MG_COLOR[gKey]}">${g?.icon||''} ${g?.label||gKey}</h3>
        <div class="fit-lib-grid">
          ${exes.map(e=>`
            <div class="fit-lib-card" onclick="showExerciseDetail('${e.id}')">
              <div class="fit-lib-card-top">
                <div class="fit-lib-card-name">${e.name}</div>
                <span class="fit-lib-level-dot" style="background:${LEVEL_COLOR[e.level]}" title="${LEVEL_LABEL[e.level]}"></span>
              </div>
              <div class="fit-lib-card-muscles">${e.muscles}</div>
              <div class="fit-lib-card-equip">${EQUIP_LABEL[e.equip]||e.equip}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
};

window.showLibraryGroup = function(groupKey) {
  _libFilter.group = groupKey;
  showFitPage('library');
};

/* ─── Exercise detail modal ─── */
window.showExerciseDetail = function(exId) {
  const e = EXERCISES.find(ex => ex.id === exId);
  if (!e) return;
  const g = GROUPS.find(gg=>gg.key===e.group);
  const overlay = document.createElement('div');
  overlay.className = 'fit-modal-overlay';
  overlay.innerHTML = `
    <div class="fit-modal">
      <div class="fit-modal-header" style="background:${MG_COLOR[e.group]}30;border-left:4px solid ${MG_COLOR[e.group]}">
        <div>
          <div style="font-size:12px;opacity:.7">${g?.icon||''} ${g?.label||e.group} · ${LEVEL_LABEL[e.level]}</div>
          <h2>${e.name}</h2>
          <div style="font-size:12px;opacity:.6">${e.en}</div>
        </div>
        <button class="fit-modal-close" onclick="this.closest('.fit-modal-overlay').remove()">✕</button>
      </div>
      <div class="fit-modal-body">
        <div class="fit-ex-badges">
          <span class="fit-badge" style="background:${MG_COLOR[e.group]}20;color:${MG_COLOR[e.group]}">${g?.label||e.group}</span>
          <span class="fit-badge" style="background:${LEVEL_COLOR[e.level]}20;color:${LEVEL_COLOR[e.level]}">${LEVEL_LABEL[e.level]}</span>
          <span class="fit-badge">${EQUIP_LABEL[e.equip]||e.equip}</span>
        </div>

        <div class="fit-ex-section">
          <div class="fit-ex-section-title">Задействованные мышцы</div>
          <p>${e.muscles}</p>
        </div>

        <div class="fit-ex-section">
          <div class="fit-ex-section-title">Техника выполнения</div>
          <p>${e.desc}</p>
        </div>

        <div class="fit-ex-section fit-ex-params">
          <div class="fit-ex-param"><span>Подходы</span><strong>${e.sets}</strong></div>
          <div class="fit-ex-param"><span>Повторения</span><strong>${e.reps}</strong></div>
          ${e.rest ? `<div class="fit-ex-param"><span>Отдых</span><strong>${e.rest}с</strong></div>` : ''}
        </div>

        <div class="fit-ex-section">
          <div class="fit-ex-section-title">💡 Советы</div>
          <p>${e.tips}</p>
        </div>
      </div>
    </div>
  `;
  overlay.addEventListener('click', ev => { if (ev.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
};

/* ─── Calculators ─── */
function renderFitnessCalc() {
  const el = document.getElementById('page-fit-calc');
  if (!el) return;
  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">🧮 Калькуляторы</h1>
      <p class="page-subtitle">Расчёт 1RM и расхода калорий</p>
    </div>

    <div class="fit-calc-grid">
      <!-- 1RM -->
      <div class="card">
        <h3>💪 Одноповторный максимум (1RM)</h3>
        <p class="fit-calc-desc">Оцените максимальный вес, который вы способны поднять в одном повторении.</p>
        <div class="form-group">
          <label>Рабочий вес (кг)</label>
          <input type="number" id="fc-weight" placeholder="100" min="1">
        </div>
        <div class="form-group">
          <label>Количество повторений (1–30)</label>
          <input type="number" id="fc-reps" placeholder="8" min="1" max="30">
        </div>
        <button class="btn btn-primary" onclick="calc1RM()">Рассчитать</button>
        <div id="fc-1rm-result" class="fit-calc-result"></div>
      </div>

      <!-- Calories burned -->
      <div class="card">
        <h3>🔥 Расход калорий на тренировке</h3>
        <p class="fit-calc-desc">Оцените примерный расход калорий за тренировку.</p>
        <div class="form-group">
          <label>Ваш вес (кг)</label>
          <input type="number" id="fc-bw" placeholder="70" min="30">
        </div>
        <div class="form-group">
          <label>Вид активности</label>
          <select id="fc-activity">
            <option value="3.5">Силовая тренировка (умеренная)</option>
            <option value="5.0">Силовая тренировка (интенсивная)</option>
            <option value="7.0">Интервальное кардио (HIIT)</option>
            <option value="6.0">Бег (умеренный темп, ~9 км/ч)</option>
            <option value="9.0">Бег (быстрый темп, ~12 км/ч)</option>
            <option value="4.0">Велотренажёр (умеренно)</option>
            <option value="7.5">Велотренажёр (интенсивно)</option>
            <option value="3.0">Йога / растяжка</option>
            <option value="5.5">Плавание</option>
          </select>
        </div>
        <div class="form-group">
          <label>Длительность (минут)</label>
          <input type="number" id="fc-dur" placeholder="45" min="1">
        </div>
        <button class="btn btn-primary" onclick="calcBurn()">Рассчитать</button>
        <div id="fc-burn-result" class="fit-calc-result"></div>
      </div>
    </div>
  `;

  // Pre-fill weight from profile
  try {
    const prof = JSON.parse(localStorage.getItem('nm-profile')||'null');
    if (prof?.weight) document.getElementById('fc-bw').value = prof.weight;
  } catch(e) {}
}

window.calc1RM = function() {
  const w = parseFloat(document.getElementById('fc-weight')?.value);
  const r = parseInt(document.getElementById('fc-reps')?.value);
  const out = document.getElementById('fc-1rm-result');
  if (!w || !r || r < 1 || r > 30 || w < 1) {
    out.innerHTML = '<p class="fit-calc-error">Введите корректные значения</p>';
    return;
  }
  // Epley formula
  const epley = r === 1 ? w : w * (1 + r/30);
  // Brzycki
  const brzycki = r === 1 ? w : w * (36/(37-r));
  const avg = (epley+brzycki)/2;

  const pcts = [100,95,90,85,80,75,70,65];
  out.innerHTML = `
    <div class="fit-1rm-res">
      <div class="fit-1rm-main">
        <span class="fit-1rm-val">${Math.round(avg)} кг</span>
        <span class="fit-1rm-sub">расчётный 1RM</span>
      </div>
      <div class="fit-1rm-table">
        ${pcts.map(p=>`
          <div class="fit-1rm-row">
            <span>${p}%</span>
            <strong>${Math.round(avg*p/100)} кг</strong>
            <span>${Math.round(p===100?1 : p>=95?2 : p>=90?4 : p>=85?5 : p>=80?8 : p>=75?10 : p>=70?12 : 15)} повт.</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

window.calcBurn = function() {
  const bw  = parseFloat(document.getElementById('fc-bw')?.value);
  const met = parseFloat(document.getElementById('fc-activity')?.value);
  const dur = parseFloat(document.getElementById('fc-dur')?.value);
  const out = document.getElementById('fc-burn-result');
  if (!bw||!met||!dur||bw<20||dur<1) {
    out.innerHTML = '<p class="fit-calc-error">Введите корректные значения</p>';
    return;
  }
  // kcal = MET × weight_kg × hours
  const kcal = Math.round(met * bw * (dur/60));
  const activityName = document.getElementById('fc-activity')?.options[document.getElementById('fc-activity')?.selectedIndex]?.text || '';
  out.innerHTML = `
    <div class="fit-burn-res">
      <div class="fit-burn-main">
        <span class="fit-1rm-val">${kcal}</span>
        <span class="fit-1rm-sub">ккал за ${dur} мин</span>
      </div>
      <p style="margin:0;font-size:13px;color:var(--warm-gray-light)">${activityName}</p>
      <p style="margin:.5rem 0 0;font-size:12px;color:var(--warm-gray-light)">
        MET ${met} × ${bw}кг × ${(dur/60).toFixed(2)}ч
      </p>
    </div>
  `;
};

/* ═══════════════════════════════════════════════════════════
   PAGE NAVIGATION
═══════════════════════════════════════════════════════════ */
const FIT_PAGES = ['home','programs','library','calc'];
let _currentFitPage = 'home';
const _fitRendered = {};

window.showFitPage = function(pageId) {
  _currentFitPage = pageId;
  document.querySelectorAll('.fit-page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-fit-'+pageId);
  if (el) el.classList.add('active');

  document.querySelectorAll('.fit-nav-item, .bnav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.page === pageId);
  });

  // render on first visit (or always for home)
  if (pageId === 'home' || !_fitRendered[pageId]) {
    switch(pageId) {
      case 'home':     renderFitnessHome(); break;
      case 'programs': renderFitnessPrograms(); break;
      case 'library':  renderFitnessLibrary(); break;
      case 'calc':     renderFitnessCalc(); break;
    }
    _fitRendered[pageId] = true;
  }

  window.scrollTo(0,0);
};

/* ═══════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════ */
/* expose render helpers for inline onclick handlers */
window.renderFitnessHome = renderFitnessHome;
window.renderFitnessPrograms = renderFitnessPrograms;

document.addEventListener('DOMContentLoaded', () => {
  showFitPage('home');

  // Hamburger
  const ham = document.getElementById('fit-hamburger');
  if (ham) ham.addEventListener('click', () => {
    document.getElementById('fit-sidebar')?.classList.add('open');
    document.getElementById('fit-overlay')?.classList.add('open');
  });
  const ov = document.getElementById('fit-overlay');
  if (ov) ov.addEventListener('click', () => {
    document.getElementById('fit-sidebar')?.classList.remove('open');
    ov.classList.remove('open');
  });
});
