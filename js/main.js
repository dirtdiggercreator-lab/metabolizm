// main.js — точка входа.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);
  Panels.init();
  Swipes.init(canvas, state);
  Logger.init();

  const indEl = document.getElementById('indicators');
  const lifeEl = document.getElementById('life-info');
  const sigEl = document.getElementById('signals');

  function renderOverlay(s) {
    const ind = s.indicators;
    const stageLabel = (STAGES[s.stage] && STAGES[s.stage].label) || s.stage;
    lifeEl.innerHTML =
      `<div class="life-row">возраст: ${State.ageYears(s).toFixed(1)} г</div>` +
      `<div class="life-row">этап: ${stageLabel}</div>`;
    indEl.innerHTML =
      `<div class="ind-row"><span class="ind-label">пульс</span><span class="ind-value">${ind.pulse}</span></div>` +
      `<div class="ind-row"><span class="ind-label">АД</span><span class="ind-value">${ind.pressure}</span></div>` +
      `<div class="ind-row"><span class="ind-label">t</span><span class="ind-value">${Number(ind.temperature).toFixed(1)}°</span></div>` +
      `<div class="ind-row"><span class="ind-label">SpO₂</span><span class="ind-value">${ind.spo2}%</span></div>` +
      `<div class="ind-row"><span class="ind-label">дых.</span><span class="ind-value">${ind.respiration}</span></div>` +
      `<div class="ind-row"><span class="ind-label">износ</span><span class="ind-value">${(s.wearTotal || 0).toFixed(1)}%</span></div>`;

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
    Logger.checkEvents(s);
    if (n % 10 === 0) Logger.snapshot(s);
    if (n % 3 === 0) {
      Scheme.draw();
      renderOverlay(s);
    }
  });
});
