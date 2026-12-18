/*!
 * RadialMenu — behaviour for server-rendered menus (ASP.NET Core tag helper)
 * The markup, links and active state come from the server; this script only adds
 * opening/closing, tooltips and keyboard support. It initialises every
 * [data-radial-menu] element on the page, including ones added later via
 * RadialMenu.init(element).
 *
 * Events, dispatched on the menu root:
 *   rm:open, rm:close
 *   rm:navigate (cancelable; detail = { id, label, url, index }) — call
 *   event.preventDefault() to handle navigation yourself (htmx, Turbo, …).
 * MIT License
 */
(function () {
  'use strict';

  var SELECT_DELAY = 120;

  function init(root) {
    if (!root || root.__radialMenu) return root && root.__radialMenu;

    var wheel = root.querySelector('.rm-wheel');
    var svg = wheel.querySelector('svg');
    var fab = root.querySelector('.rm-fab');
    var tip = root.querySelector('.rm-tooltip');
    var links = [].slice.call(svg.querySelectorAll('.rm-slice-link'));
    var arc = svg.querySelector('.rm-arc');
    var isOpen = false;
    var timer;

    function activeIndex() {
      for (var i = 0; i < links.length; i++) if (links[i].getAttribute('aria-current') === 'page') return i;
      return 0;
    }

    function emit(name, detail, cancelable) {
      var evt = new CustomEvent(name, { bubbles: true, cancelable: !!cancelable, detail: detail });
      return root.dispatchEvent(evt);
    }

    function setOpen(open, returnFocus) {
      if (isOpen === open) return;
      isOpen = open;
      root.classList.toggle('is-open', open);
      fab.setAttribute('aria-expanded', String(open));
      svg.setAttribute('aria-hidden', String(!open));
      if (!open) hideTip();
      if (!open && returnFocus) fab.focus();
      emit(open ? 'rm:open' : 'rm:close');
    }

    function paintActive(idx) {
      links.forEach(function (a, i) {
        if (i === idx) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        a.querySelector('.rm-slice').classList.toggle('is-active', i === idx);
      });
      [].forEach.call(svg.querySelectorAll('.rm-icon'), function (g) {
        g.classList.toggle('is-active', +g.getAttribute('data-rm-icon') === idx);
      });
      arc.setAttribute('d', links[idx].getAttribute('data-rm-arc'));
    }

    function select(idx) {
      var a = links[idx];
      paintActive(idx);
      clearTimeout(timer);
      timer = setTimeout(function () {
        setOpen(false);
        var detail = { id: a.getAttribute('data-rm-id'), label: a.getAttribute('aria-label'), url: a.getAttribute('href'), index: idx };
        if (emit('rm:navigate', detail, true) && detail.url && detail.url !== '#') window.location.assign(detail.url); // SVG <a>.href is not a string
      }, SELECT_DELAY);
    }

    function center(idx) {
      return links[idx].getAttribute('data-rm-center').split(',').map(Number);
    }

    function showTip(idx) {
      var c = center(idx);
      var scale = wheel.getBoundingClientRect().width / 360;
      tip.textContent = links[idx].getAttribute('aria-label');
      tip.style.left = (c[0] * scale) + 'px';
      tip.style.top = (c[1] * scale - 34 * scale) + 'px';
      tip.classList.add('is-show');
    }
    function hideTip() { tip.classList.remove('is-show'); }

    function indexOf(target) {
      var a = target.closest && target.closest('.rm-slice-link');
      return a ? links.indexOf(a) : -1;
    }

    fab.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!isOpen); });
    fab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setOpen(true);
        links[activeIndex()].focus();
      }
    });

    wheel.addEventListener('click', function (e) {
      var i = indexOf(e.target);
      if (i < 0) return;
      e.preventDefault(); // follow the link after the selection animation
      select(i);
    });
    wheel.addEventListener('mouseover', function (e) {
      var i = indexOf(e.target);
      if (i >= 0 && isOpen) showTip(i);
    });
    wheel.addEventListener('mouseout', function (e) {
      if (indexOf(e.relatedTarget || document.body) < 0) hideTip();
    });
    wheel.addEventListener('keydown', function (e) {
      var i = indexOf(e.target);
      if (i < 0) return;
      var n = links.length, next;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': next = (i + 1) % n; break;
        case 'ArrowLeft': case 'ArrowUp': next = (i - 1 + n) % n; break;
        case 'Home': next = 0; break;
        case 'End': next = n - 1; break;
        case 'Enter': case ' ': e.preventDefault(); select(i); fab.focus(); return;
        case 'Tab': setOpen(false); return;
        default: return;
      }
      e.preventDefault();
      links[next].focus();
      showTip(next);
    });

    function onDocClick(e) { if (isOpen && !root.contains(e.target)) setOpen(false); }
    function onDocKey(e) { if (e.key === 'Escape' && isOpen) setOpen(false, true); }
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKey);

    var api = {
      open: function () { setOpen(true); },
      close: function () { setOpen(false); },
      toggle: function () { setOpen(!isOpen); },
      isOpen: function () { return isOpen; },
      setActive: function (id) {
        for (var i = 0; i < links.length; i++) if (links[i].getAttribute('data-rm-id') === id) return paintActive(i);
      },
      destroy: function () {
        clearTimeout(timer);
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onDocKey);
        delete root.__radialMenu;
      }
    };
    root.__radialMenu = api;
    return api;
  }

  function initAll(scope) {
    [].forEach.call((scope || document).querySelectorAll('[data-radial-menu]'), init);
  }

  window.RadialMenu = window.RadialMenu || {};
  window.RadialMenu.init = init;
  window.RadialMenu.initAll = initAll;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
})();
