// main.js — точка входа (отладочный HUD на экране).
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const hud = document.createElement('pre');
  hud.id = 'debug-hud';
  hud.style.cssText = 'position:absolute;top:8px;left:8px;right:8px;margin:0;padding:8px;font-size:13px;line-height:1.35;color:#cfd8e3;background:rgba(0,0,0,0.35);border-radius:8px;white-space:pre-wrap;pointer-events:none;';
  document.getElementById('scheme-container').appendChild(hud);

  let n = 0;
  Loop.start(state, (s) => {
    n++;
    if (n % 3 !== 0) return;
    hud.textContent =
      `время: ${s.elapsedSeconds.toFixed(1)} с | возраст: ${State.ageYears(s).toFixed(1)} г\n` +
      `O2: ${s.substances.oxygen.toFixed(1)} | CO2: ${s.substances.co2.toFixed(1)}\n` +
      `глюкоза: ${s.substances.glucose.toFixed(1)} | вода: ${s.substances.water.toFixed(1)}\n` +
      `отходы: ${s.substances.waste.toFixed(1)} | инсулин: ${s.substances.insulin.toFixed(1)}`;
  });
});
