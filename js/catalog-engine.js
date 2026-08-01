/* ============================================================
   EMINENTT EXPORTS — Dynamic Catalog Engine
   Loads products & categories (via fetch or catalog-data.js fallback),
   handles filtering, tabs, category overview, and product rendering.
   ============================================================ */

(function () {
  'use strict';

  let globalProducts = [];
  let globalCategories = [];
  let activeCategory = 'all';

  async function loadData() {
    try {
      // Primary: Try fetching JSON asynchronously
      const [prodRes, catRes] = await Promise.all([
        fetch('data/products.json').catch(() => null),
        fetch('data/categories.json').catch(() => null)
      ]);

      if (prodRes && prodRes.ok) globalProducts = await prodRes.json();
      if (catRes && catRes.ok) globalCategories = await catRes.json();

    } catch (err) {
      console.warn('Catalog engine network fetch notice:', err);
    }

    // Fallback: Use embedded window data if fetch failed or returned empty
    if ((!globalProducts || !globalProducts.length) && window.EMINENTT_PRODUCTS) {
      globalProducts = window.EMINENTT_PRODUCTS;
    }
    if ((!globalCategories || !globalCategories.length) && window.EMINENTT_CATEGORIES) {
      globalCategories = window.EMINENTT_CATEGORIES;
    }

    // Attach CAS & HS Code mapping if available
    if (globalProducts && globalProducts.length && window.CAS_HS_MAP) {
      globalProducts.forEach(p => {
        if (window.CAS_HS_MAP[p.id]) {
          p.casNumber = window.CAS_HS_MAP[p.id].cas;
          p.hsCode = window.CAS_HS_MAP[p.id].hs;
          p.synonyms = window.CAS_HS_MAP[p.id].synonyms;
        }
      });
    }

    initCatalogView();
  }

  function initCatalogView() {
    renderCategoryOverview();
    renderCategoryTabs();
    populateCategoryDropdown();

    const catalogContainer = document.getElementById('catalog-grid-target');
    if (catalogContainer) {
      const isHomepage = window.location.pathname.endsWith('index.html') ||
                         window.location.pathname === '/' ||
                         window.location.pathname.endsWith('/');
      const productsToShow = isHomepage
        ? globalProducts.filter(p => p.featured)
        : globalProducts;
      renderProducts(productsToShow, catalogContainer);
    }

    setupFilters();
    checkUrlCategory();
  }

  function checkUrlCategory() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat') || params.get('category');
    const searchQ = params.get('search') || params.get('cas') || params.get('hs') || params.get('query');

    if (cat) {
      filterByCategory(cat);
    }

    if (searchQ) {
      const searchInput = document.getElementById('filter-search');
      if (searchInput) {
        searchInput.value = searchQ;
        applyFilters();
      }
    }
  }

  function populateCategoryDropdown() {
    const categorySelect = document.getElementById('filter-category');
    if (!categorySelect || !globalCategories.length) return;

    let optionsHtml = '<option value="all">All Categories</option>';
    optionsHtml += globalCategories.map(c => {
      const count = globalProducts.filter(p => p.categorySlug === c.slug && !p.isCategoryCard).length || c.count || 0;
      return `<option value="${c.slug}">${c.name} (${count})</option>`;
    }).join('');

    categorySelect.innerHTML = optionsHtml;
    categorySelect.value = activeCategory;
  }

  function renderCategoryOverview() {
    const overviewContainer = document.getElementById('categories-overview-grid');
    if (!overviewContainer || !globalCategories.length) return;

    overviewContainer.innerHTML = globalCategories.map(c => {
      const count = c.hasProducts
        ? globalProducts.filter(p => p.categorySlug === c.slug && !p.isCategoryCard).length || c.count || 0
        : null;
      const countLabel = count !== null ? `${count}+ Ingredients` : 'Enquire Now';
      const isActive = activeCategory === c.slug;
      
      return `
        <div class="category-badge-card ${isActive ? 'active' : ''}" data-cat-slug="${c.slug}" style="padding: 20px; border: 1.5px solid ${isActive ? 'var(--primary)' : 'var(--border)'}; border-radius: var(--radius); background: #ffffff; cursor: pointer; transition: all 0.3s var(--ease); position: relative; overflow: hidden; box-shadow: ${isActive ? 'var(--shadow-md)' : 'none'};">
          <div style="position: absolute; inset: 0; background: url('${c.image}') center/cover; opacity: 0.08; pointer-events: none;"></div>
          <div style="position: relative; z-index: 1;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span class="eyebrow" style="margin-bottom: 0; font-size: 0.68rem; padding: 4px 10px;">${countLabel}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </div>
            <h4 style="font-size: 1.05rem; font-family: var(--font-heading); color: var(--primary); margin-bottom: 6px; font-weight: 600;">${c.name}</h4>
            <p style="font-size: 0.82rem; color: var(--text-grey); margin: 0; line-height: 1.4;">${c.description ? c.description.substring(0, 80) + '…' : 'Explore our product range'}</p>
          </div>
        </div>
      `;
    }).join('');

    overviewContainer.querySelectorAll('[data-cat-slug]').forEach(card => {
      card.addEventListener('click', () => {
        const slug = card.getAttribute('data-cat-slug');
        filterByCategory(slug);
        const grid = document.getElementById('catalog-grid-target');
        if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderCategoryTabs() {
    const tabsContainer = document.getElementById('category-tabs-container');
    if (!tabsContainer || !globalCategories.length) return;

    const totalProducts = globalProducts.length;
    let html = `<button class="category-tab-btn ${activeCategory === 'all' ? 'active' : ''}" data-cat="all">All (${totalProducts})</button>`;
    
    html += globalCategories.map(c => {
      const count = c.hasProducts
        ? globalProducts.filter(p => p.categorySlug === c.slug && !p.isCategoryCard).length || c.count || 0
        : '—';
      const label = count === '—' ? c.name : `${c.name} (${count})`;
      return `<button class="category-tab-btn ${activeCategory === c.slug ? 'active' : ''}" data-cat="${c.slug}">${label}</button>`;
    }).join('');

    tabsContainer.innerHTML = html;

    tabsContainer.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        filterByCategory(cat);
      });
    });
  }

  function filterByCategory(catSlug) {
    activeCategory = catSlug;

    const categorySelect = document.getElementById('filter-category');
    if (categorySelect) categorySelect.value = catSlug;

    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === catSlug);
    });

    document.querySelectorAll('.category-badge-card').forEach(card => {
      const cardSlug = card.getAttribute('data-cat-slug');
      const isCardActive = cardSlug === catSlug;
      card.classList.toggle('active', isCardActive);
      card.style.borderColor = isCardActive ? 'var(--primary)' : 'var(--border)';
      card.style.boxShadow = isCardActive ? 'var(--shadow-md)' : 'none';
    });

    applyFilters();
  }

  function renderProducts(products, container) {
    if (!products.length) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius);">
          <h3 style="font-family: var(--font-heading); color: var(--primary); margin-bottom: 8px;">No Products Found</h3>
          <p style="color: var(--text-grey); max-width: 400px; margin: 0 auto 20px;">We couldn't find any products matching your CAS number or chemical search. Try adjusting your filters.</p>
          <button id="reset-catalog-btn" class="btn btn-outline">Show All Products</button>
        </div>`;

      const resetBtn = document.getElementById('reset-catalog-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          const searchInput = document.getElementById('filter-search');
          if (searchInput) searchInput.value = '';
          filterByCategory('all');
        });
      }
      return;
    }

    container.innerHTML = products.map(p => {
      if (p.isCategoryCard) {
        return renderCategoryCard(p);
      }
      return renderProductCard(p);
    }).join('');
  }

  function renderProductCard(p) {
    const appsHtml = (p.applications || []).slice(0, 3).map(a =>
      `<span style="display: inline-flex; align-items: center; padding: 4px 12px; background: rgba(13,59,102,0.05); border: 1px solid var(--border); border-radius: 9999px; font-size: 0.74rem; font-weight: 500; color: var(--text-grey); white-space: nowrap; height: fit-content; line-height: 1.2;">${a}</span>`
    ).join('');

    const casBadge = p.casNumber
      ? `<span style="font-size: 0.68rem; font-weight: 700; background: rgba(3,105,161,0.08); color: #0369a1; padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(3,105,161,0.2);">CAS: ${p.casNumber}</span>`
      : '';
    const hsBadge = p.hsCode
      ? `<span style="font-size: 0.68rem; font-weight: 700; background: rgba(146,64,14,0.08); color: #92400e; padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(146,64,14,0.2);">HS: ${p.hsCode}</span>`
      : '';

    return `
      <div class="product-card" data-category="${p.categorySlug}" style="display: flex; flex-direction: column; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; transition: transform var(--dur) var(--ease), box-shadow var(--dur) var(--ease);">
        <div style="position: relative; aspect-ratio: 16/9; overflow: hidden; background: #f8f9fa;">
          <img src="${p.image}" alt="${p.name}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;">
          <div style="position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; z-index: 2; pointer-events: none;">
            <span style="background: var(--primary); color: #fff; padding: 4px 10px; border-radius: 9999px; font-size: 0.68rem; font-weight: 600; line-height: 1.2; max-width: ${p.active && p.active !== '—' ? '64%' : '100%'}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.15); pointer-events: auto;" title="${p.subcategory}">${p.subcategory}</span>
            ${p.active && p.active !== '—' ? `<span style="background: rgba(199,161,90,0.95); color: #fff; padding: 4px 10px; border-radius: 9999px; font-size: 0.68rem; font-weight: 700; line-height: 1.2; white-space: nowrap; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0,0,0,0.15); pointer-events: auto;">${p.active}</span>` : ''}
          </div>
        </div>
        
        <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
            <div style="font-size: 0.72rem; font-weight: 700; color: var(--primary); background: rgba(13,59,102,0.08); padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.05em;">
              📁 ${p.categoryName || 'Specialty Chemical'}
            </div>
            <div style="display: flex; gap: 4px;">
              ${casBadge}
              ${hsBadge}
            </div>
          </div>
          <h3 style="font-size: 1.08rem; font-family: var(--font-heading); margin-bottom: 4px; line-height: 1.3; color: var(--primary); font-weight: 600;">
            <a href="product-detail.html?id=${p.id}" style="color: inherit; text-decoration: none;">${p.name}</a>
          </h3>
          <p style="font-size: 0.82rem; color: var(--text-grey); margin-bottom: 12px; line-height: 1.4;">${p.fullName}</p>
          
          <div style="display: flex; flex-wrap: wrap; align-items: center; align-content: flex-start; gap: 6px; margin-bottom: 16px; flex-grow: 1; min-height: 32px;">
            ${appsHtml}
          </div>

          <div style="padding-top: 14px; border-top: 1px solid var(--border); display: flex; gap: 8px;">
            <a href="product-detail.html?id=${p.id}" class="btn btn-outline" style="padding: 8px 14px; font-size: 0.8rem; flex: 1; text-align: center;">View Details</a>
            <a href="request-quote.html?product=${encodeURIComponent(p.name)}" class="btn btn-primary" style="padding: 8px 14px; font-size: 0.8rem; flex: 1; text-align: center;">Enquire</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderCategoryCard(p) {
    const appsHtml = (p.applications || []).slice(0, 4).map(a =>
      `<span style="display: inline-flex; align-items: center; padding: 4px 12px; background: rgba(13,59,102,0.05); border: 1px solid var(--border); border-radius: 9999px; font-size: 0.74rem; font-weight: 500; color: var(--text-grey); white-space: nowrap; height: fit-content; line-height: 1.2;">${a}</span>`
    ).join('');

    return `
      <div class="product-card" data-category="${p.categorySlug}" style="display: flex; flex-direction: column; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; position: relative;">
        <div style="position: relative; aspect-ratio: 16/9; overflow: hidden; background: #f0f2f5;">
          <img src="${p.image}" alt="${p.categoryName}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;">
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(13,59,102,0.7) 0%, transparent 60%);"></div>
          <div style="position: absolute; bottom: 14px; left: 14px; right: 14px;">
            <h3 style="font-size: 1.1rem; font-family: var(--font-heading); color: #fff; margin: 0; line-height: 1.25;">${p.name}</h3>
          </div>
          <span style="position: absolute; top: 12px; left: 12px; background: rgba(199,161,90,0.92); color: #fff; padding: 4px 12px; border-radius: 9999px; font-size: 0.68rem; font-weight: 700;">Category</span>
        </div>
        
        <div style="padding: 18px; display: flex; flex-direction: column; flex-grow: 1;">
          <p style="font-size: 0.84rem; color: var(--text-grey); margin-bottom: 12px; line-height: 1.6; flex-grow: 1;">${p.categoryDescription || p.fullName}</p>
          
          <div style="display: flex; flex-wrap: wrap; align-items: center; align-content: flex-start; gap: 6px; margin-bottom: 14px; min-height: 32px;">
            ${appsHtml}
          </div>

          <div style="padding-top: 12px; border-top: 1px solid var(--border);">
            <a href="request-quote.html?product=${encodeURIComponent(p.categoryName)}" class="btn btn-accent" style="padding: 10px 16px; font-size: 0.84rem; width: 100%; text-align: center; display: block;">Enquire About This Category →</a>
          </div>
        </div>
      </div>
    `;
  }

  function setupFilters() {
    const categorySelect = document.getElementById('filter-category');
    const searchInput = document.getElementById('filter-search');

    if (categorySelect) {
      categorySelect.addEventListener('change', () => {
        activeCategory = categorySelect.value;
        filterByCategory(activeCategory);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  }

  function applyFilters() {
    const searchInput = document.getElementById('filter-search');
    let filtered = globalProducts;

    if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter(p => p.categorySlug === activeCategory);
    }

    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      filtered = filtered.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.fullName && p.fullName.toLowerCase().includes(q)) ||
        (p.casNumber && p.casNumber.toLowerCase().includes(q)) ||
        (p.hsCode && p.hsCode.toLowerCase().includes(q)) ||
        (p.synonyms && p.synonyms.some(s => s.toLowerCase().includes(q))) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(q)) ||
        (p.applications && p.applications.some(a => a.toLowerCase().includes(q))) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(q))
      );
    }

    const catalogContainer = document.getElementById('catalog-grid-target');
    if (catalogContainer) renderProducts(filtered, catalogContainer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadData);
  } else {
    loadData();
  }
})();
