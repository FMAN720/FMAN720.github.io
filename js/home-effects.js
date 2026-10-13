/**
 * FMAN720 / ALGO LOG — home effects
 *
 * Shooting-star overlay for the home landing page. The layer is fixed,
 * accent-tinted and pointer-agnostic; it is only mounted while the log
 * masthead is on screen, so pjax navigation elsewhere removes it.
 *
 * Vanilla JS, pjax-aware: re-runs on `pjax:complete`, mounts are idempotent.
 * Disabled under prefers-reduced-motion.
 */

(function () {
  'use strict';

  var LAYER_ID = 'log-meteors';
  var STAR_COUNT = 12;

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function mount() {
    var layer = document.getElementById(LAYER_ID);
    var onHome = !!document.querySelector('.log-masthead');

    if (!onHome || reducedMotion()) {
      if (layer) layer.remove();
      return;
    }
    if (layer) return;

    layer = document.createElement('div');
    layer.id = LAYER_ID;
    layer.className = 'log-meteors';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < STAR_COUNT; i++) {
      var star = document.createElement('span');
      star.className = 'log-meteor';
      layer.appendChild(star);
    }
    document.body.appendChild(layer);
  }

  mount();
  document.addEventListener('pjax:complete', mount);
})();
