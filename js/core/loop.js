// loop.js — игровой цикл: тики с учётом паузы и скорости.
const Loop = {
  _timer: null,
  _last: 0,
  speed: 1,
  running: false,

  start(state, onTick) {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    const tickMs = 1000 / BALANCE.tickRate;

    this._timer = setInterval(() => {
      if (state.criticalPause) return;

      const now = performance.now();
      const realDt = (now - this._last) / 1000;
      this._last = now;

      // dt в "игровых" секундах = реальные секунды × speed
      const dt = realDt * this.speed;

      state.elapsedSeconds += dt;
      Engine.tick(state, dt);
      if (onTick) onTick(state);
    }, tickMs);
  },

  setSpeed(v) { this.speed = v; },
  stop() { clearInterval(this._timer); this.running = false; }
};
