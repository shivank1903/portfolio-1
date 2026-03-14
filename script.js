const THEME_KEY = 'portfolioTheme';
const PORTFOLIO_KEY = 'portfolioItems';

const defaultPortfolioItems = [
  // Social Media Posts
  { title: 'Social Post 01', category: 'Social Media Posts', url: 'https://www.instagram.com/p/DUZjpfnjCEC/' },
  { title: 'Social Post 02', category: 'Social Media Posts', url: 'https://www.instagram.com/p/DUI5ppljLnq/' },
  { title: 'Social Post 03', category: 'Social Media Posts', url: 'https://www.instagram.com/p/DTuBlbMDV_H/' },
  { title: 'Social Post 04', category: 'Social Media Posts', url: 'https://www.instagram.com/p/DTcgD_Ulxo3/' },
  { title: 'Social Post 05', category: 'Social Media Posts', url: 'https://www.instagram.com/p/DTUKxiyjzZC/' },

  // Instagram Carousel
  { title: 'Carousel 01', category: 'Instagram Carousel', url: 'https://www.instagram.com/reel/DVvtzHGgGru/' },
  { title: 'Carousel 02', category: 'Instagram Carousel', url: 'https://www.instagram.com/reel/DUf9z2zgI-r/' },
  { title: 'Carousel 03', category: 'Instagram Carousel', url: 'https://www.instagram.com/reel/DUV2R1jgCaU/' },
  { title: 'Carousel 04', category: 'Instagram Carousel', url: 'https://www.instagram.com/reel/DUgCpMskfLP/' },

  // Reels Covers
  { title: 'Reel Cover 01', category: 'Reels Covers', url: 'https://www.instagram.com/reel/DViyukQgKy2/' },
  { title: 'Reel Cover 02', category: 'Reels Covers', url: 'https://www.instagram.com/reel/DVqjgbSAKJK/' },

  // Video Creatives
  { title: 'Video Creative 01', category: 'Video Creatives', url: 'https://www.instagram.com/reel/DVaUsxNgC8W/' },
  { title: 'Video Creative 02', category: 'Video Creatives', url: 'https://www.instagram.com/reel/DUsIEYNDX-S/' },

  // Promotional Graphics
  { title: 'Promo Graphic 01', category: 'Promotional Graphics', url: 'https://www.instagram.com/p/DTR0uhbAq3A/' },
  { title: 'Promo Graphic 02', category: 'Promotional Graphics', url: 'https://www.instagram.com/p/DSZtZ2hk_Gp/' },
  { title: 'Promo Graphic 03', category: 'Promotional Graphics', url: 'https://www.instagram.com/reel/DTDNMIGkR01/' },

  // Brand Campaigns
  { title: 'Campaign 01', category: 'Brand Campaigns', url: 'https://www.instagram.com/reel/DRpMRnPAKxK/' },
  { title: 'Campaign 02', category: 'Brand Campaigns', url: 'https://www.instagram.com/reel/DRPTV8MgP_P/' },
  { title: 'Campaign 03', category: 'Brand Campaigns', url: 'https://www.instagram.com/reel/DU3UqwmERYG/' },

  // Ad Creatives
  { title: 'Ad Creative 01', category: 'Ad Creatives', url: 'https://www.instagram.com/p/DSJ7h3qD982/' },
  { title: 'Ad Creative 02', category: 'Ad Creatives', url: 'https://www.instagram.com/p/DSCdC7HEsol/' },
  { title: 'Ad Creative 03', category: 'Ad Creatives', url: 'https://www.instagram.com/p/DTSClmeCI4L/' }
];

const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;
const year = document.getElementById('year');
const portfolioGrid = document.getElementById('portfolioGrid');
const portfolioFilters = document.getElementById('portfolioFilters');
const modal = document.getElementById('portfolioModal');
const modalTitle = document.getElementById('modalTitle');
const modalEmbed = document.getElementById('modalEmbed');
const modalClose = document.getElementById('modalClose');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('primaryNav');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let portfolioItems = [];
let activeFilter = 'All';
let revealObserver;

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

function generateInstagramThumbnail(url, customThumbnail) {
  const candidates = getInstagramThumbnailCandidates(url, customThumbnail);
  return candidates[0] || '';
}

function getInstagramThumbnailCandidates(url, customThumbnail) {
  const { id } = parseInstagramUrl(url);
  const candidates = [];

  if (customThumbnail) {
    candidates.push(customThumbnail);
  }

  if (!id) {
    return candidates;
  }

  // Try multiple public patterns because Chrome/mobile can fail for reels on one pattern.
  candidates.push(`https://www.instagram.com/p/${id}/media/?size=l`);
  candidates.push(`https://www.instagram.com/p/${id}/media/?size=m`);
  candidates.push(`https://www.instagram.com/p/${id}/media/?size=t`);
  candidates.push(`https://www.instagram.com/reel/${id}/media/?size=l`);
  candidates.push(`https://www.instagram.com/reel/${id}/media/?size=m`);
  candidates.push(`https://www.instagram.com/reel/${id}/media/?size=t`);

  return [...new Set(candidates.filter(Boolean))];
}

function createFallbackThumbnail(title, category) {
  const safeTitle = (title || 'Portfolio').replace(/[&<>]/g, '');
  const safeCategory = (category || 'Graphic Design').replace(/[&<>]/g, '');
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='#1f6bff'/>
          <stop offset='100%' stop-color='#0f1a3d'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)'/>
      <rect x='52' y='52' width='696' height='896' rx='32' fill='rgba(255,255,255,0.10)' stroke='rgba(255,255,255,0.25)'/>
      <text x='80' y='180' fill='white' font-size='54' font-family='Inter,Arial,sans-serif' font-weight='700'>${safeTitle}</text>
      <text x='80' y='250' fill='rgba(255,255,255,0.9)' font-size='34' font-family='Inter,Arial,sans-serif'>${safeCategory}</text>
      <text x='80' y='900' fill='rgba(255,255,255,0.75)' font-size='26' font-family='Inter,Arial,sans-serif'>Shivank Pathak Portfolio</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getEmbedUrl(url) {
  const { type, id } = parseInstagramUrl(url);
  if (!id) return '';
  return `https://www.instagram.com/${type}/${id}/embed`;
}

function ensureInstagramEmbedScript() {
  return new Promise((resolve) => {
    if (window.instgrm && window.instgrm.Embeds) {
      resolve();
      return;
    }

    const existing = document.querySelector('script[data-instgrm="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.instagram.com/embed.js';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-instgrm', 'true');
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });
}

function seedPortfolioIfNeeded() {
  const stored = localStorage.getItem(PORTFOLIO_KEY);
  if (!stored) {
    const seeded = defaultPortfolioItems.map((item, idx) => ({
      id: makeId(String(idx)),
      ...item,
      thumbnail: generateInstagramThumbnail(item.url)
    }));
    localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(seeded));
  }
}

function loadPortfolioItems() {
  seedPortfolioIfNeeded();
  const stored = localStorage.getItem(PORTFOLIO_KEY);
  try {
    portfolioItems = JSON.parse(stored) || [];
  } catch {
    portfolioItems = [];
  }
}

function renderFilters() {
  const categories = ['All', ...new Set(portfolioItems.map((item) => item.category))];
  portfolioFilters.innerHTML = categories
    .map((cat) => `<button class="filter-btn ${cat === activeFilter ? 'active' : ''}" data-filter="${cat}">${cat}</button>`)
    .join('');

  portfolioFilters.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      renderFilters();
      renderPortfolio();
    });
  });
}

function renderPortfolio() {
  const filtered = activeFilter === 'All'
    ? portfolioItems
    : portfolioItems.filter((item) => item.category === activeFilter);

  portfolioGrid.innerHTML = filtered.map((item) => {
    const { type } = parseInstagramUrl(item.url);
    const normalizedCategory = (item.category || '').toLowerCase();
    const useEmbedPreview = type === 'reel'
      || normalizedCategory.includes('reel')
      || normalizedCategory.includes('carousel')
      || normalizedCategory.includes('video');
    const thumbnailCandidates = getInstagramThumbnailCandidates(item.url, item.thumbnail);
    const thumb = thumbnailCandidates[0] || '';
    const embedUrl = getEmbedUrl(item.url);
    const fallback = createFallbackThumbnail(item.title, item.category);
    return `
      <article class="card portfolio-card reveal" data-id="${item.id}">
        <div class="portfolio-thumb-wrap">
          ${useEmbedPreview && embedUrl ? `
            <iframe
              class="portfolio-preview-frame"
              src="${embedUrl}"
              title="${item.title} preview"
              loading="lazy"
              scrolling="no"
              referrerpolicy="strict-origin-when-cross-origin"
              tabindex="-1"
            ></iframe>
          ` : `
            <img
              class="portfolio-thumb"
              loading="lazy"
              src="${thumb || fallback}"
              data-fallback="${fallback}"
              data-candidates="${encodeURIComponent(JSON.stringify(thumbnailCandidates))}"
              data-candidate-index="0"
              alt="${item.title}"
              referrerpolicy="no-referrer"
            />
          `}
          <div class="portfolio-overlay"></div>
        </div>
        <div class="portfolio-info">
          <h4>${item.title}</h4>
          <p>${item.category}</p>
        </div>
      </article>
    `;
  }).join('');

  portfolioGrid.querySelectorAll('.portfolio-thumb').forEach((img) => {
    img.addEventListener('error', function onThumbError() {
      let candidates = [];
      try {
        const raw = img.getAttribute('data-candidates') || '';
        candidates = raw ? JSON.parse(decodeURIComponent(raw)) : [];
      } catch {
        candidates = [];
      }

      const currentIndex = Number.parseInt(img.getAttribute('data-candidate-index') || '0', 10);
      const nextIndex = Number.isNaN(currentIndex) ? 1 : currentIndex + 1;

      if (nextIndex < candidates.length) {
        img.setAttribute('data-candidate-index', String(nextIndex));
        img.src = candidates[nextIndex];
        return;
      }

      const fallback = img.getAttribute('data-fallback');
      if (!fallback || img.src === fallback) return;
      img.src = fallback;
    });
  });

  portfolioGrid.querySelectorAll('.portfolio-card').forEach((card) => {
    card.addEventListener('click', () => {
      const clicked = portfolioItems.find((item) => item.id === card.dataset.id);
      if (!clicked) return;
      openModal(clicked);
    });
  });

  observeReveals();
}

async function openModal(item) {
  const cleanUrl = item.url.endsWith('/') ? item.url : `${item.url}/`;
  modalTitle.textContent = `${item.title} • ${item.category}`;
  modalEmbed.innerHTML = `<blockquote class="instagram-media" data-instgrm-permalink="${cleanUrl}" data-instgrm-version="14" style="margin:0 auto; max-width:420px;"></blockquote>`;
  await ensureInstagramEmbedScript();
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  }
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modalEmbed.innerHTML = '';
  document.body.style.overflow = '';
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

function observeReveals() {
  const els = document.querySelectorAll('.reveal:not(.show), .reveal-section:not(.show)');

  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    els.forEach((el) => el.classList.add('show'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
  }

  els.forEach((el) => revealObserver.observe(el));
}

function initSectionReveals() {
  // Keep section containers always visible for cross-browser stability.
  // Element-level `.reveal` animations still run on child blocks.
}

function updateActiveNavLink() {
  if (!navLinks) return;

  const links = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length) return;

  const onScroll = () => {
    let currentId = sections[0]?.id || '';
    const trigger = window.scrollY + 130;

    sections.forEach((section) => {
      if (section.offsetTop <= trigger) {
        currentId = section.id;
      }
    });

    links.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', isActive);
    });
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initHeroMotion() {
  const heroCard = document.getElementById('heroCard');
  if (!heroCard || prefersReducedMotion || window.matchMedia('(max-width: 900px)').matches) return;

  heroCard.addEventListener('mousemove', (e) => {
    const rect = heroCard.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
    heroCard.style.transform = `perspective(700px) rotateY(${x}deg) rotateX(${y}deg)`;
  });

  heroCard.addEventListener('mouseleave', () => {
    heroCard.style.transform = 'none';
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    alert('Thanks! Your message has been captured in this demo.');
    form.reset();
  });
}

function closeMobileNav() {
  if (!navLinks || !navToggle) return;
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
}

function initMobileNav() {
  if (!navToggle || !navLinks) return;

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileNav);
  });

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Node)) return;
    if (!navLinks.classList.contains('open')) return;
    if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
    closeMobileNav();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
      closeMobileNav();
    }
  });
}

function init() {
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  initTheme();
  loadPortfolioItems();
  renderFilters();
  renderPortfolio();
  initSectionReveals();
  observeReveals();
  initHeroMotion();
  initContactForm();
  initMobileNav();
  updateActiveNavLink();

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target instanceof HTMLElement && e.target.dataset.close === 'true') {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

init();
