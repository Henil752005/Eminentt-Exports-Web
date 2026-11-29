/* ============================================================
   EMINENTT EXPORTS — Blog Engine
   Loads blogs.json, handles filtering & rendering
   ============================================================ */

(function () {
  'use strict';

  let allPosts = [];
  let activeFilter = 'all';

  async function loadBlogs() {
    try {
      const res = await fetch('data/blogs.json');
      if (res.ok) {
        allPosts = await res.json();
      }
      renderBlogGrid(allPosts);
      setupFilterTabs();
      setupNewsletterForm();
    } catch (err) {
      console.warn('Blog engine load warning:', err);
      // Render fallback static content
      renderFallback();
    }
  }

  function setupFilterTabs() {
    const tabs = document.querySelectorAll('.blog-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Update active state
        tabs.forEach(t => {
          t.classList.remove('active');
          t.style.background = '#fff';
          t.style.color = 'var(--text-grey)';
          t.style.borderColor = 'var(--border)';
        });
        tab.classList.add('active');
        tab.style.background = 'var(--primary)';
        tab.style.color = '#fff';
        tab.style.borderColor = 'var(--primary)';

        activeFilter = tab.getAttribute('data-filter');

        const filtered = activeFilter === 'all'
          ? allPosts
          : allPosts.filter(p => p.category === activeFilter);

        renderBlogGrid(filtered);
      });
    });
  }

  function renderBlogGrid(posts) {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    if (!posts || !posts.length) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius);">
          <h3 style="font-family: var(--font-heading); color: var(--primary); margin-bottom: 8px;">No Articles Found</h3>
          <p style="color: var(--text-grey);">No posts match this topic filter. Try selecting a different category.</p>
          <button onclick="document.getElementById('tab-all').click()" class="btn btn-outline" style="margin-top: 16px;">Show All Posts</button>
        </div>`;
      return;
    }

    // First post is featured (larger card)
    const [featured, ...rest] = posts;

    let html = '';

    // Featured post - full width card
    html += `
      <article class="blog-featured-card" style="grid-column: 1/-1; display: grid; grid-template-columns: 1.2fr 1fr; gap: 0; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: #ffffff; min-height: 380px;">
        <div style="position: relative; overflow: hidden;">
          <img src="${featured.image}" alt="${escapeHtml(featured.title)}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; min-height: 300px;">
          <div style="position: absolute; top: 16px; left: 16px;">
            <span style="background: var(--primary); color: #fff; padding: 5px 14px; border-radius: 99px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">${escapeHtml(featured.category)}</span>
          </div>
          <div style="position: absolute; top: 16px; right: 16px;">
            <span style="background: var(--accent); color: #fff; padding: 5px 14px; border-radius: 99px; font-size: 0.72rem; font-weight: 700;">Featured</span>
          </div>
        </div>
        <div style="padding: 40px; display: flex; flex-direction: column; justify-content: center;">
          <div style="font-size: 0.8rem; color: var(--text-light); margin-bottom: 14px;">${escapeHtml(featured.date)} &nbsp;·&nbsp; ${escapeHtml(featured.readTime)}</div>
          <h2 style="font-family: var(--font-heading); font-size: 1.5rem; color: var(--primary); margin-bottom: 14px; line-height: 1.3;">${escapeHtml(featured.title)}</h2>
          <p style="color: var(--text-grey); font-size: 0.92rem; line-height: 1.7; margin-bottom: 24px; flex-grow: 1;">${escapeHtml(featured.summary)}</p>
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <div style="font-size: 0.82rem; color: var(--text-grey);">By <strong style="color: var(--primary);">${escapeHtml(featured.author)}</strong></div>
            <a href="blog.html" class="btn btn-primary" style="padding: 10px 20px; font-size: 0.85rem;">Read Article →</a>
          </div>
        </div>
      </article>`;

    // Remaining posts - standard cards
    if (rest.length > 0) {
      html += rest.map(post => `
        <article class="catalog-card" style="grid-template-columns: 1fr; display: flex; flex-direction: column; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden;">
          <div class="catalog-card-img" style="aspect-ratio: 16/9; position: relative;">
            <img src="${post.image}" alt="${escapeHtml(post.title)}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;">
            <div style="position: absolute; top: 12px; left: 12px;">
              <span style="background: rgba(13,59,102,0.88); color: #fff; padding: 4px 12px; border-radius: 99px; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.05em;">${escapeHtml(post.category)}</span>
            </div>
          </div>
          <div class="catalog-card-body" style="display: flex; flex-direction: column; flex-grow: 1; padding: 24px;">
            <div style="font-size: 0.78rem; color: var(--text-light); margin-bottom: 10px;">${escapeHtml(post.date)} &nbsp;·&nbsp; ${escapeHtml(post.readTime)}</div>
            <h3 style="font-family: var(--font-heading); font-size: 1.1rem; color: var(--primary); margin-bottom: 10px; line-height: 1.35; flex-grow: 1;">${escapeHtml(post.title)}</h3>
            <p style="color: var(--text-grey); font-size: 0.88rem; line-height: 1.65; margin-bottom: 18px;">${escapeHtml(post.summary)}</p>
            <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 16px; border-top: 1px solid var(--border);">
              <div style="font-size: 0.8rem; color: var(--text-grey);">By <strong style="color: var(--primary);">${escapeHtml(post.author.split(',')[0])}</strong></div>
              <a href="blog.html" class="btn btn-outline" style="padding: 7px 16px; font-size: 0.8rem;">Read →</a>
            </div>
          </div>
        </article>`
      ).join('');
    }

    grid.innerHTML = html;
  }

  function renderFallback() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
        <p style="color: var(--text-grey);">Market insights are being loaded. Please refresh or check back shortly.</p>
        <a href="contact.html" class="btn btn-outline" style="margin-top: 16px;">Contact Trade Desk</a>
      </div>`;
  }

  function setupNewsletterForm() {
    const form = document.getElementById('blog-newsletter-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.textContent = '✓ Subscribed!';
        btn.disabled = true;
        btn.style.background = 'var(--success)';
      }
      setTimeout(() => {
        if (btn) {
          btn.textContent = 'Subscribe Free';
          btn.disabled = false;
          btn.style.background = '';
        }
        form.reset();
      }, 4000);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  document.addEventListener('DOMContentLoaded', loadBlogs);
})();
