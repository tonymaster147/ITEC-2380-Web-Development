/* StudyForge — shared interactions
   - sticky nav scroll state
   - mobile nav toggle
   - stat counters (IntersectionObserver)
   - contact form validation
   - newsletter inline validation
   - active nav link based on filename
*/
(function () {
  'use strict';

  /* Active nav link */
  document.addEventListener('DOMContentLoaded', function () {
    var path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (path === '') path = 'index.html';
    document.querySelectorAll('.nav__links a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (href === path) a.classList.add('is-active');
    });

    /* Footer year */
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });

  /* Sticky nav scroll state */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile nav toggle */
  var toggle = document.querySelector('.nav__toggle');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    /* Close menu on link click (mobile) */
    document.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('is-open'); });
    });
  }

  /* Stat counters */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var animate = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-prefix') || '';
      var dur = 1400;
      var start = performance.now();
      var step = function (now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        var rounded = target % 1 === 0 ? Math.round(val) : val.toFixed(1);
        el.textContent = prefix + rounded.toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* Contact form validation */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var setError = function (field, msg) {
      var wrap = field.closest('.field');
      var errEl = wrap && wrap.querySelector('.err');
      if (msg) {
        wrap.classList.add('is-invalid');
        if (errEl) errEl.textContent = msg;
      } else {
        wrap.classList.remove('is-invalid');
        if (errEl) errEl.textContent = '';
      }
    };
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.elements['name'];
      var email = contactForm.elements['email'];
      var school = contactForm.elements['school'];
      var topic = contactForm.elements['topic'];
      var message = contactForm.elements['message'];
      var consent = contactForm.elements['consent'];
      var ok = true;
      if (!name.value.trim()) { setError(name, 'Please tell us your name.'); ok = false; } else setError(name, '');
      if (!emailRe.test(email.value.trim())) { setError(email, 'Enter a valid email address.'); ok = false; } else setError(email, '');
      if (!school.value.trim()) { setError(school, 'Add your school or program.'); ok = false; } else setError(school, '');
      if (!topic.value) { setError(topic, 'Pick a topic.'); ok = false; } else setError(topic, '');
      if (message.value.trim().length < 10) { setError(message, 'A few more words help us help you (10+ chars).'); ok = false; } else setError(message, '');
      if (!consent.checked) {
        var wrap = consent.closest('.form__check');
        if (wrap) wrap.style.color = 'var(--danger)';
        ok = false;
      } else {
        var wrap2 = consent.closest('.form__check');
        if (wrap2) wrap2.style.color = '';
      }
      if (ok) {
        var ok_box = document.getElementById('contact-success');
        if (ok_box) ok_box.classList.add('is-shown');
        contactForm.reset();
        contactForm.style.display = 'none';
      }
    });
    /* clear errors as user types */
    contactForm.querySelectorAll('input, textarea, select').forEach(function (el) {
      el.addEventListener('input', function () { setError(el, ''); });
    });
  }

  /* Newsletter form */
  var nlForm = document.getElementById('newsletter');
  if (nlForm) {
    nlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = nlForm.querySelector('input[type="email"]');
      var ok_box = nlForm.querySelector('.form__success');
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(input.value.trim())) {
        input.closest('.field').classList.add('is-invalid');
        return;
      }
      input.closest('.field').classList.remove('is-invalid');
      if (ok_box) ok_box.classList.add('is-shown');
      input.value = '';
    });
  }
})();
