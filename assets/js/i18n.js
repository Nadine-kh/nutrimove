const i18n = {
  ru: {
    /* ── Navigation group labels ── */
    'nav.main':       'Главная',
    'nav.nutrition':  'Питание',
    'nav.strategies': 'Стратегии',
    'nav.health':     'Здоровье',
    'nav.tools':      'Инструменты',
    'nav.library':    'Библиотека',
    'nav.other':      'Другое',

    /* ── Navigation items ── */
    'nav.home':      'Обзор',
    'nav.macros':    'Макронутриенты',
    'nav.micro':     'Витамины и минералы',
    'nav.hydration': 'Гидратация',
    'nav.plate':     'Тарелка здоровья',
    'nav.groups':    'Группы продуктов',
    'nav.diets':     'Типы питания',
    'nav.goal':      'По цели',
    'nav.diseases':  'При заболеваниях',
    'nav.allergies': 'Аллергии',
    'nav.myths':     'Мифы о питании',
    'nav.calc':      'Калькуляторы',
    'nav.label':     'Читаем этикетки',
    'nav.quiz':      'Тест знаний',
    'nav.mealplan':  'План питания',
    'nav.bookmarks': 'Закладки',
    'nav.sources':   'Источники',
    'nav.fitness':   'Фитнес',
    'nav.dashboard': 'Дневник',

    /* ── General ── */
    search_placeholder: 'Поиск продуктов...',
    greeting: 'Добро пожаловать',
    calories_day: 'ккал/день', protein_day: 'г белка/день',
    week_plan: 'Программа недели', quick_tools: 'Быстрые инструменты',
    lesson: 'Урок', day: 'День', done: 'Пройдено', start: 'Начать',
    continue_btn: 'Продолжить', next_btn: 'Следующий',
    calculate: 'Рассчитать', result: 'Результат',
    bookmark_add: 'В избранное', bookmark_remove: 'Убрать из избранного',
    no_bookmarks: 'Пока нет избранных разделов',
    quiz_start: 'Начать квиз', quiz_next: 'Следующий вопрос',
    quiz_finish: 'Завершить', quiz_restart: 'Пройти ещё раз',
    quiz_score: 'Ваш результат',
    label_analyze: 'Оценить состав', label_per100: 'на 100 г продукта',
  },
  en: {
    /* ── Navigation group labels ── */
    'nav.main':       'Main',
    'nav.nutrition':  'Nutrition',
    'nav.strategies': 'Strategies',
    'nav.health':     'Health',
    'nav.tools':      'Tools',
    'nav.library':    'Library',
    'nav.other':      'Other',

    /* ── Navigation items ── */
    'nav.home':      'Overview',
    'nav.macros':    'Macronutrients',
    'nav.micro':     'Vitamins & Minerals',
    'nav.hydration': 'Hydration',
    'nav.plate':     'Healthy Plate',
    'nav.groups':    'Food Groups',
    'nav.diets':     'Diet Types',
    'nav.goal':      'By Goal',
    'nav.diseases':  'Health Conditions',
    'nav.allergies': 'Allergies',
    'nav.myths':     'Nutrition Myths',
    'nav.calc':      'Calculators',
    'nav.label':     'Read Labels',
    'nav.quiz':      'Knowledge Test',
    'nav.mealplan':  'Meal Plan',
    'nav.bookmarks': 'Bookmarks',
    'nav.sources':   'Sources',
    'nav.fitness':   'Fitness',
    'nav.dashboard': 'Food Diary',

    /* ── General ── */
    search_placeholder: 'Search foods...',
    greeting: 'Welcome',
    calories_day: 'kcal/day', protein_day: 'g protein/day',
    week_plan: 'Week Program', quick_tools: 'Quick Tools',
    lesson: 'Lesson', day: 'Day', done: 'Done', start: 'Start',
    continue_btn: 'Continue', next_btn: 'Next',
    calculate: 'Calculate', result: 'Result',
    bookmark_add: 'Bookmark', bookmark_remove: 'Remove bookmark',
    no_bookmarks: 'No bookmarks yet',
    quiz_start: 'Start Quiz', quiz_next: 'Next Question',
    quiz_finish: 'Finish', quiz_restart: 'Retry',
    quiz_score: 'Your Score',
    label_analyze: 'Analyze', label_per100: 'per 100 g',
  }
};

let currentLang = localStorage.getItem('nm-lang') || 'ru';

function t(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || (i18n['ru'] && i18n['ru'][key]) || key;
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('nm-lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = t(key);
    // preserve child nodes (e.g. badge spans) — only update text nodes
    if (el.children.length === 0) {
      el.textContent = val;
    }
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}
