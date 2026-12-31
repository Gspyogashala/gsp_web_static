/**
 * Guru Shishya Parampara Yogashala — Vanilla JavaScript Interactivity
 * Handles smooth scrolling, active section tracking, mobile menu toggle,
 * dynamic event rendering, image fallbacks, and toast notifications.
 */
(function () {
  'use strict';

  var SECTION_IDS = ['home', 'philosophy', 'practices', 'gatherings'];

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  /* ---------- Toast Notifications ---------- */
  function showToast(title, message, tone) {
    var container = document.getElementById('toast-container');
    if (!container) return;

    var resolvedTone = tone || 'success';
    var accentClass =
      resolvedTone === 'warning'
        ? 'border-primary/40 bg-surface-bright'
        : resolvedTone === 'info'
          ? 'border-tertiary/40 bg-surface-bright'
          : 'border-secondary/40 bg-surface-bright';
    var iconName =
      resolvedTone === 'warning'
        ? 'info'
        : resolvedTone === 'info'
          ? 'auto_stories'
          : 'check_circle';
    var iconColor =
      resolvedTone === 'warning'
        ? 'text-primary'
        : resolvedTone === 'info'
          ? 'text-tertiary'
          : 'text-secondary';

    var toast = document.createElement('div');
    toast.className =
      'rounded-xl border shadow-lg px-4 py-3 flex items-start gap-3 transition-all ' + accentClass;
    toast.innerHTML =
      '<span class="material-symbols-outlined text-[20px] mt-0.5 ' +
      iconColor +
      '">' +
      iconName +
      '</span>' +
      '<div class="flex-1 min-w-0">' +
      '<p class="font-headline-sm text-base text-on-surface leading-snug">' +
      escapeHtml(title) +
      '</p>' +
      '<p class="font-body-sm text-body-sm text-on-surface-variant font-light mt-0.5">' +
      escapeHtml(message) +
      '</p>' +
      '</div>' +
      '<button type="button" aria-label="Dismiss notification" class="text-outline hover:text-on-surface p-0.5 rounded transition-colors cursor-pointer">' +
      '<span class="material-symbols-outlined text-[18px]">close</span>' +
      '</button>';

    var closeBtn = toast.querySelector('button');
    var timerId;

    function dismiss() {
      if (timerId) clearTimeout(timerId);
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', dismiss);
    }

    container.appendChild(toast);
    timerId = setTimeout(dismiss, 4500);
  }

  /* ---------- Smooth Section Navigation ---------- */
  function setMobileMenuOpen(isOpen) {
    var mobileNav = document.getElementById('mobile-nav');
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    var icon = document.getElementById('mobile-menu-icon');
    if (!mobileNav || !toggleBtn || !icon) return;

    mobileNav.classList.toggle('hidden', !isOpen);
    mobileNav.classList.toggle('flex', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    icon.textContent = isOpen ? 'close' : 'menu';
  }

  function updateActiveNav(activeId) {
    var desktopLinks = document.querySelectorAll('[data-nav-link]');
    desktopLinks.forEach(function (link) {
      var isActive = link.getAttribute('data-nav-link') === activeId;
      if (isActive) {
        link.setAttribute('aria-current', 'location');
        link.className =
          'py-1 whitespace-nowrap shrink-0 transition-colors border-b text-sanctuary-teal border-sanctuary-teal font-semibold';
      } else {
        link.removeAttribute('aria-current');
        link.className =
          'py-1 whitespace-nowrap shrink-0 transition-colors border-b border-transparent hover:text-sanctuary-terracotta';
      }
    });

    var mobileLinks = document.querySelectorAll('[data-mobile-nav-link]');
    mobileLinks.forEach(function (link) {
      var isActive = link.getAttribute('data-mobile-nav-link') === activeId;
      if (isActive) {
        link.setAttribute('aria-current', 'location');
        link.className =
          'text-left py-2.5 px-3 rounded-lg font-mono text-xs uppercase tracking-[0.14em] transition-colors bg-sanctuary-warmcream text-sanctuary-teal font-semibold';
      } else {
        link.removeAttribute('aria-current');
        link.className =
          'text-left py-2.5 px-3 rounded-lg font-mono text-xs uppercase tracking-[0.14em] transition-colors text-sanctuary-charcoal/80 hover:bg-sanctuary-warmcream/60';
      }
    });
  }

  function scrollToSection(sectionId) {
    setMobileMenuOpen(false);
    updateActiveNav(sectionId);

    if (sectionId === 'home' || sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash !== '#home') {
        try {
          window.history.replaceState(null, '', '#home');
        } catch (err) {
          /* Ignore replaceState restrictions on file:// URLs */
        }
      }
      return;
    }

    var target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.location.hash !== '#' + sectionId) {
        try {
          window.history.replaceState(null, '', '#' + sectionId);
        } catch (err) {
          /* Ignore replaceState restrictions on file:// URLs */
        }
      }
    }
  }

  function updateScrollToTop() {
    var btn = document.getElementById('scroll-to-top-btn');
    if (!btn) return;
    var visible = window.scrollY > 320;
    btn.classList.toggle('opacity-100', visible);
    btn.classList.toggle('translate-y-0', visible);
    btn.classList.toggle('pointer-events-auto', visible);
    btn.classList.toggle('opacity-0', !visible);
    btn.classList.toggle('translate-y-4', !visible);
    btn.classList.toggle('pointer-events-none', !visible);
  }

  function handleScrollSpy() {
    var scrollMarker = window.scrollY + 140;
    var current = 'home';
    for (var i = 0; i < SECTION_IDS.length; i++) {
      var id = SECTION_IDS[i];
      var el = document.getElementById(id);
      if (el && el.offsetTop <= scrollMarker) {
        current = id;
      }
    }
    updateActiveNav(current);
    updateScrollToTop();
  }

  /* ---------- Render Upcoming Gatherings from js/data.js ---------- */
  function renderGatherings() {
    var grid = document.getElementById('gatherings-grid');
    if (!grid || !window.GSP_DATA || !Array.isArray(window.GSP_DATA.events)) return;

    var published = window.GSP_DATA.events
      .filter(function (ev) {
        return ev.status === 'Published';
      })
      .slice(0, 2);

    if (published.length === 0) return;

    grid.innerHTML = published
      .map(function (ev, idx) {
        var parts = String(ev.dateBadge || '15 OCT').split(' ');
        var dayNum = parts[0] || '15';
        var monthCode = parts[1] || 'OCT';
        var badgeColor =
          idx % 2 === 0
            ? 'bg-sanctuary-teal group-hover:bg-sanctuary-darkteal'
            : 'bg-sanctuary-darkteal group-hover:bg-sanctuary-teal';

        var locationHtml = ev.locationUrl
          ? '<a href="' +
            escapeHtml(ev.locationUrl) +
            '" target="_blank" rel="noopener noreferrer" class="underline decoration-sanctuary-terracotta/60 underline-offset-2 hover:text-sanctuary-teal hover:decoration-sanctuary-teal transition-colors">' +
            escapeHtml(ev.location) +
            '</a>'
          : '<span>' + escapeHtml(ev.location) + '</span>';

        return (
          '<div class="group bg-white rounded-2xl border editorial-border p-8 flex flex-col sm:flex-row gap-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden">' +
          '<div class="flex-shrink-0 w-28 h-32 rounded-xl text-white flex flex-col items-center justify-center p-3 shadow-md transition-colors ' +
          badgeColor +
          '">' +
          '<span class="font-serif text-4xl font-light tabular-nums">' +
          escapeHtml(dayNum) +
          '</span>' +
          '<span class="text-xs font-mono font-bold tracking-[0.2em] uppercase text-sanctuary-sand mt-0.5">' +
          escapeHtml(monthCode) +
          '</span>' +
          '<div class="w-8 h-px bg-white/30 my-2"></div>' +
          '<span class="text-[9px] font-mono uppercase tracking-widest text-sanctuary-sand/80">' +
          escapeHtml(ev.durationBadge) +
          '</span>' +
          '</div>' +
          '<div class="flex flex-col justify-between flex-grow">' +
          '<div>' +
          '<div class="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.18em] text-sanctuary-terracotta font-medium mb-1.5">' +
          '<span class="material-symbols-outlined text-[15px]">location_on</span>' +
          '<span class="flex flex-wrap items-center gap-x-1.5">' +
          locationHtml +
          '</span>' +
          '</div>' +
          '<h3 class="font-serif text-2xl text-sanctuary-charcoal mb-2 group-hover:text-sanctuary-teal transition-colors">' +
          escapeHtml(ev.title) +
          '</h3>' +
          '<p class="text-sanctuary-muted text-xs leading-relaxed font-light mb-4">' +
          escapeHtml(ev.description) +
          '</p>' +
          '</div>' +
          '<div class="flex items-center justify-end pt-4 border-t editorial-border">' +
          '<span class="text-[11px] font-mono uppercase tracking-wider text-sanctuary-muted">' +
          escapeHtml(ev.dateRange) +
          '</span>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  /* ---------- Image Fallback Handler (SanctuaryImage parity) ---------- */
  function attachImageFallbacks() {
    var images = document.querySelectorAll('img[data-fallback-title]');
    images.forEach(function (img) {
      img.addEventListener('error', function () {
        var fallback = document.createElement('div');
        fallback.setAttribute('role', 'img');
        fallback.setAttribute('aria-label', img.getAttribute('alt') || '');
        fallback.className =
          'flex flex-col items-center justify-center bg-gradient-to-br from-surface-container via-surface-container-high to-primary-fixed/40 text-on-surface-variant p-6 text-center ' +
          img.className;
        fallback.innerHTML =
          '<span class="material-symbols-outlined text-4xl text-primary/70 mb-2">spa</span>' +
          '<span class="font-serif text-base text-on-surface/80 max-w-xs">' +
          escapeHtml(img.getAttribute('data-fallback-title') || img.getAttribute('alt')) +
          '</span>';
        if (img.parentNode) {
          img.parentNode.replaceChild(fallback, img);
        }
      });
    });
  }

  /* ---------- Initialize ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderGatherings();
    attachImageFallbacks();

    // Wire all scroll-to buttons and anchors
    document
      .querySelectorAll('[data-scroll-to], [data-nav-link], [data-mobile-nav-link]')
      .forEach(function (el) {
        el.addEventListener('click', function (e) {
          var targetId =
            el.getAttribute('data-scroll-to') ||
            el.getAttribute('data-nav-link') ||
            el.getAttribute('data-mobile-nav-link');
          if (targetId) {
            e.preventDefault();
            scrollToSection(targetId);
          }
        });
      });

    // Mobile menu toggle
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        setMobileMenuOpen(!expanded);
      });
    }

    // Privacy Policy toast
    var privacyBtn = document.getElementById('privacy-policy-btn');
    if (privacyBtn) {
      privacyBtn.addEventListener('click', function () {
        showToast(
          'Privacy Consecrated',
          'Your correspondence details are held strictly within the Shala registry.'
        );
      });
    }

    // Scroll-spy active nav indicator
    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
  });

  // Expose helper globally for optional customization
  window.GSP_APP = {
    scrollToSection: scrollToSection,
    showToast: showToast,
  };
})();
