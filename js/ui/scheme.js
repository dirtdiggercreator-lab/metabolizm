// scheme.js — рендер схемы организма на Canvas.
const Scheme = {
  canvas: null, ctx: null,
  logicalW: 400, logicalH: 700,
  scale: 1, offsetX: 0, offsetY: 0,
  state: null,
  selected: null,

  // прямоугольники органов в логических координатах
  shapes: [
    { id: 'brain',       x: 170, y: 55,  w: 60,  h: 45 },
    { id: 'thyroid',     x: 187, y: 145, w: 26,  h: 16 },
    { id: 'lungs',       x: 120, y: 195, w: 70,  h: 100 },
    { id: 'lungs',       x: 210, y: 195, w: 70,  h: 100 },
    { id: 'heart',       x: 175, y: 235, w: 50,  h: 55 },
    { id: 'liver',       x: 110, y: 310, w: 85,  h: 55 },
    { id: 'stomach',     x: 225, y: 320, w: 60,  h: 50 },
    { id: 'gallbladder', x: 105, y: 365, w: 25,  h: 20 },
    { id: 'pancreas',    x: 165, y: 385, w: 70,  h: 18 },
    { id: 'adrenals',    x: 118, y: 400, w: 25,  h: 12 },
    { id: 'adrenals',    x: 257, y: 400, w: 25,  h: 12 },
    { id: 'kidneys',     x: 115, y: 415, w: 40,  h: 50 },
    { id: 'kidneys',     x: 245, y: 415, w: 40,  h: 50 },
    { id: 'intestines',  x: 130, y: 470, w: 140, h: 110 }
  ],

  init(canvas, state) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = state;
    this.resize();
    window.addEventListener('resize', () => { this.resize(); this.draw(); });
    this.draw();
  },

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    this.scale = Math.min(w / this.logicalW, h / this.logicalH);
    this.offsetX = (w - this.logicalW * this.scale) / 2;
    this.offsetY = (h - this.logicalH * this.scale) / 2;
  },

  L(x, y) { return [this.offsetX + x * this.scale, this.offsetY + y * this.scale]; },
  S(v) { return v * this.scale; },

  healthColor(health) {
    if (health >= 70) return '#4caf7d';
    if (health >= 40) return '#d9a441';
    return '#c94848';
  },

  hitTest(lx, ly) {
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      const sh = this.shapes[i];
      if (lx >= sh.x && lx <= sh.x + sh.w && ly >= sh.y && ly <= sh.y + sh.h) return sh.id;
    }
    return null;
  },

  draw() {
    if (!this.ctx || !this.state) return;
    const ctx = this.ctx;
    const s = this.state;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawBody(ctx);
    this.drawFatOverlay(ctx, s.fatOverload || 0);

    for (const sh of this.shapes) {
      const st = s.organs[sh.id];
      if (!st) continue;
      this.drawOrgan(ctx, sh, st.health, this.selected === sh.id);
    }
  },

  drawBody(ctx) {
    const [hx, hy] = this.L(200, 80);
    ctx.beginPath();
    ctx.arc(hx, hy, this.S(55), 0, Math.PI * 2);
    ctx.fillStyle = '#2a2f3a'; ctx.fill();
    ctx.strokeStyle = '#3d4452'; ctx.lineWidth = this.S(2); ctx.stroke();

    const [tx, ty] = this.L(80, 150);
    ctx.beginPath();
    this.roundRect(ctx, tx, ty, this.S(240), this.S(520), this.S(40));
    ctx.fillStyle = '#2a2f3a'; ctx.fill();
    ctx.strokeStyle = '#3d4452'; ctx.stroke();
  },

  drawFatOverlay(ctx, overload) {
    if (overload <= 0) return;
    const alpha = Math.min(0.35, overload / 200);
    const [tx, ty] = this.L(70, 140);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    this.roundRect(ctx, tx, ty, this.S(260), this.S(540), this.S(50));
    ctx.fillStyle = '#e6c07a'; ctx.fill();
    ctx.restore();
  },

  drawOrgan(ctx, sh, health, selected) {
    const [px, py] = this.L(sh.x, sh.y);
    const sw = this.S(sh.w), shh = this.S(sh.h);

    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    this.roundRect(ctx, px, py, sw, shh, this.S(10));
    ctx.fillStyle = this.healthColor(health);
    ctx.fill();
    ctx.restore();

    // число здоровья, если орган достаточно большой
    if (sh.w >= 28 && sh.h >= 18) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `${this.S(13)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(health), px + sw / 2, py + shh / 2);
      ctx.restore();
    }

    // подсветка выбранного
    if (selected) {
      ctx.save();
      ctx.beginPath();
      this.roundRect(ctx, px - this.S(3), py - this.S(3), sw + this.S(6), shh + this.S(6), this.S(12));
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = this.S(3);
      ctx.stroke();
      ctx.restore();
    }
  },

  roundRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
};
