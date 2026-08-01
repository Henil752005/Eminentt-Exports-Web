/* ============================================================
   EMINENTT EXPORTS — Extras JavaScript
   Cookie consent · Custom cursor
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Cookie consent ---------- */
  const cookieBar = document.getElementById('cookie-bar');

  if (cookieBar && !localStorage.getItem('aravex-cookies-accepted')) {
    setTimeout(() => {
      cookieBar.classList.add('show');
    }, 2000);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-accept-cookies]')) {
      if (cookieBar) cookieBar.classList.remove('show');
      localStorage.setItem('aravex-cookies-accepted', '1');
    }
  });

  /* ---------- Custom cursor (desktop only) ---------- */
  const cursor = document.querySelector('.custom-cursor');

  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function updateCursor() {
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      cursorX += dx * 0.15;
      cursorY += dy * 0.15;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover state for interactive elements
    const hoverElements = document.querySelectorAll('a, button, .btn, .product-card, .industry-card, .testi-card, .blog-card, input, textarea, select');
    hoverElements.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  /* ---------- Page transition effect ---------- */
  // Add fade-in on page load
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      document.body.style.opacity = '1';
    });
  });

  // Fade out on internal navigation (same-origin links)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http') || link.target === '_blank') return;

    e.preventDefault();
    document.body.style.opacity = '0';
    setTimeout(() => {
      window.location.href = href;
    }, 300);
  });
})();
