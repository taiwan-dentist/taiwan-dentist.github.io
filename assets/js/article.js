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
    siteMenu.inert = false;
    if (menuClose) menuClose.focus();
  }

  function closeMenu() {
    body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.focus();
    siteMenu.inert = true;
    siteMenu.setAttribute('aria-hidden', 'true');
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

    siteMenu.inert = true;
    siteMenu.setAttribute('role', 'dialog');
    siteMenu.setAttribute('aria-modal', 'true');
    siteMenu.setAttribute('aria-hidden', 'true');
    body.classList.add('menu-ready');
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

  if (sections.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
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
      section.classList.add('reveal-pending');
    });
  }

  /* ── 4. Figure-Row: Aspect-Ratio Balancing ── */
  /* Sets flex-grow on each figure to its image's natural aspect ratio,
     so side-by-side images share the same visible height while widths
     distribute proportionally. */
  var figureRows = document.querySelectorAll('.figure-row');

  figureRows.forEach(function (row) {
    var imgs = row.querySelectorAll('img');
    var figures = row.querySelectorAll('.article-figure');
    var loaded = 0;

    function applyRatios() {
      imgs.forEach(function (img, i) {
        if (img.naturalWidth && img.naturalHeight && figures[i]) {
          var ratio = img.naturalWidth / img.naturalHeight;
          figures[i].style.flex = ratio.toFixed(4) + ' 1 0%';
        }
      });
    }

    imgs.forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) {
        loaded++;
        if (loaded === imgs.length) applyRatios();
      } else {
        img.addEventListener('load', function () {
          loaded++;
          if (loaded === imgs.length) applyRatios();
        });
      }
    });
  });

  /* ── 5. Auto-Wrap Tables in Scroll Containers ── */
  /* Wraps every <table> inside .article-body with a scrollable
     container + gradient hint so tables don't compress on mobile. */
  var articleBody = document.querySelector('.article-body');
  if (articleBody) {
    var tables = articleBody.querySelectorAll('table');

    tables.forEach(function (table) {
      // Build wrapper structure
      var wrapper = document.createElement('div');
      wrapper.className = 'table-scroll-wrapper';

      var inner = document.createElement('div');
      inner.className = 'table-scroll-inner';

      var hint = document.createElement('div');
      hint.className = 'table-scroll-hint';

      // Insert wrapper into DOM where table was
      table.parentNode.insertBefore(wrapper, table);
      inner.appendChild(table);
      wrapper.appendChild(inner);
      wrapper.appendChild(hint);

      // Update hint visibility based on scroll position
      function updateHint() {
        var maxScroll = inner.scrollWidth - inner.clientWidth;
        if (maxScroll <= 2) {
          // No scrollable overflow — hide hint entirely
          hint.classList.add('is-hidden');
        } else if (inner.scrollLeft >= maxScroll - 4) {
          // Scrolled to the end — hide hint
          hint.classList.add('is-hidden');
        } else {
          hint.classList.remove('is-hidden');
        }
      }

      inner.addEventListener('scroll', updateHint, { passive: true });
      window.addEventListener('resize', updateHint, { passive: true });

      // Initial check (after a tick so layout settles)
      setTimeout(updateHint, 100);
    });
  }

})();
