const THEME_KEY = 'portfolioTheme';
const PORTFOLIO_KEY = 'portfolioItems';
const ADMIN_SESSION_KEY = 'portfolioAdminAuth';

const credentials = {
  username: 'admin',
  password: 'design123'
};

const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const loginMsg = document.getElementById('loginMsg');
const logoutBtn = document.getElementById('logoutBtn');

const itemForm = document.getElementById('itemForm');
const itemId = document.getElementById('itemId');
const itemTitle = document.getElementById('itemTitle');
const itemUrl = document.getElementById('itemUrl');
const itemCategory = document.getElementById('itemCategory');
const itemThumbnailFile = document.getElementById('itemThumbnailFile');
const itemThumbnailUrl = document.getElementById('itemThumbnailUrl');
const itemsList = document.getElementById('itemsList');
const resetBtn = document.getElementById('resetBtn');

let cachedItems = [];

function makeId(seed = '') {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${seed}`;
}

function parseInstagramUrl(url) {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    const type = parts[0] === 'reel' ? 'reel' : 'p';
    const id = parts[1] || '';
    return { type, id };
  } catch {
    return { type: 'p', id: '' };
  }
}

function buildThumbnail(url) {
  const { type, id } = parseInstagramUrl(url);
  if (!id) return '';
  if (type === 'p') {
    return `https://www.instagram.com/p/${id}/media/?size=l`;
  }
  return `https://www.instagram.com/reel/${id}/media/?size=l`;
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  const icon = themeToggle.querySelector('i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
}

function getItems() {
  try {
    return JSON.parse(localStorage.getItem(PORTFOLIO_KEY)) || [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(items));
}

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });
}

function showDashboard() {
  loginSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  refreshList();
}

function showLogin() {
  dashboardSection.classList.add('hidden');
  loginSection.classList.remove('hidden');
}

function refreshList() {
  cachedItems = getItems();
  if (!cachedItems.length) {
    itemsList.innerHTML = '<p class="hint">No items found. Add your first portfolio project.</p>';
    return;
  }

  itemsList.innerHTML = cachedItems.map(item => `
    <article class="item-row">
      <p><strong>${item.title}</strong></p>
      <p>${item.category}</p>
      <p><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.url}</a></p>
      <div class="row-actions">
        <button class="btn btn-secondary" data-edit="${item.id}" type="button">Edit</button>
        <button class="btn btn-ghost" data-delete="${item.id}" type="button">Delete</button>
      </div>
    </article>
  `).join('');

  itemsList.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = cachedItems.find(i => i.id === btn.dataset.edit);
      if (!item) return;
      itemId.value = item.id;
      itemTitle.value = item.title;
      itemUrl.value = item.url;
      itemCategory.value = item.category;
      itemThumbnailUrl.value = item.thumbnail || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  itemsList.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const updated = cachedItems.filter(i => i.id !== btn.dataset.delete);
      saveItems(updated);
      refreshList();
    });
  });
}

function resetForm() {
  itemForm.reset();
  itemId.value = '';
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  loginMsg.textContent = '';

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (username === credentials.username && password === credentials.password) {
    localStorage.setItem(ADMIN_SESSION_KEY, 'true');
    showDashboard();
  } else {
    loginMsg.textContent = 'Invalid username or password.';
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem(ADMIN_SESSION_KEY);
  showLogin();
});

itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = itemTitle.value.trim();
  const url = itemUrl.value.trim();
  const category = itemCategory.value;

  if (!title || !url || !category) return;

  let thumbnail = itemThumbnailUrl.value.trim();
  if (itemThumbnailFile.files && itemThumbnailFile.files[0]) {
    try {
      thumbnail = await readAsDataURL(itemThumbnailFile.files[0]);
    } catch {
      thumbnail = '';
    }
  }
  if (!thumbnail) {
    thumbnail = buildThumbnail(url);
  }

  const items = getItems();
  const existingId = itemId.value;

  if (existingId) {
    const index = items.findIndex(i => i.id === existingId);
    if (index >= 0) {
      items[index] = { ...items[index], title, url, category, thumbnail };
    }
  } else {
    items.unshift({
      id: makeId('admin'),
      title,
      url,
      category,
      thumbnail
    });
  }

  saveItems(items);
  resetForm();
  refreshList();
});

resetBtn.addEventListener('click', resetForm);

function init() {
  initTheme();
  const isAuthed = localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  if (isAuthed) {
    showDashboard();
  } else {
    showLogin();
  }
}

init();