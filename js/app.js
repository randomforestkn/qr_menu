const DEFAULT_LANGUAGE = 'el';
const LANGUAGE_STORAGE_KEY = 'qrMenuLanguage';

const supportedLanguages = {
  el: {
    label: 'EL',
    menuUrls: ['data/menu.el.json', 'data/menu.json'],
    locale: 'el-GR',
    translations: {
      pageTitle: 'Ψηφιακό Μενού',
      welcome: 'Καλώς ήρθατε',
      infoTitle: 'Ψηφιακός κατάλογος',
      infoDescription: 'Επιλέξτε κατηγορία και δείτε πιάτα, περιγραφές και τιμές.',
      badge: 'QR Menu',
      searchLabel: 'Αναζήτηση',
      searchPlaceholder: 'π.χ. σαλάτα, κοτόπουλο, κρασί',
      all: 'Όλα',
      loadingTitle: 'Φόρτωση μενού...',
      loadingDescription: 'Παρακαλώ περιμένετε λίγα δευτερόλεπτα.',
      emptyTitle: 'Δεν βρέθηκαν αποτελέσματα.',
      emptyDescription: 'Δοκιμάστε άλλη αναζήτηση ή επιλέξτε διαφορετική κατηγορία.',
      errorTitle: 'Προσωρινό πρόβλημα',
      errorMessage: 'Το μενού δεν είναι προσωρινά διαθέσιμο. Παρακαλώ δοκιμάστε ξανά ή απευθυνθείτε στο προσωπικό.',
      footerNote: 'Οι τιμές είναι ενδεικτικές και μπορεί να αλλάξουν χωρίς προειδοποίηση.',
      languageLabel: 'Επιλογή γλώσσας',
    },
  },
  en: {
    label: 'EN',
    menuUrls: ['data/menu.en.json'],
    locale: 'en',
    translations: {
      pageTitle: 'Digital Menu',
      welcome: 'WELCOME',
      infoTitle: 'Digital menu',
      infoDescription: 'Choose a category and browse dishes, descriptions and prices.',
      badge: 'QR Menu',
      searchLabel: 'Search',
      searchPlaceholder: 'e.g. salad, chicken, wine',
      all: 'All',
      loadingTitle: 'Loading menu...',
      loadingDescription: 'Please wait a few seconds.',
      emptyTitle: 'No results found.',
      emptyDescription: 'Try another search or choose a different category.',
      errorTitle: 'Temporary issue',
      errorMessage: 'The menu is temporarily unavailable. Please try again or ask the staff.',
      footerNote: 'Prices are indicative and may change without notice.',
      languageLabel: 'Language selection',
    },
  },
};

const state = {
  menu: null,
  language: DEFAULT_LANGUAGE,
  activeCategory: 'all',
  searchTerm: '',
  isLoaded: false,
};

const elements = {
  restaurantName: document.querySelector('#restaurant-name'),
  restaurantSubtitle: document.querySelector('#restaurant-subtitle'),
  welcomeText: document.querySelector('#welcome-text'),
  infoTitle: document.querySelector('#info-title'),
  infoDescription: document.querySelector('#info-description'),
  menuBadge: document.querySelector('#menu-badge'),
  footerText: document.querySelector('#footer-text'),
  footerNote: document.querySelector('#footer-note'),
  categoryTabs: document.querySelector('#category-tabs'),
  menuContainer: document.querySelector('#menu-container'),
  searchLabel: document.querySelector('#search-label'),
  searchInput: document.querySelector('#search-input'),
  emptyState: document.querySelector('#empty-state'),
  emptyTitle: document.querySelector('#empty-title'),
  emptyDescription: document.querySelector('#empty-description'),
  languageSwitcher: document.querySelector('.language-switcher'),
  languageOptions: document.querySelectorAll('.language-option'),
};

function getTranslations() {
  return supportedLanguages[state.language].translations;
}

async function loadMenu(language = state.language, options = {}) {
  const targetLanguage = isSupportedLanguage(language) ? language : DEFAULT_LANGUAGE;
  const shouldResetFilters = options.resetFilters ?? true;

  state.language = targetLanguage;
  document.documentElement.lang = targetLanguage;

  if (shouldResetFilters) {
    state.activeCategory = 'all';
    state.searchTerm = '';
    elements.searchInput.value = '';
  }

  applyInterfaceTranslations();
  updateLanguageSwitcher();
  showLoadingState();

  try {
    const menu = await fetchMenu(targetLanguage);
    validateMenu(menu);

    state.menu = menu;
    state.isLoaded = true;
    elements.searchInput.disabled = false;
    saveLanguage(targetLanguage);
    applyRestaurantInfo();
    renderCategoryTabs();
    renderMenu();
  } catch (error) {
    console.error(error);

    if (targetLanguage !== DEFAULT_LANGUAGE) {
      await loadMenu(DEFAULT_LANGUAGE, { resetFilters: true });
      return;
    }

    showErrorState();
  }
}

async function fetchMenu(language) {
  const urls = supportedLanguages[language].menuUrls;
  let lastError = null;

  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: 'no-store' });

      if (!response.ok) {
        throw new Error(`Menu fetch failed for ${url}.`);
      }

      return await response.json();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Menu fetch failed.');
}

function showLoadingState() {
  const t = getTranslations();

  state.isLoaded = false;
  elements.searchInput.disabled = true;
  elements.emptyState.classList.add('hidden');
  elements.categoryTabs.innerHTML = '';
  elements.menuContainer.innerHTML = `
    <section class="status-state" aria-busy="true">
      <h2>${escapeHtml(t.loadingTitle)}</h2>
      <p>${escapeHtml(t.loadingDescription)}</p>
    </section>
  `;
}

function showErrorState() {
  const t = getTranslations();

  state.menu = null;
  state.isLoaded = false;
  state.searchTerm = '';
  state.activeCategory = 'all';
  elements.searchInput.value = '';
  elements.searchInput.disabled = true;
  elements.emptyState.classList.add('hidden');
  elements.categoryTabs.innerHTML = '';
  elements.menuContainer.innerHTML = `
    <section class="status-state">
      <h2>${escapeHtml(t.errorTitle)}</h2>
      <p>${escapeHtml(t.errorMessage)}</p>
    </section>
  `;
}

function validateMenu(menu) {
  if (!isPlainObject(menu)) {
    throw new Error('Menu payload must be an object.');
  }

  if (!isPlainObject(menu.restaurant)) {
    throw new Error('Menu restaurant is missing or invalid.');
  }

  if (!Array.isArray(menu.categories)) {
    throw new Error('Menu categories must be an array.');
  }

  menu.categories.forEach((category, categoryIndex) => {
    if (!isPlainObject(category) || !hasText(category.name) || !Array.isArray(category.items)) {
      throw new Error(`Menu category ${categoryIndex + 1} is invalid.`);
    }

    category.items.forEach((item, itemIndex) => {
      if (!isPlainObject(item) || !hasText(item.name) || !hasText(item.price)) {
        throw new Error(`Menu item ${itemIndex + 1} in category ${categoryIndex + 1} is invalid.`);
      }
    });
  });
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function applyInterfaceTranslations() {
  const t = getTranslations();

  elements.welcomeText.textContent = t.welcome;
  elements.infoTitle.textContent = t.infoTitle;
  elements.infoDescription.textContent = t.infoDescription;
  elements.menuBadge.textContent = t.badge;
  elements.searchLabel.textContent = t.searchLabel;
  elements.searchInput.placeholder = t.searchPlaceholder;
  elements.emptyTitle.textContent = t.emptyTitle;
  elements.emptyDescription.textContent = t.emptyDescription;
  elements.footerNote.textContent = t.footerNote;
  elements.languageSwitcher.setAttribute('aria-label', t.languageLabel);
}

function applyRestaurantInfo() {
  const info = state.menu.restaurant;
  const name = hasText(info.name) ? info.name : 'Το Εστιατόριο';
  const subtitle = hasText(info.subtitle) ? info.subtitle : '';
  const t = getTranslations();

  document.title = `${name} | ${t.pageTitle}`;
  elements.restaurantName.textContent = name;
  elements.restaurantSubtitle.textContent = subtitle;
  elements.footerText.textContent = `© ${new Date().getFullYear()} ${name}`;
}

function getCategories() {
  const t = getTranslations();

  if (!state.menu) {
    return [];
  }

  return [
    { key: 'all', label: t.all },
    ...state.menu.categories.map((category) => ({
      key: category.name,
      label: category.name,
    })),
  ];
}

function renderCategoryTabs() {
  elements.categoryTabs.innerHTML = getCategories()
    .map((category) => `
      <button
        type="button"
        class="category-tab ${category.key === state.activeCategory ? 'active' : ''}"
        data-category="${escapeHtml(category.key)}"
        aria-pressed="${category.key === state.activeCategory ? 'true' : 'false'}"
      >
        ${escapeHtml(category.label)}
      </button>
    `)
    .join('');

  document.querySelectorAll('.category-tab').forEach((button) => {
    button.addEventListener('click', () => {
      state.activeCategory = button.dataset.category;
      renderCategoryTabs();
      renderMenu();
    });
  });
}

function renderMenu() {
  if (!state.isLoaded || !state.menu) {
    return;
  }

  const filteredCategories = state.menu.categories
    .filter((category) => state.activeCategory === 'all' || category.name === state.activeCategory)
    .map((category) => ({
      ...category,
      items: category.items.filter(itemMatchesSearch),
    }))
    .filter((category) => category.items.length > 0);

  elements.emptyState.classList.toggle('hidden', filteredCategories.length > 0);

  elements.menuContainer.innerHTML = filteredCategories
    .map(renderCategory)
    .join('');
}

function itemMatchesSearch(item) {
  const term = normalizeText(state.searchTerm);

  if (!term) {
    return true;
  }

  const searchableText = normalizeText([
    item.name,
    item.description || '',
    item.price,
    ...getItemTags(item),
  ].join(' '));

  return searchableText.includes(term);
}

function renderCategory(category) {
  return `
    <section class="menu-category">
      <h2>${escapeHtml(category.name)}</h2>
      <div class="items">
        ${category.items.map(renderItem).join('')}
      </div>
    </section>
  `;
}

function renderItem(item) {
  const tags = getItemTags(item);
  const tagsMarkup = tags.length
    ? `<div class="tags">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>`
    : '';
  const description = hasText(item.description)
    ? `<p class="description">${escapeHtml(item.description)}</p>`
    : '';

  return `
    <article class="menu-item">
      <div class="menu-item__top">
        <h3>${escapeHtml(item.name)}</h3>
        <span class="price">${escapeHtml(item.price)}</span>
      </div>
      ${description}
      ${tagsMarkup}
    </article>
  `;
}

function getItemTags(item) {
  return Array.isArray(item.tags) ? item.tags : [];
}

function normalizeText(value) {
  return String(value || '')
    .toLocaleLowerCase(supportedLanguages[state.language].locale)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function updateLanguageSwitcher() {
  elements.languageOptions.forEach((button) => {
    const isActive = button.dataset.language === state.language;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function getInitialLanguage() {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return isSupportedLanguage(savedLanguage) ? savedLanguage : DEFAULT_LANGUAGE;
}

function saveLanguage(language) {
  if (isSupportedLanguage(language)) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }
}

function isSupportedLanguage(language) {
  return Object.prototype.hasOwnProperty.call(supportedLanguages, language);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

elements.searchInput.addEventListener('input', (event) => {
  state.searchTerm = event.target.value;
  renderMenu();
});

elements.languageOptions.forEach((button) => {
  button.addEventListener('click', () => {
    const language = button.dataset.language;

    if (language !== state.language && isSupportedLanguage(language)) {
      loadMenu(language, { resetFilters: true });
    }
  });
});

loadMenu(getInitialLanguage(), { resetFilters: true });
