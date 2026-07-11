/* =============================================
   article.js — Article Page Interactivity
   Vanilla JS, zero dependencies
   ============================================= */

(function () {
  'use strict';

  /* ── 0. Reduced Motion Check ── */
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReducedMotion = motionQuery.matches;

  if (prefersReducedMotion) {
    document.body.classList.add('no-motion');
  }

  motionQuery.addEventListener('change', function (e) {
    if (e.matches) {
      document.body.classList.add('no-motion');
    } else {
      document.body.classList.remove('no-motion');
    }
  });

  /* ── 1. Menu Toggle (same as main.js) ── */
  var menuToggle = document.getElementById('menu-toggle');
  var siteMenu = document.getElementById('site-menu');
  var menuClose = document.getElementById('menu-close');
  var body = document.body;

  function getMenuFocusable() {
    if (!siteMenu) return [];
    return siteMenu.querySelectorAll(
      'a[href], button, [tabindex]:not([tabindex="-1"])'
    );
  }

  function openMenu() {
    body.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    siteMenu.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      if (menuClose) menuClose.focus();
    }, 120);
  }

  function closeMenu() {
    body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    siteMenu.setAttribute('aria-hidden', 'true');
    menuToggle.focus();
  }

  if (menuToggle && siteMenu) {
    menuToggle.addEventListener('click', function () {
      if (body.classList.contains('menu-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (menuClose) {
      menuClose.addEventListener('click', closeMenu);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) {
        closeMenu();
      }
    });

    siteMenu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (!body.classList.contains('menu-open')) return;

      var focusable = getMenuFocusable();
      if (focusable.length === 0) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    siteMenu.addEventListener('click', function (e) {
      if (e.target === siteMenu) {
        closeMenu();
      }
    });
  }

  /* ── 2. Header Scroll State ── */
  var header = document.querySelector('.site-header');
  var scrollThreshold = 60;
  var ticking = false;

  function updateHeaderState() {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    ticking = false;
  }

  if (header) {
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeaderState);
        ticking = true;
      }
    }, { passive: true });

    updateHeaderState();
  }

  /* ── 3. Scroll-Reveal for Article Sections ── */
  var sections = document.querySelectorAll('.article-section');

  if (sections.length > 0 && !prefersReducedMotion) {
    if ('IntersectionObserver' in window) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              sectionObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -30px 0px'
        }
      );

      sections.forEach(function (section, index) {
        section.style.transitionDelay = (index * 60) + 'ms';
        sectionObserver.observe(section);
      });
    } else {
      sections.forEach(function (section) {
        section.classList.add('is-visible');
      });
    }
  } else {
    sections.forEach(function (section) {
      section.classList.add('is-visible');
    });
  }

})();
