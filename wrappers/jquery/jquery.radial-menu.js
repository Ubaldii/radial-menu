/*!
 * jQuery adapter for RadialMenu
 * Requires jQuery and src/radial-menu.js loaded before this file.
 *
 *   $('#menu').radialMenu({ sections: [...], variant: 'neon' });
 *   $('#menu').radialMenu('open' | 'close' | 'toggle' | 'destroy');
 *   $('#menu').radialMenu('setActive', 'profile');
 *   $('#menu').on('rm:navigate', (e, section, index) => { ... });
 */
(function ($, RadialMenu) {
  'use strict';
  if (!$ || !RadialMenu) throw new Error('[RadialMenu] jQuery and RadialMenu are required');

  var KEY = 'radialMenu';

  $.fn.radialMenu = function (optionsOrMethod) {
    var args = Array.prototype.slice.call(arguments, 1);

    if (typeof optionsOrMethod === 'string') {
      var result;
      this.each(function () {
        var inst = $.data(this, KEY);
        if (!inst || typeof inst[optionsOrMethod] !== 'function') return;
        result = inst[optionsOrMethod].apply(inst, args);
        if (optionsOrMethod === 'destroy') $.removeData(this, KEY);
      });
      return result !== undefined ? result : this;
    }

    return this.each(function () {
      var $el = $(this);
      var prev = $.data(this, KEY);
      if (prev) prev.destroy();
      var opts = $.extend({}, $.fn.radialMenu.defaults, optionsOrMethod);
      var userNavigate = opts.onNavigate;
      opts.onNavigate = function (section, index) {
        var evt = $.Event('rm:navigate');
        $el.trigger(evt, [section, index]);
        if (evt.isDefaultPrevented()) return;
        if (userNavigate) userNavigate(section, index);
        else if (section.url) window.location.href = section.url;
      };
      var userToggle = opts.onToggle;
      opts.onToggle = function (open) {
        $el.trigger(open ? 'rm:open' : 'rm:close');
        if (userToggle) userToggle(open);
      };
      $.data(this, KEY, RadialMenu.mount(this, opts));
    });
  };

  $.fn.radialMenu.defaults = { variant: 'glass', fabLabel: 'MENU' };
})(window.jQuery, window.RadialMenu);
