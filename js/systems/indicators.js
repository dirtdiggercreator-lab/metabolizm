// indicators.js — формулы индикаторов.
// Температура и SpO2 — каждый тик; пульс и давление — с прореживанием.
const Indicators = {
  _tick: 0,

  compute(state) {
    this._tick++;
    const s = state.substances;

    // SpO2: зависит от кислорода (60..100%)
    const spo2 = this._clamp(60 + s.oxygen * 0.45, 60, 100);

    // Температура: база 36.6 + сдвиги от состояний
    let temp = 36.6;
    if (s.oxygen < 40) temp -= 0.4;
    if (s.glucose < 40) temp -= 0.3;
    if (s.waste > 60) temp += 0.8;
    if (s.hormones > 85) temp += 0.5;

    state.indicators.spo2 = Math.round(spo2);
    state.indicators.temperature = Math.round(temp * 10) / 10;
    const respiration = Math.round(12 + (100 - s.oxygen) * 0.15 + (s.co2 - 40) * 0.2);
    state.indicators.respiration = Math.max(8, respiration);

    // Пульс и давление — прореживание по скорости игры
    const speed = Loop.speed || 1;
    const throttle = BALANCE.indicatorThrottle[speed] || 1;
    if (this._tick % throttle === 0) {
      let pulse = 70;
      if (s.oxygen < 60) pulse += (60 - s.oxygen) * 0.8;
      if (s.glucose < 50) pulse += (50 - s.glucose) * 0.4;
      if (temp > 37) pulse += (temp - 37) * 15;

      const pressure = 110 + (s.sodium - 55) * 0.8 + (s.water - 65) * 0.3 - (s.potassium - 60) * 0.3;

      state.indicators.pulse = Math.round(pulse);
      state.indicators.pressure = Math.round(pressure);
    }
  },

  _clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
};
