const BM_KEY = 'nm-bookmarks';

const sectionNames = {
  home: 'Главная',
  macros: 'БЖУ и калории',
  micro: 'Микронутриенты',
  hydration: 'Гидратация',
  plate: 'Здоровая тарелка',
  groups: 'Группы продуктов',
  diets: 'Типы диет',
  goal: 'По цели',
  diseases: 'При болезнях',
  allergies: 'Аллергии и исключения',
  myths: 'Мифы и факты',
  calc: 'Калькуляторы',
  label: 'Анализ этикетки',
  quiz: 'Квизы',
  mealplan: 'План питания',
  bookmarks: 'Избранное',
  sources: 'Источники'
};

const sectionIcons = {
  home: '🏠', macros: '⚡', micro: '🔬', hydration: '💧', plate: '🍽️',
  groups: '🥦', diets: '🥗', goal: '🎯', diseases: '🏥', allergies: '⚠️',
  myths: '💡', calc: '🧮', label: '🏷️', quiz: '🧠', mealplan: '🥘', bookmarks: '⭐', sources: '📚'
};

function getBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(BM_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function isBookmarked(pageId) {
  return getBookmarks().includes(pageId);
}

function toggleBookmark(pageId) {
  const bm = getBookmarks();
  const idx = bm.indexOf(pageId);
  const adding = idx === -1;
  if (adding) { bm.push(pageId); } else { bm.splice(idx, 1); }
  localStorage.setItem(BM_KEY, JSON.stringify(bm));
  // Sync to Supabase if available
  if (typeof sbSaveBookmark === 'function') {
    sbSaveBookmark(pageId, adding).catch(e => console.error('[sb] bookmark:', e));
  }
  updateBookmarkUI(pageId);
  updateBookmarkCount();
}

function updateBookmarkUI(pageId) {
  const btn = document.getElementById('bm-btn');
  if (btn) {
    const bookmarked = isBookmarked(pageId);
    btn.title = bookmarked ? t('bookmark_remove') : t('bookmark_add');
    btn.textContent = bookmarked ? '⭐' : '☆';
    btn.classList.toggle('active', bookmarked);
  }
}

function updateBookmarkCount() {
  const count = getBookmarks().length;
  // sidebar badge
  const badge = document.getElementById('bm-badge');
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('show', count > 0);
  }
  // legacy selectors
  document.querySelectorAll('.bm-count').forEach(el => {
    el.textContent = count > 0 ? count : '';
    el.style.display = count > 0 ? 'inline' : 'none';
  });
}
