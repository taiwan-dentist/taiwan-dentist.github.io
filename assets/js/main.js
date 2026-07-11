/* =============================================
   main.js — Site Interactivity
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

  /* Listen for changes (user may toggle while page is open) */
  motionQuery.addEventListener('change', function (e) {
    if (e.matches) {
      document.body.classList.add('no-motion');
    } else {
      document.body.classList.remove('no-motion');
    }
  });

  /* ── 1. Menu Toggle ── */
  var menuToggle = document.getElementById('menu-toggle');
  var siteMenu = document.getElementById('site-menu');
  var menuClose = document.getElementById('menu-close');
  var body = document.body;

  /**
   * Returns all focusable elements inside the menu overlay
   */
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

    /* Delay focus so the slide-in transition can start */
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
    /* Toggle button */
    menuToggle.addEventListener('click', function () {
      if (body.classList.contains('menu-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    /* Close button (×) */
    if (menuClose) {
      menuClose.addEventListener('click', closeMenu);
    }

    /* Close on Escape key */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) {
        closeMenu();
      }
    });

    /* Focus trap — keep Tab cycling within the menu */
    siteMenu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (!body.classList.contains('menu-open')) return;

      var focusable = getMenuFocusable();
      if (focusable.length === 0) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        /* Shift+Tab: if on first element, wrap to last */
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        /* Tab: if on last element, wrap to first */
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* Close when clicking the overlay backdrop (outside nav content) */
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

    /* Run once on load in case page is already scrolled */
    updateHeaderState();
  }

  /* ── 3. Scroll-Reveal Cards ── */
  var cards = document.querySelectorAll('.case-card');

  if (cards.length > 0 && !prefersReducedMotion) {
    if ('IntersectionObserver' in window) {
      /**
       * Detect current number of grid columns from computed style
       * so stagger delay aligns with visual row position.
       */
      function getColumnCount() {
        var gridInner = document.querySelector('.grid-inner');
        if (!gridInner) return 3;
        var style = window.getComputedStyle(gridInner);
        var columns = style.getPropertyValue('grid-template-columns');
        if (columns) {
          return columns.split(' ').length;
        }
        return 3;
      }

      function applyStaggerDelays() {
        var cols = getColumnCount();
        cards.forEach(function (card, index) {
          var columnPosition = index % cols;
          card.style.transitionDelay = (columnPosition * 80) + 'ms';
        });
      }

      /* Set initial stagger and update on resize */
      applyStaggerDelays();

      var resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(applyStaggerDelays, 150);
      });

      /* Observe cards */
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      cards.forEach(function (card) {
        observer.observe(card);
      });
    } else {
      /* Fallback for browsers without IntersectionObserver */
      cards.forEach(function (card) {
        card.classList.add('is-visible');
        card.style.transitionDelay = '0ms';
      });
    }
  } else {
    /* Reduced motion or no cards: show everything immediately */
    cards.forEach(function (card) {
      card.classList.add('is-visible');
      card.style.transitionDelay = '0ms';
    });
  }

})();
