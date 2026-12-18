// scheme.js — рендер схемы организма на Canvas.
const Scheme = {
  canvas: null, ctx: null,
  logicalW: 400, logicalH: 700,
  scale: 1, offsetX: 0, offsetY: 0,
  state: null,
  selected: null,

  // обновлённые размеры/позиции: мелкие органы шире, чтобы влезали цифры и удобно тапать
  shapes: [
    { id: 'brain',       x: 170, y: 55,  w: 60,  h: 45 },
    { id: 'thyroid',     x: 176, y: 128, w: 48,  h: 20 },
    { id: 'lungs',       x: 116, y: 195, w: 74,  h: 100 },
    { id: 'lungs',       x: 210, y: 195, w: 74,  h: 100 },
    { id: 'heart',       x: 172, y: 232, w: 56,  h: 60 },
    { id: 'liver',       x: 104, y: 306, w: 96,  h: 58 },
    { id: 'stomach',     x: 224, y: 314, w: 72,  h: 56 },
    { id: 'gallbladder', x: 96,  y: 366, w: 46,  h: 22 },
    { id: 'pancreas',    x: 158, y: 380, w: 78,  h: 22 },
    { id: 'adrenals',    x: 110, y: 404, w: 46,  h: 20 },
    { id: 'adrenals',    x: 244, y: 404, w: 46,  h: 20 },
    { id: 'kidneys',     x: 112, y: 428, w: 42,  h: 50 },
    { id: 'kidneys',     x: 246, y: 428, w: 42,  h: 50 },
    { id: 'intestines',  x: 120, y: 482, w: 160, h: 106 }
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

    const rightPanel = 125;
    const padX = 6;
    const availW = Math.max(80, w - rightPanel - padX * 2);
    const availH = Math.max(80, h - 20);

    this.scale = Math.min(availW / this.logicalW, availH / this.logicalH);
    this.offsetX = padX + (availW - this.logicalW * this.scale) / 2;
    this.offsetY = 10 + (availH - this.logicalH * this.scale) / 2;
  },

  L(x, y) { return [this.offsetX + x * this.scale, this.offsetY + y * this.scale]; },
  S(v) { return v * this.scale; },

  healthColor(health) {
    if (health >= 70) return '#4caf7d';
    if (health >= 40) return '#d9a441';
    return '#c94848';
  },

  hitTest(lx, ly) {
    // сначала точное попадание
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      const sh = this.shapes[i];
      if (lx >= sh.x && lx <= sh.x + sh.w && ly >= sh.y && ly <= sh.y + sh.h) return sh.id;
    }
    // затем с запасом — предпочитаем самый маленький орган (он самый «точный»)
    let best = null, bestArea = Infinity;
    const m = 8;
    for (const sh of this.shapes) {
      if (lx >= sh.x - m && lx <= sh.x + sh.w + m && ly >= sh.y - m && ly <= sh.y + sh.h + m) {
        const area = sh.w * sh.h;
        if (area < bestArea) { bestArea = area; best = sh.id; }
      }
    }
    return best;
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

  _poly(ctx, pts) {
    ctx.beginPath();
    const first = this.L(pts[0][0], pts[0][1]);
    ctx.moveTo(first[0], first[1]);
    for (let i = 1; i < pts.length; i++) {
      const p = this.L(pts[i][0], pts[i][1]);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath();
  },

  drawBody(ctx) {
    // приглушённый «кожаный» оттенок (тёмный, чтобы не рябило на тёмном фоне)
    const fill = '#423a34';
    const stroke = '#63564b';
    ctx.save();
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = this.S(2);

    const [hx, hy] = this.L(200, 78);
    ctx.beginPath(); ctx.arc(hx, hy, this.S(52), 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    this._poly(ctx, [[184,122],[216,122],[216,154],[184,154]]); ctx.fill(); ctx.stroke();
    this._poly(ctx, [[120,150],[280,150],[305,200],[310,600],[90,600],[95,200]]); ctx.fill(); ctx.stroke();
    this._poly(ctx, [[118,165],[70,195],[55,440],[85,445],[100,230]]); ctx.fill(); ctx.stroke();
    this._poly(ctx, [[282,165],[330,195],[345,440],[315,445],[300,230]]); ctx.fill(); ctx.stroke();
    this._poly(ctx, [[100,600],[100,690],[165,690],[185,600]]); ctx.fill(); ctx.stroke();
    this._poly(ctx, [[300,600],[300,690],[235,690],[215,600]]); ctx.fill(); ctx.stroke();

    ctx.restore();
  },

  drawFatOverlay(ctx, overload) {
    if (overload <= 0) return;
    const alpha = Math.min(0.3, overload / 200);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#e6c07a';
    ctx.translate(this.offsetX + this.S(200), this.offsetY + this.S(350));
    ctx.scale(1.04, 1.04);
    ctx.translate(-(this.offsetX + this.S(200)), -(this.offsetY + this.S(350)));

    const [hx, hy] = this.L(200, 78);
    ctx.beginPath(); ctx.arc(hx, hy, this.S(52), 0, Math.PI * 2); ctx.fill();
    this._poly(ctx, [[120,150],[280,150],[305,200],[310,600],[90,600],[95,200]]); ctx.fill();
    this._poly(ctx, [[118,165],[70,195],[55,440],[85,445],[100,230]]); ctx.fill();
    this._poly(ctx, [[282,165],[330,195],[345,440],[315,445],[300,230]]); ctx.fill();
    this._poly(ctx, [[100,600],[100,690],[165,690],[185,600]]); ctx.fill();
    this._poly(ctx, [[300,600],[300,690],[235,690],[215,600]]); ctx.fill();
    ctx.restore();
  },

  drawOrgan(ctx, sh, health, selected) {
    const [px, py] = this.L(sh.x, sh.y);
    const sw = this.S(sh.w), shh = this.S(sh.h);

    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    this.roundRect(ctx, px, py, sw, shh, this.S(8));
    ctx.fillStyle = this.healthColor(health);
    ctx.fill();
    ctx.restore();

    // цифра внутри: размер шрифта подстраивается под высоту органа
    if (sw >= 20 && shh >= 11) {
      const fs = Math.max(8, Math.min(12, shh * 0.78));
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `600 ${fs}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(health), px + sw / 2, py + shh / 2 + 0.5);
      ctx.restore();
    }

    if (selected) {
      ctx.save();
      ctx.beginPath();
      this.roundRect(ctx, px - this.S(3), py - this.S(3), sw + this.S(6), shh + this.S(6), this.S(10));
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
