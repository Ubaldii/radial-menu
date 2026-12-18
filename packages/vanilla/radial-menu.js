/*!
 * RadialMenu — vanilla JavaScript implementation (SVG, zero dependencies)
 * Variants: glass · neon · liquid
 * Styles: radial-menu.css (same stylesheet for every implementation)
 * MIT License
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) define([], factory);
  else if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RadialMenu = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- geometry (SVG viewBox 360×360) ---------- */
  var CX = 180, CY = 180, R_INNER = 90, R_OUTER = 165, GAP_DEG = 2;
  var VARIANTS = ['glass', 'neon', 'liquid'];
  var uid = 0;

  /* ---------- built-in icons (24×24, stroke) ---------- */
  var ICONS = {
    home:  '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    grid:  '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    cube:  '<path d="M12 3 21 8v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    user:  '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
    gear:  '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    help:  '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/>',
    mail:  '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
  };

  function polar(r, deg) {
    var a = deg * Math.PI / 180;
    return [+(CX + r * Math.cos(a)).toFixed(3), +(CY + r * Math.sin(a)).toFixed(3)];
  }

  function geometry(n) {
    var sliceDeg = 360 / n;
    var start = -90 - sliceDeg / 2; // slice 0 centred at the top
    return {
      slice: function (i) {
        var a1 = start + i * sliceDeg + GAP_DEG / 2;
        var a2 = start + (i + 1) * sliceDeg - GAP_DEG / 2;
        var large = (a2 - a1) > 180 ? 1 : 0;
        var p1 = polar(R_INNER, a1), p2 = polar(R_OUTER, a1);
        var p3 = polar(R_OUTER, a2), p4 = polar(R_INNER, a2);
        return 'M' + p1 + 'L' + p2 + 'A' + R_OUTER + ' ' + R_OUTER + ' 0 ' + large + ' 1 ' + p3 +
               'L' + p4 + 'A' + R_INNER + ' ' + R_INNER + ' 0 ' + large + ' 0 ' + p1 + 'Z';
      },
      arc: function (i) {
        var r = R_OUTER + 6;
        var a1 = start + i * sliceDeg + GAP_DEG / 2 + 1;
        var a2 = start + (i + 1) * sliceDeg - GAP_DEG / 2 - 1;
        var large = (a2 - a1) > 180 ? 1 : 0;
        return 'M' + polar(r, a1) + 'A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + polar(r, a2);
      },
      center: function (i) {
        return polar((R_INNER + R_OUTER) / 2, start + (i + 0.5) * sliceDeg);
      }
    };
  }

  /* option name → CSS custom property read by radial-menu.css */
  var COLOR_VARS = { sliceColor: '--rm-color-slice', hoverColor: '--rm-color-hover', fabColor: '--rm-color-fab' };

  function applyColors(host, colors) {
    Object.keys(COLOR_VARS).forEach(function (key) {
      if (!(key in colors)) return;
      if (colors[key]) host.style.setProperty(COLOR_VARS[key], colors[key]);
      else host.style.removeProperty(COLOR_VARS[key]);
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildSVG(id, sections, geo) {
    var slices = '', icons = '';
    sections.forEach(function (s, i) {
      slices += '<path class="rm-slice" role="menuitem" tabindex="-1" style="--rm-i:' + i + '" data-rm-idx="' + i +
                '" aria-label="' + esc(s.label) + '" d="' + geo.slice(i) + '"></path>';
      var icon = s.icon ? (ICONS[s.icon] || s.icon) : '';
      if (icon) {
        var c = geo.center(i);
        icons += '<g class="rm-icon" data-rm-icon="' + i + '" transform="translate(' + (c[0] - 12) + ' ' + (c[1] - 12) + ')">' +
                 '<g class="rm-icon-inner" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                 icon + '</g></g>';
      }
    });
    return '<svg viewBox="0 0 360 360" role="menu" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + id + '-edge" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" style="stop-color:var(--rm-edge-1)"/><stop offset="100%" style="stop-color:var(--rm-edge-2)"/></linearGradient>' +
        '<linearGradient id="' + id + '-rim" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" style="stop-color:var(--rm-rim-1)"/><stop offset="50%" style="stop-color:var(--rm-rim-2)"/><stop offset="100%" style="stop-color:var(--rm-rim-3)"/></linearGradient>' +
        '<linearGradient id="' + id + '-active" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" style="stop-color:var(--rm-active-1)"/><stop offset="100%" style="stop-color:var(--rm-active-2)"/></linearGradient>' +
      '</defs>' +
      '<circle class="rm-ring" cx="' + CX + '" cy="' + CY + '" r="' + (R_OUTER + 6) + '" stroke="url(#' + id + '-rim)"></circle>' +
      '<g class="rm-slices" style="--rm-edge:url(#' + id + '-edge);--rm-active-fill:url(#' + id + '-active)">' + slices + '</g>' +
      '<path class="rm-arc" d="' + geo.arc(0) + '"></path>' +
      '<g class="rm-icons" aria-hidden="true">' + icons + '</g>' +
    '</svg>';
  }

  /**
   * Mount a radial menu.
   * @param {string|Element} target
   * @param {object} options  see README / radial-menu.d.ts
   */
  function mount(target, options) {
    var host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!host) throw new Error('[RadialMenu] target not found');
    var opts = options || {};
    var sections = opts.sections || [];
    if (sections.length < 3 || sections.length > 8) {
      throw new Error('[RadialMenu] sections must contain 3 to 8 items');
    }

    var id = 'rm' + (++uid);
    var geo = geometry(sections.length);
    var variant = VARIANTS.indexOf(opts.variant) >= 0 ? opts.variant : 'glass';
    var onNavigate = typeof opts.onNavigate === 'function'
      ? opts.onNavigate
      : function (s) { if (s.url) window.location.href = s.url; };
    var onToggle = typeof opts.onToggle === 'function' ? opts.onToggle : function () {};
    var isOpen = false;
    var activeIdx = Math.max(0, sections.findIndex(function (s) { return s.id === opts.activeId; }));
    var focusIdx = activeIdx;
    var selectTimer;

    host.classList.add('rm-root', 'rm-' + variant);
    if (opts.position === 'static') host.classList.add('rm-static');
    applyColors(host, opts);
    host.innerHTML =
      '<div class="rm-wheel"><div class="rm-frost" aria-hidden="true"></div>' + buildSVG(id, sections, geo) + '</div>' +
      '<button class="rm-fab" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="' + id + '-menu">' +
        '<span class="rm-fab-label">' + esc(opts.fabLabel || 'MENU') + '</span></button>' +
      '<div class="rm-tooltip" role="presentation"></div>';

    var wheel = host.querySelector('.rm-wheel');
    var svg = wheel.querySelector('svg');
    var fab = host.querySelector('.rm-fab');
    var tip = host.querySelector('.rm-tooltip');
    var sliceEls = [].slice.call(svg.querySelectorAll('.rm-slice'));
    var iconEls = [].slice.call(svg.querySelectorAll('.rm-icon'));
    var arc = svg.querySelector('.rm-arc');
    svg.id = id + '-menu';

    function setActive(idx) {
      activeIdx = idx;
      sliceEls.forEach(function (el, i) {
        el.classList.toggle('is-active', i === idx);
        el.setAttribute('aria-current', i === idx ? 'page' : 'false');
      });
      iconEls.forEach(function (el) { el.classList.toggle('is-active', +el.getAttribute('data-rm-icon') === idx); });
      arc.setAttribute('d', geo.arc(idx));
    }

    function open() {
      if (isOpen) return;
      isOpen = true;
      host.classList.add('is-open');
      fab.setAttribute('aria-expanded', 'true');
      svg.setAttribute('aria-hidden', 'false');
      focusIdx = activeIdx;
      onToggle(true);
    }
    function close(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      host.classList.remove('is-open');
      fab.setAttribute('aria-expanded', 'false');
      svg.setAttribute('aria-hidden', 'true');
      hideTip();
      if (returnFocus) fab.focus();
      onToggle(false);
    }
    function select(idx) {
      setActive(idx);
      clearTimeout(selectTimer);
      selectTimer = setTimeout(function () { close(); onNavigate(sections[idx], idx); }, 120);
    }

    function showTip(idx) {
      var c = geo.center(idx);
      var scale = wheel.getBoundingClientRect().width / 360;
      tip.textContent = sections[idx].label;
      tip.style.left = (c[0] * scale) + 'px';
      tip.style.top = (c[1] * scale - 34 * scale) + 'px';
      tip.classList.add('is-show');
    }
    function hideTip() { tip.classList.remove('is-show'); }

    /* ---------- events ---------- */
    function onFab(e) { e.stopPropagation(); isOpen ? close() : open(); }
    function onFabKey(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); open(); sliceEls[focusIdx].focus();
      }
    }
    function onWheelClick(e) {
      var s = e.target.closest('.rm-slice');
      if (s) select(+s.getAttribute('data-rm-idx'));
    }
    function onOver(e) {
      var s = e.target.closest('.rm-slice');
      if (s && isOpen) showTip(+s.getAttribute('data-rm-idx'));
    }
    function onOut(e) {
      if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.rm-slice')) hideTip();
    }
    function onSliceKey(e) {
      var s = e.target.closest('.rm-slice');
      if (!s) return;
      var n = sections.length, i = +s.getAttribute('data-rm-idx');
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') focusIdx = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') focusIdx = (i - 1 + n) % n;
      else if (e.key === 'Home') focusIdx = 0;
      else if (e.key === 'End') focusIdx = n - 1;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); fab.focus(); return; }
      else if (e.key === 'Tab') { close(); return; }
      else return;
      e.preventDefault();
      sliceEls[focusIdx].focus();
      showTip(focusIdx);
    }
    function onDocClick(e) { if (isOpen && !host.contains(e.target)) close(); }
    function onDocKey(e) { if (e.key === 'Escape' && isOpen) close(true); }

    fab.addEventListener('click', onFab);
    fab.addEventListener('keydown', onFabKey);
    wheel.addEventListener('click', onWheelClick);
    wheel.addEventListener('mouseover', onOver);
    wheel.addEventListener('mouseout', onOut);
    wheel.addEventListener('keydown', onSliceKey);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKey);

    setActive(activeIdx);

    return {
      open: open,
      close: function () { close(); },
      toggle: function () { isOpen ? close() : open(); },
      isOpen: function () { return isOpen; },
      setActive: function (sectionId) {
        var i = sections.findIndex(function (s) { return s.id === sectionId; });
        if (i >= 0) setActive(i);
      },
      getActive: function () { return sections[activeIdx]; },
      setVariant: function (v) {
        if (VARIANTS.indexOf(v) < 0) return;
        host.classList.remove('rm-' + variant);
        variant = v;
        host.classList.add('rm-' + variant);
      },
      setLabel: function (text) { fab.querySelector('.rm-fab-label').textContent = text; },
      /** Change the colours: { sliceColor, hoverColor, fabColor }. null or '' goes back to the variant's colour. */
      setColors: function (colors) { applyColors(host, colors || {}); },
      destroy: function () {
        clearTimeout(selectTimer);
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onDocKey);
        host.innerHTML = '';
        applyColors(host, { sliceColor: null, hoverColor: null, fabColor: null });
        host.classList.remove('rm-root', 'rm-' + variant, 'rm-static', 'is-open');
      }
    };
  }

  return { mount: mount, geometry: geometry, icons: ICONS, variants: VARIANTS.slice(), version: '0.2.0' };
});
