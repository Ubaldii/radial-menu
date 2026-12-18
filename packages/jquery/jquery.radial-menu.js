/*!
 * RadialMenu — jQuery plugin (native implementation, needs only jQuery 3+)
 * Variants: glass · neon · liquid
 * Styles: radial-menu.css (same stylesheet for every implementation)
 * MIT License
 *
 *   $('#menu').radialMenu({ sections: [...], variant: 'neon' });
 *   $('#menu').radialMenu('open' | 'close' | 'toggle' | 'destroy');
 *   $('#menu').radialMenu('setActive', 'profile');
 *   $('#menu').radialMenu('option', 'variant', 'liquid');
 *   $('#menu').on('rm:navigate', function (e, section, index) { e.preventDefault(); });
 */
(function (factory) {
  if (typeof define === 'function' && define.amd) define(['jquery'], factory);
  else if (typeof module === 'object' && module.exports) module.exports = factory(require('jquery'));
  else factory(window.jQuery);
})(function ($) {
  'use strict';
  if (!$) throw new Error('[radialMenu] jQuery is required');

  var PLUGIN = 'radialMenu';
  var NS = '.' + PLUGIN;
  var VARIANTS = ['glass', 'neon', 'liquid'];
  var SELECT_DELAY = 120;
  var uid = 0;

  /* ---------- geometry (SVG viewBox 360×360, same as every implementation) ---------- */
  var CX = 180, CY = 180, R_INNER = 90, R_OUTER = 165, GAP_DEG = 2;

  function polar(r, deg) {
    var a = deg * Math.PI / 180;
    return [+(CX + r * Math.cos(a)).toFixed(3), +(CY + r * Math.sin(a)).toFixed(3)];
  }

  function geometry(n) {
    var sliceDeg = 360 / n;
    var start = -90 - sliceDeg / 2;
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

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* option name → CSS custom property read by radial-menu.css */
  var COLOR_VARS = { sliceColor: '--rm-color-slice', hoverColor: '--rm-color-hover', fabColor: '--rm-color-fab' };

  /** Creates an SVG element as a jQuery object (jQuery's $('<tag>') would use the HTML namespace). */
  function $svg(tag, attrs) {
    return $(document.createElementNS(SVG_NS, tag)).attr(attrs || {});
  }

  /** Parses icon markup (built-in or custom) into SVG nodes. */
  function iconNodes(markup) {
    var tmp = document.createElementNS(SVG_NS, 'svg');
    tmp.innerHTML = markup;
    return $(tmp).contents();
  }

  function gradient(id, x2, y2, stops) {
    var $g = $svg('linearGradient', { id: id, x1: 0, y1: 0, x2: x2, y2: y2 });
    $.each(stops, function (_, s) {
      $g.append($svg('stop', { offset: s[0], style: 'stop-color:var(' + s[1] + ')' }));
    });
    return $g;
  }

  /* ---------- plugin ---------- */
  function RadialMenu(element, options) {
    this.$el = $(element);
    this.options = $.extend({}, $.fn[PLUGIN].defaults, options);
    this.id = 'rm-jq' + (++uid);
    this.ns = NS + this.id;
    this._init();
  }

  RadialMenu.prototype = {
    _init: function () {
      var o = this.options;
      var n = (o.sections || []).length;
      if (n < 3 || n > 8) throw new Error('[radialMenu] sections must contain 3 to 8 items');

      this.sections = o.sections.slice();
      this.geo = geometry(n);
      this.variant = $.inArray(o.variant, VARIANTS) >= 0 ? o.variant : 'glass';
      this.opened = false;
      this.activeIdx = this._indexOf(o.activeId);
      this._render();
      this._bind();
      this._paintActive();
    },

    _indexOf: function (id) {
      for (var i = 0; i < this.sections.length; i++) if (this.sections[i].id === id) return i;
      return 0;
    },

    _render: function () {
      var id = this.id, geo = this.geo;

      var $slices = $svg('g', { 'class': 'rm-slices' })
        .css({ '--rm-edge': 'url(#' + id + '-edge)', '--rm-active-fill': 'url(#' + id + '-active)' });
      var $icons = $svg('g', { 'class': 'rm-icons', 'aria-hidden': 'true' });

      $.each(this.sections, function (i, s) {
        $slices.append($svg('path', {
          'class': 'rm-slice', role: 'menuitem', tabindex: -1,
          'aria-label': s.label, 'data-rm-idx': i, d: geo.slice(i)
        }).css('--rm-i', String(i)));

        var markup = s.icon ? (ICONS[s.icon] || s.icon) : '';
        if (markup) {
          var c = geo.center(i);
          $icons.append(
            $svg('g', { 'class': 'rm-icon', 'data-rm-icon': i, transform: 'translate(' + (c[0] - 12) + ' ' + (c[1] - 12) + ')' })
              .append($svg('g', {
                'class': 'rm-icon-inner', fill: 'none', 'stroke-width': 1.7,
                'stroke-linecap': 'round', 'stroke-linejoin': 'round'
              }).append(iconNodes(markup)))
          );
        }
      });

      this.$svg = $svg('svg', { id: id + '-menu', viewBox: '0 0 360 360', role: 'menu', 'aria-hidden': 'true' }).append(
        $svg('defs').append(
          gradient(id + '-edge', 0, 1, [['0%', '--rm-edge-1'], ['100%', '--rm-edge-2']]),
          gradient(id + '-rim', 1, 1, [['0%', '--rm-rim-1'], ['50%', '--rm-rim-2'], ['100%', '--rm-rim-3']]),
          gradient(id + '-active', 0, 1, [['0%', '--rm-active-1'], ['100%', '--rm-active-2']])
        ),
        $svg('circle', { 'class': 'rm-ring', cx: CX, cy: CY, r: R_OUTER + 6, stroke: 'url(#' + id + '-rim)' }),
        $slices,
        $svg('path', { 'class': 'rm-arc' }),
        $icons
      );

      this.$wheel = $('<div class="rm-wheel"/>').append('<div class="rm-frost" aria-hidden="true"/>', this.$svg);
      this.$fab = $('<button class="rm-fab" type="button" aria-haspopup="menu" aria-expanded="false"/>')
        .attr('aria-controls', id + '-menu')
        .append($('<span class="rm-fab-label"/>').text(this.options.fabLabel));
      this.$tip = $('<div class="rm-tooltip" role="presentation"/>');

      this.$slices = $slices.children('.rm-slice');
      this.$icons = $icons.children('.rm-icon');
      this.$arc = this.$svg.children('.rm-arc');

      this.$el
        .addClass('rm-root rm-' + this.variant)
        .toggleClass('rm-static', this.options.position === 'static')
        .empty()
        .append(this.$wheel, this.$fab, this.$tip);
      this._applyColors(this.options);
    },

    _applyColors: function (colors) {
      var el = this.$el[0];
      $.each(COLOR_VARS, function (key, prop) {
        if (!(key in colors)) return;
        if (colors[key]) el.style.setProperty(prop, colors[key]);
        else el.style.removeProperty(prop);
      });
    },

    _bind: function () {
      var self = this;

      this.$fab
        .on('click' + NS, function (e) { e.stopPropagation(); self.toggle(); })
        .on('keydown' + NS, function (e) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            self.open();
            self.$slices.eq(self.activeIdx).trigger('focus');
          }
        });

      this.$wheel
        .on('click' + NS, '.rm-slice', function () { self._select(+$(this).attr('data-rm-idx')); })
        .on('mouseenter' + NS, '.rm-slice', function () { if (self.opened) self._showTip(+$(this).attr('data-rm-idx')); })
        .on('mouseleave' + NS, '.rm-slice', function () { self._hideTip(); })
        .on('keydown' + NS, '.rm-slice', function (e) { self._onSliceKey(e, +$(this).attr('data-rm-idx')); });

      $(document)
        .on('click' + this.ns, function (e) {
          if (self.opened && !$.contains(self.$el[0], e.target)) self.close();
        })
        .on('keydown' + this.ns, function (e) {
          if (e.key === 'Escape' && self.opened) self.close(true);
        });
    },

    _onSliceKey: function (e, i) {
      var n = this.sections.length, next;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': next = (i + 1) % n; break;
        case 'ArrowLeft': case 'ArrowUp': next = (i - 1 + n) % n; break;
        case 'Home': next = 0; break;
        case 'End': next = n - 1; break;
        case 'Enter': case ' ':
          e.preventDefault();
          this._select(i);
          this.$fab.trigger('focus');
          return;
        case 'Tab': this.close(); return;
        default: return;
      }
      e.preventDefault();
      this.$slices.eq(next).trigger('focus');
      this._showTip(next);
    },

    _paintActive: function () {
      var idx = this.activeIdx;
      this.$slices.each(function (i) {
        $(this).toggleClass('is-active', i === idx).attr('aria-current', i === idx ? 'page' : null);
      });
      this.$icons.each(function () {
        $(this).toggleClass('is-active', +$(this).attr('data-rm-icon') === idx);
      });
      this.$arc.attr('d', this.geo.arc(idx));
    },

    _select: function (idx) {
      var self = this, section = this.sections[idx];
      this.activeIdx = idx;
      this._paintActive();
      clearTimeout(this._timer);
      this._timer = setTimeout(function () {
        self.close();
        var evt = $.Event('rm:navigate');
        self.$el.trigger(evt, [section, idx]);
        if (evt.isDefaultPrevented()) return;
        if (typeof self.options.onNavigate === 'function') self.options.onNavigate.call(self.$el[0], section, idx);
        else if (section.url) window.location.href = section.url;
      }, SELECT_DELAY);
    },

    _showTip: function (idx) {
      var c = this.geo.center(idx);
      var scale = this.$wheel[0].getBoundingClientRect().width / 360;
      this.$tip
        .text(this.sections[idx].label)
        .css({ left: c[0] * scale, top: c[1] * scale - 34 * scale })
        .addClass('is-show');
    },

    _hideTip: function () { this.$tip.removeClass('is-show'); },

    _setOpen: function (open) {
      if (this.opened === open) return;
      this.opened = open;
      this.$el.toggleClass('is-open', open);
      this.$fab.attr('aria-expanded', String(open));
      this.$svg.attr('aria-hidden', String(!open));
      if (!open) this._hideTip();
      this.$el.trigger(open ? 'rm:open' : 'rm:close');
      if (typeof this.options.onToggle === 'function') this.options.onToggle.call(this.$el[0], open);
    },

    /* ---------- public methods ---------- */
    open: function () { this._setOpen(true); },
    close: function (returnFocus) {
      this._setOpen(false);
      if (returnFocus === true) this.$fab.trigger('focus');
    },
    toggle: function () { this._setOpen(!this.opened); },
    isOpen: function () { return this.opened; },
    setActive: function (id) {
      for (var i = 0; i < this.sections.length; i++) {
        if (this.sections[i].id === id) { this.activeIdx = i; this._paintActive(); return; }
      }
    },
    getActive: function () { return this.sections[this.activeIdx]; },
    setVariant: function (v) {
      if ($.inArray(v, VARIANTS) < 0) return;
      this.$el.removeClass('rm-' + this.variant).addClass('rm-' + v);
      this.variant = this.options.variant = v;
    },
    setLabel: function (text) {
      this.options.fabLabel = text;
      this.$fab.children('.rm-fab-label').text(text);
    },
    /** Change the colours: { sliceColor, hoverColor, fabColor }. null or '' goes back to the variant's colour. */
    setColors: function (colors) {
      var self = this;
      $.each(COLOR_VARS, function (key) { if (colors && key in colors) self.options[key] = colors[key]; });
      this._applyColors(colors || {});
    },
    /** Read or change an option. Structural options re-render the menu. */
    option: function (key, value) {
      if (value === undefined) return this.options[key];
      if (key === 'variant') return this.setVariant(value);
      if (key === 'fabLabel') return this.setLabel(value);
      if (key === 'activeId') return this.setActive(value);
      if (key in COLOR_VARS) { var c = {}; c[key] = value; return this.setColors(c); }
      this.options[key] = value;
      if (key === 'sections' || key === 'position') {
        var activeId = this.getActive().id;
        this._teardown();
        this.options.activeId = activeId;
        this._init();
      }
    },
    destroy: function () {
      this._teardown();
      this.$el.removeData(PLUGIN);
    },

    _teardown: function () {
      clearTimeout(this._timer);
      $(document).off(this.ns);
      this.$fab.off(NS);
      this.$wheel.off(NS);
      this.$el.empty().removeClass('rm-root rm-glass rm-neon rm-liquid rm-static is-open');
      this._applyColors({ sliceColor: null, hoverColor: null, fabColor: null });
    }
  };

  $.fn[PLUGIN] = function (optionsOrMethod) {
    var args = Array.prototype.slice.call(arguments, 1);

    if (typeof optionsOrMethod === 'string') {
      if (optionsOrMethod.charAt(0) === '_') throw new Error('[radialMenu] "' + optionsOrMethod + '" is private');
      var result;
      this.each(function () {
        var inst = $.data(this, PLUGIN);
        if (!inst) throw new Error('[radialMenu] call .radialMenu(options) before "' + optionsOrMethod + '"');
        if (typeof inst[optionsOrMethod] !== 'function') throw new Error('[radialMenu] unknown method "' + optionsOrMethod + '"');
        var r = inst[optionsOrMethod].apply(inst, args);
        if (result === undefined && r !== undefined) result = r;
      });
      return result !== undefined ? result : this;
    }

    return this.each(function () {
      var prev = $.data(this, PLUGIN);
      if (prev) prev.destroy();
      $.data(this, PLUGIN, new RadialMenu(this, optionsOrMethod));
    });
  };

  $.fn[PLUGIN].defaults = {
    sections: [],
    activeId: null,
    fabLabel: 'MENU',
    variant: 'glass',
    position: 'fixed',
    sliceColor: null,
    hoverColor: null,
    fabColor: null,
    onNavigate: null,
    onToggle: null
  };
  $.fn[PLUGIN].icons = ICONS;
  $.fn[PLUGIN].geometry = geometry;
  $.fn[PLUGIN].Constructor = RadialMenu;

  return $;
});
