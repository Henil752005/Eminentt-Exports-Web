/* ============================================================
   EMINENTT EXPORTS — Navigation JavaScript
   Mega menu · Mobile menu · Search
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Mobile menu toggle ---------- */
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileOverlay = document.getElementById('mobile-overlay');

  function openMobile() {
    if (!mobileToggle || !mobileNav) return;
    mobileToggle.classList.add('open');
    mobileNav.classList.add('open');
    if (mobileOverlay) mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobile() {
    if (!mobileToggle || !mobileNav) return;
    mobileToggle.classList.remove('open');
    mobileNav.classList.remove('open');
    if (mobileOverlay) mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      if (mobileNav.classList.contains('open')) {
        closeMobile();
      } else {
        openMobile();
      }
    });
  }

  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', closeMobile);
  }

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobile();
  });

  // Close on navigation link click
  if (mobileNav) {
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (!link.classList.contains('has-sub')) {
          closeMobile();
        }
      });
    });
  }

  /* ---------- Mobile sub-menu toggle ---------- */
  document.addEventListener('click', (e) => {
    const subToggle = e.target.closest('.mobile-sub-toggle');
    if (!subToggle) return;
    e.preventDefault();

    const parent = subToggle.closest('li');
    if (!parent) return;

    const subMenu = parent.querySelector('.mobile-sub');
    if (!subMenu) return;

    subMenu.classList.toggle('open');
    subToggle.classList.toggle('open');
  });

  /* ---------- Search overlay ---------- */
  const searchBtn = document.getElementById('nav-search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchInput = document.getElementById('search-input');
  const searchClose = document.getElementById('search-close');

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 300);
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('open');
    document.body.style.overflow = '';
    if (searchInput) searchInput.value = '';
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) closeSearch();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchOverlay && searchOverlay.classList.contains('open')) {
      closeSearch();
    }
  });

  /* ---------- CAS Registry & HS Code Search Engine (Client-side) ---------- */
  function getSearchableProducts() {
    if (window.EMINENTT_PRODUCTS && window.EMINENTT_PRODUCTS.length) {
      return window.EMINENTT_PRODUCTS;
    }
    return [
      { id: 'pc-001', name: 'SLES', fullName: 'Sodium Laureth Sulphate', casNumber: '68891-38-3', hsCode: '3402.11', categorySlug: 'personal-care' },
      { id: 'pc-004', name: 'CAPB', fullName: 'Cocamidopropyl Betaine', casNumber: '61789-40-0', hsCode: '3402.12', categorySlug: 'personal-care' },
      { id: 'pc-016', name: 'Glycerin BP/USP', fullName: 'Glycerol', casNumber: '56-81-5', hsCode: '2905.45', categorySlug: 'personal-care' },
      { id: 'pc-021', name: 'LABSA', fullName: 'Linear Alkyl Benzene Sulphonic Acid', casNumber: '27176-87-0', hsCode: '3402.11', categorySlug: 'personal-care' },
      { id: 'pc-022', name: 'Titanium Dioxide', fullName: 'TiO2 Anatase/Rutile', casNumber: '13463-67-7', hsCode: '3206.11', categorySlug: 'paint-coating' },
      { id: 'pc-023', name: 'Caustic Soda Flakes', fullName: 'Sodium Hydroxide', casNumber: '1310-73-2', hsCode: '2815.11', categorySlug: 'cleaning-fabric' }
    ];
  }

  if (searchInput) {
    const suggestionsContainer = document.getElementById('search-suggestions');

    // Handle form submit / enter key to search
    const searchForm = searchInput.closest('form') || searchInput.parentElement;
    if (searchForm) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const q = searchInput.value.trim();
          if (q) {
            window.location.href = `products.html?search=${encodeURIComponent(q)}`;
          }
        }
      });
    }

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      if (!suggestionsContainer) return;

      if (query.length < 1) {
        suggestionsContainer.classList.remove('show');
        suggestionsContainer.innerHTML = '';
        return;
      }

      const products = getSearchableProducts();
      const matches = products.filter((p) => {
        const nameMatch = p.name && p.name.toLowerCase().includes(query);
        const fullMatch = p.fullName && p.fullName.toLowerCase().includes(query);
        const casMatch = p.casNumber && p.casNumber.toLowerCase().includes(query);
        const hsMatch = p.hsCode && p.hsCode.toLowerCase().includes(query);
        const synMatch = p.synonyms && p.synonyms.some(s => s.toLowerCase().includes(query));
        const subMatch = p.subcategory && p.subcategory.toLowerCase().includes(query);
        return nameMatch || fullMatch || casMatch || hsMatch || synMatch || subMatch;
      }).slice(0, 6);

      if (matches.length === 0) {
        suggestionsContainer.innerHTML = `
          <div style="padding: 14px 18px; font-size: 0.85rem; color: var(--text-grey); text-align: center;">
            No direct CAS / product matches found for "<strong>${query}</strong>".
            <div style="margin-top: 6px;">
              <a href="products.html?search=${encodeURIComponent(query)}" style="color: var(--primary); font-weight: 600; text-decoration: underline;">
                Search entire chemical catalog →
              </a>
            </div>
          </div>
        `;
        suggestionsContainer.classList.add('show');
        return;
      }

      suggestionsContainer.innerHTML = matches
        .map((p) => {
          const casBadge = p.casNumber ? `<span class="cas-badge" style="background: rgba(3,105,161,0.08); color: #0369a1; padding: 2px 7px; border-radius: 4px; font-size: 0.7rem; font-weight: 700; border: 1px solid rgba(3,105,161,0.2);">CAS: ${p.casNumber}</span>` : '';
          const hsBadge = p.hsCode ? `<span class="hs-badge" style="background: rgba(146,64,14,0.08); color: #92400e; padding: 2px 7px; border-radius: 4px; font-size: 0.7rem; font-weight: 700; border: 1px solid rgba(146,64,14,0.2);">HS: ${p.hsCode}</span>` : '';

          return `
            <a href="product-detail.html?id=${p.id}" class="search-suggestion-item" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid rgba(0,0,0,0.05); text-decoration: none;">
              <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;">
                <div style="width: 32px; height: 32px; border-radius: 6px; background: rgba(13,59,102,0.06); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                </div>
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  <div style="font-weight: 600; font-size: 0.88rem; color: var(--primary); font-family: var(--font-heading);">${p.name}</div>
                  <div style="font-size: 0.76rem; color: var(--text-grey); font-weight: 400; overflow: hidden; text-overflow: ellipsis;">${p.fullName || p.subcategory || ''}</div>
                </div>
              </div>
              <div style="display: flex; gap: 6px; flex-shrink: 0; align-items: center; margin-left: 10px;">
                ${casBadge}
                ${hsBadge}
              </div>
            </a>
          `;
        })
        .join('') + `
          <a href="products.html?search=${encodeURIComponent(query)}" style="display: block; text-align: center; padding: 10px; font-size: 0.8rem; font-weight: 600; color: var(--primary); background: rgba(13,59,102,0.04); text-decoration: none;">
            View All Chemical Catalog Results →
          </a>
        `;

      suggestionsContainer.classList.add('show');
    });

    // Close suggestions on outside click
    document.addEventListener('click', (e) => {
      if (suggestionsContainer && !e.target.closest('.search-bar')) {
        suggestionsContainer.classList.remove('show');
      }
    });
  }
})();

