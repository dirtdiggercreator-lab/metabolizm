// main.js — точка входа.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);
  Panels.init();
  Swipes.init(canvas, state);

  const indEl = document.getElementById('indicators');
  const sigEl = document.getElementById('signals');

  function renderOverlay(s) {
    const ind = s.indicators;
    indEl.innerHTML =
      `<div class="ind-row">пульс ${ind.pulse}</div>` +
      `<div class="ind-row">АД ${ind.pressure}</div>` +
      `<div class="ind-row">t ${ind.temperature}°</div>` +
      `<div class="ind-row">SpO₂ ${ind.spo2}%</div>`;

    if (!s.signals.length) { sigEl.innerHTML = ''; return; }
    sigEl.innerHTML = s.signals.map(sig => {
      const sym = SYMPTOMS[sig.symptomId];
      const color = Signals.colorFor(sym, sig.severity);
      return `<span class="signal-badge" style="background:${color}">${sig.label}</span>`;
    }).join('');
  }

  let n = 0;
  Loop.start(state, (s) => {
    n++;
    Indicators.compute(s);
    Signals.evaluate(s);
    if (n % 3 === 0) {
      Scheme.draw();
      renderOverlay(s);
    }
  });
});
