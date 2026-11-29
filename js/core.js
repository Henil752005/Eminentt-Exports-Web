/* ============================================================
   EMINENTT EXPORTS — Core JavaScript
   Scroll progress · Header · Reveal animations · Counters · Ripple
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Loading screen ---------- */
  const loader = document.querySelector('.loader-screen');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 300);
    });
    // Fallback: hide after 3s even if load event already fired
    setTimeout(() => loader && loader.classList.add('hidden'), 3000);
  }

  /* ---------- Scroll progress bar ---------- */
  const progress = document.getElementById('scroll-progress');

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('site-header');

  /* ---------- Back to top button ---------- */
  const totop = document.getElementById('totop-btn');

  function onScroll() {
    const doc = document.documentElement;
    const scrolled = doc.scrollTop / (doc.scrollHeight - doc.clientHeight) * 100;

    if (progress) {
      progress.style.width = Math.min(scrolled, 100) + '%';
    }

    if (header) {
      header.classList.toggle('scrolled', doc.scrollTop > 30);
    }

    if (totop) {
      totop.classList.toggle('show', doc.scrollTop > 500);
    }

    // Active nav highlighting
    highlightActiveNav();
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Back to top click
  if (totop) {
    totop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Active nav highlighting ---------- */
  function highlightActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    let current = '';
    const offset = 150;

    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger').forEach((el) => {
    revealObserver.observe(el);
  });

  /* ---------- Animated counters ---------- */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  document.querySelectorAll('.counter').forEach((el) => counterObserver.observe(el));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600; // ms
    const startTime = performance.now();

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);
      const current = Math.round(easedProgress * target);

      el.textContent = current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  /* ---------- Button ripple effect ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top = (e.clientY - rect.top) + 'px';

    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });

  /* ---------- Smooth scroll for anchor links ---------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const targetEl = document.querySelector(targetId);
    if (targetEl) {
      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const top = targetEl.offsetTop - headerHeight - 20;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });

  /* ---------- Image lazy loading (native + fallback) ---------- */
  if ('loading' in HTMLImageElement.prototype) {
    // Browser supports native lazy loading — nothing extra needed
  } else {
    // Polyfill with IntersectionObserver
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
          }
          imgObserver.unobserve(img);
        }
      });
    });
    lazyImages.forEach((img) => imgObserver.observe(img));
  }

  /* ---------- FAQ Accordion ---------- */
  document.addEventListener('click', (e) => {
    const question = e.target.closest('.faq-question');
    if (!question) return;

    const item = question.closest('.faq-item');
    if (!item) return;

    const isOpen = item.classList.contains('open');

    // Close all siblings
    const parent = item.parentElement;
    if (parent) {
      parent.querySelectorAll('.faq-item.open').forEach((faq) => {
        faq.classList.remove('open');
      });
    }

    // Toggle current
    if (!isOpen) {
      item.classList.add('open');
    }
  });

  /* ---------- Tabs ---------- */
  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.tab-btn');
    if (!tabBtn) return;

    const tabGroup = tabBtn.closest('[data-tabs]');
    if (!tabGroup) return;

    const targetId = tabBtn.dataset.tab;
    if (!targetId) return;

    // Update buttons
    tabGroup.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.remove('active'));
    tabBtn.classList.add('active');

    // Update content
    const container = tabBtn.closest('section') || document;
    container.querySelectorAll('.tab-content').forEach((content) => {
      content.classList.remove('active');
    });
    const target = container.querySelector('#' + targetId);
    if (target) {
      target.classList.add('active');
    }
  });

  // Initialize on DOM ready
  onScroll();
})();
