// loop.js — игровой цикл: тики с учётом паузы и скорости.
const Loop = {
  _timer: null,
  _last: 0,
  speed: 1,
  paused: false,
  running: false,

  start(state, onTick) {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    const tickMs = 1000 / BALANCE.tickRate;

    this._timer = setInterval(() => {
      if (this.paused || state.criticalPause) { this._last = performance.now(); return; }

      const now = performance.now();
      const realDt = (now - this._last) / 1000;
      this._last = now;

      const dt = realDt * this.speed;
      state.elapsedSeconds += dt;
      Engine.tick(state, dt);
      if (onTick) onTick(state);
    }, tickMs);
  },

  setSpeed(v) { this.speed = v; this._last = performance.now(); },
  setPaused(p) { this.paused = !!p; },
  togglePause() { this.paused = !this.paused; return this.paused; },
  stop() { clearInterval(this._timer); this.running = false; }
};
