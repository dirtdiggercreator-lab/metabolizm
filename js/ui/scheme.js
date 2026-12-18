// scheme.js — рендер схемы организма на Canvas.
const Scheme = {
  canvas: null, ctx: null,
  logicalW: 400, logicalH: 700,
  scale: 1, offsetX: 0, offsetY: 0,
  state: null,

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

  draw() {
    if (!this.ctx || !this.state) return;
    const ctx = this.ctx;
    const s = this.state;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawBody(ctx);

    // контур жира (растёт при fatOverload)
    this.drawFatOverlay(ctx, s.fatOverload || 0);

    // органы (x, y, w, h в логических координатах)
    this.drawOrgan(ctx, 170, 55, 60, 45, s.organs.brain.health, '#e8a3c9');       // мозг
    this.drawOrgan(ctx, 187, 145, 26, 16, s.organs.thyroid.health, '#f0b6a0');     // щитовидка
    this.drawOrgan(ctx, 120, 195, 70, 100, s.organs.lungs.health, '#8fb6d9');      // лёгкое левое (экран)
    this.drawOrgan(ctx, 210, 195, 70, 100, s.organs.lungs.health, '#8fb6d9');      // лёгкое правое
    this.drawOrgan(ctx, 175, 235, 50, 55, s.organs.heart.health, '#d96a6a');       // сердце
    this.drawOrgan(ctx, 110, 310, 85, 55, s.organs.liver.health, '#b06a4c');       // печень
    this.drawOrgan(ctx, 225, 320, 60, 50, s.organs.stomach.health, '#d9a47a');     // желудок
    this.drawOrgan(ctx, 105, 365, 25, 20, s.organs.gallbladder.health, '#9bc46a'); // желчный
    this.drawOrgan(ctx, 165, 385, 70, 18, s.organs.pancreas.health, '#e0c070');    // поджелудочная
    this.drawOrgan(ctx, 115, 415, 40, 50, s.organs.kidneys.health, '#a67a6a');     // почка левая
    this.drawOrgan(ctx, 245, 415, 40, 50, s.organs.kidneys.health, '#a67a6a');     // почка правая
    this.drawOrgan(ctx, 118, 400, 25, 12, s.organs.adrenals.health, '#e0b070');    // надпочечник
    this.drawOrgan(ctx, 257, 400, 25, 12, s.organs.adrenals.health, '#e0b070');    // надпочечник
    this.drawOrgan(ctx, 130, 470, 140, 110, s.organs.intestines.health, '#d9a070'); // кишечник
  },

  drawBody(ctx) {
    // голова
    const [hx, hy] = this.L(200, 80);
    const r = this.S(55);
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#2a2f3a';
    ctx.fill();
    ctx.strokeStyle = '#3d4452';
    ctx.lineWidth = this.S(2);
    ctx.stroke();

    // туловище
    const [tx, ty] = this.L(80, 150);
    const tw = this.S(240), th = this.S(520);
    ctx.beginPath();
    this.roundRect(ctx, tx, ty, tw, th, this.S(40));
    ctx.fillStyle = '#2a2f3a';
    ctx.fill();
    ctx.strokeStyle = '#3d4452';
    ctx.stroke();
  },

  drawFatOverlay(ctx, overload) {
    // при избытке жира контур «распухает» — обводка снаружи
    if (overload <= 0) return;
    const alpha = Math.min(0.35, overload / 200);
    const [tx, ty] = this.L(70, 140);
    const tw = this.S(260), th = this.S(540);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    this.roundRect(ctx, tx, ty, tw, th, this.S(50));
    ctx.fillStyle = '#e6c07a';
    ctx.fill();
    ctx.restore();
  },

  drawOrgan(ctx, x, y, w, h, health, baseColor) {
    const [px, py] = this.L(x, y);
    const sw = this.S(w), sh = this.S(h);
    const color = this.healthColor(health);

    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    this.roundRect(ctx, px, py, sw, sh, this.S(10));
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = this.S(2);
    ctx.stroke();
    ctx.restore();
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
