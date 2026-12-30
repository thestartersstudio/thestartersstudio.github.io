(function () {
  const cfg = window.TSS_CONFIG || {};

  // Populate centralized config links and labels
  document.querySelectorAll('[data-play-store]').forEach(function (el) {
    if (cfg.PLAY_STORE_URL) el.setAttribute('href', cfg.PLAY_STORE_URL);
  });

  document.querySelectorAll('[data-contact-email]').forEach(function (el) {
    if (cfg.CONTACT_EMAIL) {
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + cfg.CONTACT_EMAIL);
      el.textContent = cfg.CONTACT_EMAIL;
    }
  });

  document.querySelectorAll('[data-support-email]').forEach(function (el) {
    if (cfg.SUPPORT_EMAIL) {
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + cfg.SUPPORT_EMAIL);
      el.textContent = cfg.SUPPORT_EMAIL;
    }
  });

  document.querySelectorAll('[data-app-name]').forEach(function (el) {
    if (cfg.APP_NAME) el.textContent = cfg.APP_NAME;
  });

  // Mobile menu toggle
  const toggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      const open = mobileNav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Filter tabs on /apps
  const tabs = document.querySelectorAll('.filter-tab');
  const items = document.querySelectorAll('.app-item');
  const emptyState = document.getElementById('emptyState');
  if (tabs.length && items.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const filter = tab.getAttribute('data-filter');
        tabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        let visibleCount = 0;
        items.forEach(function (item) {
          const cat = item.getAttribute('data-category');
          const match = filter === 'all' || cat === filter;
          item.hidden = !match;
          if (match) visibleCount++;
        });
        if (emptyState) emptyState.hidden = visibleCount > 0;
      });
    });
  }

  // Contact form logic on /contact
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const topicSelect = document.getElementById('topic');
    const appField = document.getElementById('appField');
    const successBox = document.getElementById('formSuccess');

    function syncAppField() {
      if (!topicSelect || !appField) return;
      appField.hidden = topicSelect.value !== 'App Support / Bug Report';
    }

    // Pre-fill topic via ?type=
    const params = new URLSearchParams(window.location.search);
    const typeParam = (params.get('type') || '').toLowerCase();
    if (topicSelect && typeParam) {
      if (typeParam.includes('service')) topicSelect.value = 'Service Inquiry';
      else if (typeParam.includes('support') || typeParam.includes('bug')) topicSelect.value = 'App Support / Bug Report';
      else if (typeParam.includes('partner') || typeParam.includes('general')) topicSelect.value = 'Partnership / General';
    }
    syncAppField();

    if (topicSelect) {
      topicSelect.addEventListener('change', syncAppField);
    }

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const topic = topicSelect ? topicSelect.value : 'General Inquiry';
      const name = (document.getElementById('name')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const app = (document.getElementById('app')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      const recipient =
        topic === 'App Support / Bug Report'
          ? cfg.SUPPORT_EMAIL || cfg.CONTACT_EMAIL
          : cfg.CONTACT_EMAIL;

      const subject =
        topic === 'App Support / Bug Report' && app
          ? `${topic} - ${app}`
          : `${topic} - ${name || 'Website Inquiry'}`;

      const lines = [
        `Topic: ${topic}`,
        ...(topic === 'App Support / Bug Report' && app ? [`App: ${app}`] : []),
        `Name: ${name}`,
        `Email: ${email}`,
        '',
        'Message:',
        message
      ];
      const bodyText = lines.join('\n');

      const mailto =
        `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      const copyBtn = document.getElementById('copyMessageBtn');
      if (copyBtn) {
        copyBtn.onclick = async function () {
          try {
            await navigator.clipboard.writeText(`To: ${recipient}\nSubject: ${subject}\n\n${bodyText}`);
            copyBtn.textContent = 'Copied!';
            setTimeout(function () {
              copyBtn.textContent = 'Copy Message';
            }, 2200);
          } catch (err) {
            copyBtn.textContent = recipient;
          }
        };
      }

      if (successBox) {
        successBox.classList.add('visible');
      }

      // Trigger mailto via temporary anchor click (more reliable across browsers)
      const tempLink = document.createElement('a');
      tempLink.href = mailto;
      tempLink.style.display = 'none';
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    });
  }
})();
