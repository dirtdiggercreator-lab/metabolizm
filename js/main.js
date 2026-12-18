// main.js — точка входа.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);
  Panels.init();
  Swipes.init(canvas, state);

  let n = 0;
  Loop.start(state, () => {
    n++;
    if (n % 3 === 0) Scheme.draw();
  });
});
