// main.js — точка входа.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state; // для отладки

  let tickCount = 0;
  Loop.start(state, (s) => {
    tickCount++;
    if (tickCount % 10 === 0) {
      console.log(
        `t=${s.elapsedSeconds.toFixed(1)}s age=${State.ageYears(s).toFixed(1)}y`,
        `O2=${s.substances.oxygen.toFixed(1)}`,
        `CO2=${s.substances.co2.toFixed(1)}`,
        `Gluc=${s.substances.glucose.toFixed(1)}`
      );
    }
  });
});
