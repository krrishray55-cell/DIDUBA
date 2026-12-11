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

  // Front-end-only form: validate, then prepare an email in the visitor's email client.
  const form = document.querySelector('#contact-form');
  const feedback = document.querySelector('#form-feedback');
  if (form && feedback) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phonePattern = /^[+\d\s().-]{7,20}$/;
    const fields = [...form.querySelectorAll('input, textarea')];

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

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      feedback.textContent = '';
      feedback.classList.remove('is-error');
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

      const values = new FormData(form);
      const name = String(values.get('name')).trim();
      const email = String(values.get('email')).trim();
      const phone = String(values.get('phone') || '').trim();
      const message = String(values.get('message')).trim();
      const subject = encodeURIComponent(`Website enquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nMessage:\n${message}`);
      feedback.textContent = 'Your email app should open with this message ready. It has not been sent until you send it from your email app.';
      window.location.href = `mailto:digitaldukaanbabu@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
