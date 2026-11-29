/* ============================================================
   EMINENTT EXPORTS — Forms JavaScript
   Validation · File upload · Popups
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Form validation ---------- */
  const forms = document.querySelectorAll('[data-validate]');

  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Clear previous errors
      form.querySelectorAll('.form-group.error').forEach((g) => g.classList.remove('error'));

      // Validate required fields
      form.querySelectorAll('[required]').forEach((field) => {
        const group = field.closest('.form-group');
        if (!group) return;

        let valid = true;

        if (field.type === 'email') {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        } else if (field.type === 'tel') {
          valid = field.value.trim().length >= 6;
        } else if (field.tagName === 'SELECT') {
          valid = field.value !== '';
        } else {
          valid = field.value.trim() !== '';
        }

        if (!valid) {
          group.classList.add('error');
          isValid = false;
        }
      });

      if (isValid) {
        showFormSuccess(form);
      } else {
        // Scroll to first error
        const firstError = form.querySelector('.form-group.error');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });

    // Live validation — remove error on input
    form.querySelectorAll('input, textarea, select').forEach((field) => {
      field.addEventListener('input', () => {
        const group = field.closest('.form-group');
        if (group) group.classList.remove('error');
      });
    });
  });

  /* ---------- Form success ---------- */
  function showFormSuccess(form) {
    const successModal = document.getElementById('form-success-modal');
    if (successModal) {
      successModal.classList.add('open');
      // Auto-close after 4 seconds
      setTimeout(() => successModal.classList.remove('open'), 4000);
    }
    form.reset();
  }

  // Close success modal
  document.addEventListener('click', (e) => {
    if (e.target.closest('.modal-close') || e.target.classList.contains('modal-overlay')) {
      const modal = e.target.closest('.modal-overlay') || e.target;
      modal.classList.remove('open');
    }
  });

  /* ---------- File upload ---------- */
  const fileUploads = document.querySelectorAll('.file-upload');

  fileUploads.forEach((zone) => {
    const input = zone.querySelector('input[type="file"]');
    const label = zone.querySelector('.file-upload-label');

    if (!input) return;

    // Click to browse
    zone.addEventListener('click', () => input.click());

    // Drag events
    ['dragenter', 'dragover'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
      });
    });

    zone.addEventListener('drop', (e) => {
      if (e.dataTransfer.files.length) {
        input.files = e.dataTransfer.files;
        updateFileLabel(label, e.dataTransfer.files);
      }
    });

    input.addEventListener('change', () => {
      updateFileLabel(label, input.files);
    });
  });

  function updateFileLabel(label, files) {
    if (!label || !files.length) return;
    if (files.length === 1) {
      label.textContent = files[0].name;
    } else {
      label.textContent = files.length + ' files selected';
    }
  }

  /* ---------- Quick inquiry popup ---------- */
  const inquiryBtn = document.querySelectorAll('[data-open-inquiry]');
  const inquiryModal = document.getElementById('inquiry-modal');

  inquiryBtn.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (inquiryModal) inquiryModal.classList.add('open');
    });
  });

  /* ---------- Newsletter popup ---------- */
  const newsletterPopup = document.getElementById('newsletter-popup');

  if (newsletterPopup && !localStorage.getItem('aravex-newsletter-dismissed')) {
    // Show after 30 seconds
    setTimeout(() => {
      newsletterPopup.classList.add('open');
    }, 30000);
  }

  // Dismiss newsletter
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-dismiss-newsletter]')) {
      if (newsletterPopup) newsletterPopup.classList.remove('open');
      localStorage.setItem('aravex-newsletter-dismissed', '1');
    }
  });

  // Newsletter form submission
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value.trim()) {
        if (newsletterPopup) newsletterPopup.classList.remove('open');
        localStorage.setItem('aravex-newsletter-dismissed', '1');
        // Show brief success
        emailInput.value = '';
        const btn = newsletterForm.querySelector('button');
        if (btn) {
          const originalText = btn.textContent;
          btn.textContent = 'Subscribed ✓';
          setTimeout(() => { btn.textContent = originalText; }, 2000);
        }
      }
    });
  }
})();
