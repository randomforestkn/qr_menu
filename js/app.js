const state = {
  menu: null,
  activeCategory: 'Όλα',
  searchTerm: '',
  isLoaded: false,
};

const USER_FACING_MENU_ERROR = 'Το μενού δεν είναι προσωρινά διαθέσιμο. Παρακαλώ δοκιμάστε ξανά ή απευθυνθείτε στο προσωπικό.';

const elements = {
  restaurantName: document.querySelector('#restaurant-name'),
  restaurantSubtitle: document.querySelector('#restaurant-subtitle'),
  footerText: document.querySelector('#footer-text'),
  categoryTabs: document.querySelector('#category-tabs'),
  menuContainer: document.querySelector('#menu-container'),
  searchInput: document.querySelector('#search-input'),
  emptyState: document.querySelector('#empty-state'),
};

async function loadMenu() {
  showLoadingState();

  try {
    const response = await fetch('data/menu.json', { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('Menu fetch failed.');
    }

    const menu = await response.json();
    validateMenu(menu);

    state.menu = menu;
    state.isLoaded = true;
    elements.searchInput.disabled = false;
    applyRestaurantInfo();
    renderCategoryTabs();
    renderMenu();
  } catch (error) {
    console.error(error);
    showErrorState();
  }
}

function showLoadingState() {
  elements.searchInput.disabled = true;
  elements.emptyState.classList.add('hidden');
  elements.categoryTabs.innerHTML = '';
  elements.menuContainer.innerHTML = `
    <section class="status-state" aria-busy="true">
      <h2>Φόρτωση μενού...</h2>
      <p>Παρακαλώ περιμένετε λίγα δευτερόλεπτα.</p>
    </section>
  `;
}

function showErrorState() {
  state.menu = null;
  state.isLoaded = false;
  state.searchTerm = '';
  elements.searchInput.value = '';
  elements.searchInput.disabled = true;
  elements.emptyState.classList.add('hidden');
  elements.categoryTabs.innerHTML = '';
  elements.menuContainer.innerHTML = `
    <section class="status-state">
      <h2>Προσωρινό πρόβλημα</h2>
      <p>${USER_FACING_MENU_ERROR}</p>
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

function applyRestaurantInfo() {
  const info = state.menu.restaurant;
  const name = hasText(info.name) ? info.name : 'Το Εστιατόριο';
  const subtitle = hasText(info.subtitle) ? info.subtitle : '';

  document.title = `${name} | Ψηφιακό Μενού`;
  elements.restaurantName.textContent = name;
  elements.restaurantSubtitle.textContent = subtitle;
  elements.footerText.textContent = `© ${new Date().getFullYear()} ${name}`;
}

function getCategories() {
  if (!state.menu) {
    return [];
  }

  return ['Όλα', ...state.menu.categories.map((category) => category.name)];
}

function renderCategoryTabs() {
  elements.categoryTabs.innerHTML = getCategories()
    .map((category) => `
      <button
        type="button"
        class="category-tab ${category === state.activeCategory ? 'active' : ''}"
        data-category="${escapeHtml(category)}"
        aria-pressed="${category === state.activeCategory ? 'true' : 'false'}"
      >
        ${escapeHtml(category)}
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
    .filter((category) => state.activeCategory === 'Όλα' || category.name === state.activeCategory)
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
    .toLocaleLowerCase('el-GR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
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

loadMenu();
