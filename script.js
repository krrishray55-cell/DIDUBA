(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menu = document.querySelector('#main-menu');
  const menuToggle = document.querySelector('.nav-toggle');
  const navLinks = [...document.querySelectorAll('.navbar .nav-link')];
  const backToTop = document.querySelector('.back-to-top');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep the intended logo intact; show a typographic brand fallback only if the file is absent.
  document.querySelectorAll('.brand-lockup').forEach((brand) => {
    const logo = brand.querySelector('.brand-logo');
    if (!logo) return;
    const showFallback = () => brand.classList.add('logo-missing');
    logo.addEventListener('error', showFallback, { once: true });
    if (logo.complete && logo.naturalWidth === 0) showFallback();
  });

  const closeMenu = () => {
    if (!menu || !menuToggle) return;
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    document.body.classList.remove('menu-open');
  };

  if (menu && menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      menu.classList.toggle('is-open', !isOpen);
      document.body.classList.toggle('menu-open', !isOpen);
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 992) closeMenu();
    });
  }

  const updateScrollUI = () => {
    const scrollY = window.scrollY;
    header?.classList.toggle('is-scrolled', scrollY > 8);
    backToTop?.classList.toggle('is-visible', scrollY > 600);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Highlight the navigation item for the section currently in view.
  const sections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${visible.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: [0, 0.1, 0.3] });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Content remains visible if JavaScript or IntersectionObserver is unavailable.
  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Submit validated enquiries directly through FormSubmit without opening an email app.
  const form = document.querySelector('#contact-form');
  const feedback = document.querySelector('#form-feedback');
  if (form && feedback) {
    const endpoint = 'https://formsubmit.co/ajax/digitaldukaanbabu@gmail.com';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phonePattern = /^[+\d\s().-]{7,20}$/;
    const fields = [...form.querySelectorAll('.form-field input, .form-field textarea')];
    const submitButton = form.querySelector('button[type="submit"]');
    const idleButtonContent = submitButton?.innerHTML || '';

    const setError = (field, message) => {
      const wrapper = field.closest('.form-field');
      const error = wrapper?.querySelector('.field-error');
      wrapper?.classList.toggle('has-error', Boolean(message));
      field.setAttribute('aria-invalid', String(Boolean(message)));
      if (error) error.textContent = message;
    };

    fields.forEach((field) => {
      field.addEventListener('input', () => setError(field, ''));
      field.addEventListener('blur', () => {
        if (field.required && !field.value.trim()) setError(field, 'Please complete this field.');
        else if (field.type === 'email' && field.value.trim() && !emailPattern.test(field.value.trim())) setError(field, 'Enter a valid email address.');
        else if (field.name === 'phone' && field.value.trim() && !phonePattern.test(field.value.trim())) setError(field, 'Enter a valid phone number.');
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      feedback.textContent = '';
      feedback.classList.remove('is-error', 'is-success', 'is-loading');
      let firstInvalid = null;

      fields.forEach((field) => {
        const value = field.value.trim();
        let error = '';
        if (field.required && !value) error = 'Please complete this field.';
        else if (field.name === 'name' && value.length < 2) error = 'Please enter at least 2 characters.';
        else if (field.type === 'email' && !emailPattern.test(value)) error = 'Enter a valid email address.';
        else if (field.name === 'phone' && value && !phonePattern.test(value)) error = 'Enter a valid phone number.';
        else if (field.name === 'message' && value.length < 10) error = 'Please add at least 10 characters.';
        setError(field, error);
        if (error && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        feedback.textContent = 'Please check the highlighted fields and try again.';
        feedback.classList.add('is-error');
        firstInvalid.focus();
        return;
      }

      const honeypot = form.querySelector('[name="_honey"]');
      if (honeypot?.value.trim()) return;

      const payload = Object.fromEntries(new FormData(form).entries());
      payload._replyto = String(payload.email || '').trim();
      form.setAttribute('aria-busy', 'true');
      feedback.textContent = 'Sending your message…';
      feedback.classList.add('is-loading');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = 'Sending… <i class="bi bi-arrow-repeat" aria-hidden="true"></i>';
      }

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        const status = String(result.success ?? '').toLowerCase();
        if (!response.ok || status !== 'true') {
          const detail = String(result.message || '').toLowerCase();
          if (/activat|confirm|verif/.test(detail)) {
            throw new Error('activation');
          }
          throw new Error('delivery');
        }

        feedback.textContent = 'Thanks — your message has been submitted to Diduba.';
        feedback.classList.remove('is-loading');
        feedback.classList.add('is-success');
        form.reset();
        fields.forEach((field) => setError(field, ''));
      } catch (error) {
        feedback.textContent = error.message === 'activation'
          ? 'One-time setup is still needed: check digitaldukaanbabu@gmail.com for FormSubmit’s activation email, then try again.'
          : 'We couldn’t send your message just now. Please try again, or contact Diduba by WhatsApp or phone.';
        feedback.classList.remove('is-loading');
        feedback.classList.add('is-error');
      } finally {
        form.removeAttribute('aria-busy');
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = idleButtonContent;
        }
      }
    });
  }
})();
