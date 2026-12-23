// scheme.js — рендер схемы организма: анатомичный силуэт, сосуды, рёбра, объёмные органы.
const Scheme = {
  canvas: null, ctx: null,
  staticCanvas: null,
  logicalW: 400, logicalH: 700,
  scale: 1, offsetX: 0, offsetY: 0,
  cssW: 0, cssH: 0, dpr: 1,
  state: null,
  selected: null,
  images: {},
  imagesLoaded: 0,

  shapes: [
    { id: 'brain',       x: 166.5, y: 52.5,  w: 67,  h: 50 },
    { id: 'thyroid',     x: 173,   y: 127,   w: 54,  h: 22 },
    { id: 'lungs',       x: 114.5, y: 189,   w: 83,  h: 112 },
    { id: 'lungs',       x: 202.5, y: 189,   w: 83,  h: 112 },
    { id: 'heart',       x: 168.5, y: 228.5, w: 63,  h: 67 },
    { id: 'liver',       x: 98.5,  y: 302.5, w: 107, h: 65 },
    { id: 'stomach',     x: 219.5, y: 310.5, w: 81,  h: 63 },
    { id: 'gallbladder', x: 93,    y: 364.5, w: 52,  h: 25 },
    { id: 'pancreas',    x: 153.5, y: 378.5, w: 87,  h: 25 },
    { id: 'adrenals',    x: 107,   y: 403,   w: 52,  h: 22 },
    { id: 'adrenals',    x: 241,   y: 403,   w: 52,  h: 22 },
    { id: 'kidneys',     x: 109.5, y: 425,   w: 47,  h: 56 },
    { id: 'kidneys',     x: 243.5, y: 425,   w: 47,  h: 56 },
    { id: 'intestines',  x: 110.5, y: 475.5, w: 179, h: 119 }
  ],

  bodyPts: [
    [188,116],
    [186,152],[150,153],[120,164],[100,186],[84,206],
    [72,250],[64,320],[58,395],[54,450],[60,498],
    [82,502],[87,455],[94,395],[100,330],[106,270],
    [117,238],
    [108,300],[98,380],[91,470],[88,555],
    [90,625],[103,686],[156,686],[166,655],[178,615],[195,598],
    [205,598],[222,615],[234,655],[244,686],[297,686],
    [310,625],[312,555],[309,470],[302,380],[292,300],[283,238],
    [294,270],[300,330],[306,395],[313,455],[318,502],
    [340,498],[346,450],[342,395],[336,320],[328,250],
    [316,206],[300,186],[280,164],[250,153],[214,152],
    [212,116]
  ],

  arteryPaths: [
    [[200,246],[198,196],[196,150],[190,120],[184,102]],
    [[200,246],[202,196],[204,150],[210,120],[216,102]],
    [[196,240],[160,222],[122,228],[94,262],[74,332],[62,432]],
    [[74,332],[66,384]],
    [[196,240],[150,214],[110,220],[80,260],[62,330]],
    [[80,260],[64,300]],
    [[110,220],[90,240]],
    [[204,240],[240,222],[278,228],[306,262],[326,332],[338,432]],
    [[326,332],[334,384]],
    [[204,240],[250,214],[290,220],[320,260],[338,330]],
    [[290,220],[310,240]],
    [[200,268],[198,340],[196,420],[196,500],[196,558]],
    [[196,430],[162,442],[140,456]],
    [[196,430],[234,442],[262,456]],
    [[196,500],[172,520]],
    [[196,500],[222,520]],
    [[196,558],[178,608],[152,668]],
    [[196,558],[218,608],[246,668]],
    [[196,300],[150,310]],
    [[204,300],[250,310]],
    [[196,360],[140,370]],
    [[204,360],[260,370]]
  ],

  veinPaths: [
    [[206,248],[205,196],[206,150],[212,122],[218,106]],
    [[206,248],[210,196],[214,150],[220,122],[224,106]],
    [[204,246],[168,236],[130,244],[102,278],[82,344],[72,438]],
    [[204,246],[176,224],[146,228],[116,260],[98,330],[86,430]],
    [[196,244],[232,236],[268,244],[296,278],[318,344],[330,438]],
    [[196,244],[224,224],[254,228],[284,260],[302,330],[314,430]],
    [[204,272],[203,340],[203,420],[203,500],[203,556]],
    [[203,436],[168,448],[148,460]],
    [[203,436],[238,448],[258,460]],
    [[203,556],[184,604],[160,662]],
    [[203,556],[222,604],[244,662]],
    [[203,300],[252,310]],
    [[203,360],[258,370]]
  ],

  init(canvas, state) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = state;
    this.preloadImages();
    this.resize();
    window.addEventListener('resize', () => { this.resize(); this.draw(); });
    this.draw();
  },

  preloadImages() {
    const ids = ['brain','heart','lungs','liver','stomach','intestines','kidneys','gallbladder','pancreas','adrenals','thyroid'];
    for (const id of ids) {
      const img = new Image();
      img.onload = () => { this.imagesLoaded++; this.draw(); };
      img.src = 'img/organs/' + id + '.png';
      this.images[id] = img;
    }
    const body = new Image();
    body.onload = () => { this.imagesLoaded++; this.buildStatic(); this.draw(); };
    body.src = 'img/body.png';
    this.images.body = body;
  },

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = dpr;
    this.cssW = rect.width;
    this.cssH = rect.height;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width, h = rect.height;
    const rightPanel = 20;
    const padX = 4;
    const availW = Math.max(80, w - rightPanel - padX);
    const availH = Math.max(80, h - 8);

    this.scale = Math.min(availW / this.logicalW, availH / this.logicalH);
    const extraW = availW - this.logicalW * this.scale;
    this.offsetX = padX + extraW * 0.45;
    this.offsetY = 4 + (availH - this.logicalH * this.scale) / 2;

    this.buildStatic();
  },

  L(x, y) { return [this.offsetX + x * this.scale, this.offsetY + y * this.scale]; },
  S(v) { return v * this.scale; },

  healthColor(health) {
    if (health >= 70) return '#4fd1c5';
    if (health >= 40) return '#ffd166';
    return '#ff6b6b';
  },

  hitTest(lx, ly) {
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      const sh = this.shapes[i];
      if (lx >= sh.x && lx <= sh.x + sh.w && ly >= sh.y && ly <= sh.y + sh.h) return sh.id;
    }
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

  bodyPath(ctx) {
    const P = this.bodyPts.map(p => this.L(p[0], p[1]));
    const n = P.length;
    ctx.beginPath();
    const m0 = [(P[0][0] + P[n - 1][0]) / 2, (P[0][1] + P[n - 1][1]) / 2];
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) {
      const cur = P[i], next = P[(i + 1) % n];
      const mid = [(cur[0] + next[0]) / 2, (cur[1] + next[1]) / 2];
      ctx.quadraticCurveTo(cur[0], cur[1], mid[0], mid[1]);
    }
    ctx.closePath();
  },

  smoothOpen(ctx, pts) {
    const P = pts.map(p => this.L(p[0], p[1]));
    ctx.beginPath();
    ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length - 1; i++) {
      const cur = P[i], next = P[i + 1];
      const mid = [(cur[0] + next[0]) / 2, (cur[1] + next[1]) / 2];
      ctx.quadraticCurveTo(cur[0], cur[1], mid[0], mid[1]);
    }
    const last = P[P.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  },

  buildStatic() {
    const sc = document.createElement('canvas');
    sc.width = this.canvas.width;
    sc.height = this.canvas.height;
    const c = sc.getContext('2d');
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // тело из рисунка (если загружен), иначе — процедурный силуэт
    const bodyImg = this.images && this.images.body;
    if (bodyImg && bodyImg.complete && bodyImg.naturalWidth > 0) {
      const p0 = this.L(0, 0);
      const w = this.S(this.logicalW);
      const h = this.S(this.logicalH);
      const ratio = bodyImg.naturalWidth / bodyImg.naturalHeight;
      let dw = w, dh = w / ratio;
      if (dh > h) { dh = h; dw = h * ratio; }
      const dx = p0[0] + (w - dw) / 2;
      const dy = p0[1] + (h - dh) / 2;
      c.save();
      c.globalAlpha = 0.72;
      c.shadowColor = '#2fb5ff';
      c.shadowBlur = this.S(10);
      c.drawImage(bodyImg, dx, dy, dw, dh);
      c.restore();
    } else {
      c.save();
      this.bodyPath(c);
      const top = this.L(200, 40), bot = this.L(200, 700);
      const g2 = c.createLinearGradient(top[0], top[1], bot[0], bot[1]);
      g2.addColorStop(0, 'rgba(56,130,190,0.40)');
      g2.addColorStop(0.5, 'rgba(22,66,108,0.40)');
      g2.addColorStop(1, 'rgba(8,26,44,0.48)');
      c.fillStyle = g2;
      c.fill();
      c.shadowColor = '#2fb5ff';
      c.shadowBlur = this.S(16);
      c.strokeStyle = 'rgba(120,220,255,0.88)';
      c.lineWidth = this.S(1.8);
      c.stroke();
      c.restore();

      c.save();
      const [hx, hy] = this.L(200, 78);
      c.beginPath();
      c.arc(hx, hy, this.S(50), 0, Math.PI * 2);
      const gh = c.createRadialGradient(hx - this.S(14), hy - this.S(16), this.S(4), hx, hy, this.S(52));
      gh.addColorStop(0, 'rgba(90,170,230,0.55)');
      gh.addColorStop(1, 'rgba(14,44,74,0.45)');
      c.fillStyle = gh;
      c.fill();
      c.shadowColor = '#2fb5ff';
      c.shadowBlur = this.S(14);
      c.strokeStyle = 'rgba(120,220,255,0.88)';
      c.lineWidth = this.S(1.8);
      c.stroke();
      c.restore();
    }

    // рёбра и позвоночник (бледный слой)
    c.save();
    c.strokeStyle = 'rgba(150,220,255,0.12)';
    c.lineWidth = this.S(1.2);
    c.beginPath();
    c.moveTo(...this.L(200,160));
    c.lineTo(...this.L(200,560));
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const y = 180 + i * 45;
      c.beginPath();
      c.moveTo(...this.L(200, y));
      c.quadraticCurveTo(...this.L(150, y - 12), ...this.L(120, y + 18));
      c.stroke();
      c.beginPath();
      c.moveTo(...this.L(200, y));
      c.quadraticCurveTo(...this.L(250, y - 12), ...this.L(280, y + 18));
      c.stroke();
    }
    c.restore();

    // сосуды
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(70,150,255,0.55)';
    c.shadowColor = 'rgba(40,130,255,0.9)';
    c.shadowBlur = this.S(8);
    c.lineWidth = this.S(1.6);
    for (const p of this.veinPaths) this.smoothOpen(c, p);
    c.strokeStyle = 'rgba(255,175,70,0.88)';
    c.shadowColor = 'rgba(255,150,40,0.95)';
    c.lineWidth = this.S(1.9);
    for (const p of this.arteryPaths) this.smoothOpen(c, p);
    c.restore();

    this.staticCanvas = sc;
  },

  drawBackground(ctx, state) {
    const w = this.cssW, h = this.cssH;
    if (!w || !h) return;

    let sum = 0, cnt = 0, critical = 0;
    for (const id in state.organs) {
      if (id === 'blood') continue;
      const st = state.organs[id];
      if (!st) continue;
      sum += st.health; cnt++;
      if (st.health < 40) critical++;
    }
    const avg = cnt ? sum / cnt : 100;
    let t = Math.pow(1 - Math.max(0, Math.min(100, avg)) / 100, 1.4);
    t = Math.min(1, t + Math.min(0.25, critical * 0.08));

    const lerp = (a, b) => Math.round(a + (b - a) * t);
    const cCenter = `rgb(${lerp(14, 70)}, ${lerp(38, 14)}, ${lerp(68, 18)})`;
    const cMid    = `rgb(${lerp(8, 40)}, ${lerp(22, 8)}, ${lerp(40, 10)})`;
    const cEdge   = `rgb(${lerp(2, 8)}, ${lerp(6, 2)}, ${lerp(12, 4)})`;

    const pulse = 1 + 0.03 * Math.sin(performance.now() / 700);
    const g = ctx.createRadialGradient(w * 0.42, h * 0.4, 8, w * 0.5, h * 0.55, Math.max(w, h) * 0.85 * pulse);
    g.addColorStop(0, cCenter);
    g.addColorStop(0.55, cMid);
    g.addColorStop(1, cEdge);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const cells = [
      { x: 36,  y: 604, r: 74, a: 0.10, ph: 0.0, sp: 0.7 },
      { x: 354, y: 512, r: 82, a: 0.10, ph: 1.7, sp: 0.55 },
      { x: 66,  y: 218, r: 46, a: 0.08, ph: 3.1, sp: 0.8 },
      { x: 334, y: 172, r: 52, a: 0.08, ph: 4.4, sp: 0.6 },
      { x: 200, y: 664, r: 64, a: 0.07, ph: 2.2, sp: 0.65 },
      { x: 380, y: 648, r: 54, a: 0.09, ph: 5.0, sp: 0.75 },
      { x: 20,  y: 420, r: 42, a: 0.07, ph: 1.1, sp: 0.5 },
      { x: 336, y: 400, r: 38, a: 0.07, ph: 3.6, sp: 0.85 }
    ];
    const now = performance.now() / 1000;
    for (const cl of cells) {
      const [px, py] = this.L(cl.x, cl.y);
      const rr = this.S(cl.r) * (1 + 0.06 * Math.sin(now * cl.sp + cl.ph));
      const alpha = cl.a * (1 - t * 0.35);
      const rg = ctx.createRadialGradient(px, py, rr * 0.1, px, py, rr);
      rg.addColorStop(0, `rgba(200,40,50,${alpha * 1.7})`);
      rg.addColorStop(0.55, `rgba(150,22,30,${alpha})`);
      rg.addColorStop(1, 'rgba(120,10,20,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(px, py, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  draw() {
    if (!this.ctx || !this.state) return;
    const ctx = this.ctx;
    const s = this.state;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);

    this.drawBackground(ctx, s);
    if (this.staticCanvas) ctx.drawImage(this.staticCanvas, 0, 0, this.cssW, this.cssH);

    this.drawConnections(ctx, s);
    this.drawFatOverlay(ctx, s.fatOverload || 0);

    // пульсирующее свечение сердца
    const [hx, hy] = this.L(200, 262);
    const t = performance.now() / 600;
    const pr = this.S(36 + 4 * Math.sin(t));
    const pg = ctx.createRadialGradient(hx, hy, this.S(4), hx, hy, pr);
    pg.addColorStop(0, 'rgba(255,90,90,0.22)');
    pg.addColorStop(1, 'rgba(255,60,60,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(hx, hy, pr, 0, Math.PI * 2); ctx.fill();

    for (const sh of this.shapes) {
      const st = s.organs[sh.id];
      if (!st) continue;
      this.drawOrgan(ctx, sh, st.health, this.selected === sh.id);
    }
  },

  drawConnections(ctx, state) {
    const [bx, by] = this.L(200, 78);
    const off = this.S(16);
    for (const sh of this.shapes) {
      if (sh.id === 'brain') continue;
      const [ox, oy] = this.L(sh.x + sh.w / 2, sh.y + sh.h / 2);
      const dx = ox - bx, dy = oy - by;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const active = this.selected === sh.id;
      const alpha = active ? 0.5 : 0.08;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = this.S(active ? 1.5 : 0.7);

      ctx.strokeStyle = '#4fd1c5';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + ox) / 2 + nx * off, (by + oy) / 2 + ny * off, ox, oy);
      ctx.stroke();

      ctx.strokeStyle = '#e879b9';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + ox) / 2 - nx * off, (by + oy) / 2 - ny * off, ox, oy);
      ctx.stroke();
      ctx.restore();
    }
  },

  drawFatOverlay(ctx, overload) {
    if (overload <= 0) return;
    const alpha = Math.min(0.25, overload / 240);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffcf6a';
    ctx.translate(this.offsetX + this.S(200), this.offsetY + this.S(350));
    ctx.scale(1.045, 1.04);
    ctx.translate(-(this.offsetX + this.S(200)), -(this.offsetY + this.S(350)));
    this.bodyPath(ctx);
    ctx.fill();
    const [hx, hy] = this.L(200, 78);
    ctx.beginPath(); ctx.arc(hx, hy, this.S(50), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  drawOrganShape(ctx, id, x, y, w, h) {
    const W = w, H = h;
    const P = (ax, ay) => [x + W * ax, y + H * ay];

    switch (id) {
      case 'brain': {
        ctx.moveTo(...P(0.12, 0.44));
        ctx.bezierCurveTo(...P(0.05, 0.20), ...P(0.28, 0.02), ...P(0.46, 0.10));
        ctx.bezierCurveTo(...P(0.62, 0.00), ...P(0.90, 0.08), ...P(0.94, 0.34));
        ctx.bezierCurveTo(...P(1.00, 0.58), ...P(0.84, 0.80), ...P(0.64, 0.82));
        ctx.bezierCurveTo(...P(0.56, 0.95), ...P(0.42, 0.98), ...P(0.37, 0.84));
        ctx.bezierCurveTo(...P(0.16, 0.88), ...P(0.02, 0.66), ...P(0.12, 0.44));
        ctx.closePath();
        break;
      }
      case 'lungs': {
        ctx.moveTo(...P(0.55, 0.04));
        ctx.bezierCurveTo(...P(0.86, 0.08), ...P(0.96, 0.34), ...P(0.90, 0.62));
        ctx.bezierCurveTo(...P(0.86, 0.86), ...P(0.72, 0.98), ...P(0.58, 0.92));
        ctx.quadraticCurveTo(...P(0.50, 0.80), ...P(0.40, 0.94));
        ctx.bezierCurveTo(...P(0.18, 0.98), ...P(0.08, 0.80), ...P(0.12, 0.52));
        ctx.bezierCurveTo(...P(0.16, 0.20), ...P(0.32, 0.02), ...P(0.55, 0.04));
        ctx.closePath();
        break;
      }
      case 'heart': {
        ctx.moveTo(...P(0.52, 0.16));
        ctx.bezierCurveTo(...P(0.80, 0.06), ...P(0.98, 0.30), ...P(0.88, 0.54));
        ctx.bezierCurveTo(...P(0.80, 0.76), ...P(0.58, 0.98), ...P(0.38, 0.86));
        ctx.bezierCurveTo(...P(0.12, 0.72), ...P(0.04, 0.38), ...P(0.24, 0.22));
        ctx.bezierCurveTo(...P(0.34, 0.12), ...P(0.42, 0.12), ...P(0.52, 0.16));
        ctx.closePath();
        break;
      }
      case 'liver': {
        // двудольчатая: левая доля (крупнее) + правая доля + перемычка
        // левая доля
        ctx.moveTo(...P(0.06, 0.34));
        ctx.bezierCurveTo(...P(0.22, 0.08), ...P(0.46, 0.06), ...P(0.58, 0.22));
        ctx.bezierCurveTo(...P(0.66, 0.36), ...P(0.64, 0.62), ...P(0.52, 0.82));
        ctx.bezierCurveTo(...P(0.38, 0.96), ...P(0.14, 0.88), ...P(0.08, 0.62));
        ctx.bezierCurveTo(...P(0.04, 0.50), ...P(0.03, 0.40), ...P(0.06, 0.34));
        ctx.closePath();
        // правая доля
        ctx.moveTo(...P(0.66, 0.28));
        ctx.bezierCurveTo(...P(0.78, 0.12), ...P(0.94, 0.18), ...P(0.96, 0.38));
        ctx.bezierCurveTo(...P(0.98, 0.58), ...P(0.90, 0.78), ...P(0.76, 0.84));
        ctx.bezierCurveTo(...P(0.68, 0.86), ...P(0.62, 0.76), ...P(0.62, 0.62));
        ctx.bezierCurveTo(...P(0.62, 0.48), ...P(0.64, 0.36), ...P(0.66, 0.28));
        ctx.closePath();
        break;
      }
      case 'stomach': {
        // C-образный желудок
        ctx.moveTo(...P(0.34, 0.10));
        ctx.bezierCurveTo(...P(0.62, 0.00), ...P(0.92, 0.14), ...P(0.94, 0.42));
        ctx.bezierCurveTo(...P(0.96, 0.68), ...P(0.74, 0.90), ...P(0.48, 0.96));
        ctx.bezierCurveTo(...P(0.34, 0.98), ...P(0.24, 0.86), ...P(0.24, 0.70));
        ctx.bezierCurveTo(...P(0.24, 0.56), ...P(0.32, 0.48), ...P(0.44, 0.52));
        ctx.bezierCurveTo(...P(0.56, 0.56), ...P(0.64, 0.44), ...P(0.62, 0.32));
        ctx.bezierCurveTo(...P(0.60, 0.20), ...P(0.48, 0.14), ...P(0.34, 0.10));
        ctx.closePath();
        break;
      }
      case 'gallbladder': {
        ctx.moveTo(...P(0.12, 0.35));
        ctx.bezierCurveTo(...P(0.25, 0.05), ...P(0.55, 0.00), ...P(0.72, 0.18));
        ctx.bezierCurveTo(...P(0.96, 0.38), ...P(0.94, 0.72), ...P(0.70, 0.86));
        ctx.bezierCurveTo(...P(0.45, 1.00), ...P(0.14, 0.82), ...P(0.10, 0.56));
        ctx.bezierCurveTo(...P(0.06, 0.44), ...P(0.08, 0.38), ...P(0.12, 0.35));
        ctx.closePath();
        break;
      }
      case 'pancreas': {
        ctx.moveTo(...P(0.06, 0.45));
        ctx.bezierCurveTo(...P(0.20, 0.10), ...P(0.48, 0.08), ...P(0.66, 0.22));
        ctx.bezierCurveTo(...P(0.86, 0.34), ...P(0.98, 0.38), ...P(0.96, 0.58));
        ctx.bezierCurveTo(...P(0.92, 0.80), ...P(0.64, 0.86), ...P(0.46, 0.70));
        ctx.bezierCurveTo(...P(0.28, 0.58), ...P(0.14, 0.78), ...P(0.08, 0.64));
        ctx.bezierCurveTo(...P(0.04, 0.56), ...P(0.04, 0.50), ...P(0.06, 0.45));
        ctx.closePath();
        break;
      }
      case 'adrenals': {
        // капля
        ctx.moveTo(...P(0.50, 0.00));
        ctx.bezierCurveTo(...P(0.78, 0.28), ...P(0.94, 0.58), ...P(0.86, 0.82));
        ctx.bezierCurveTo(...P(0.78, 1.02), ...P(0.22, 1.02), ...P(0.14, 0.82));
        ctx.bezierCurveTo(...P(0.06, 0.58), ...P(0.22, 0.28), ...P(0.50, 0.00));
        ctx.closePath();
        break;
      }
      case 'kidneys': {
        // боб (ворота слева/справа)
        ctx.moveTo(...P(0.56, 0.04));
        ctx.bezierCurveTo(...P(0.90, 0.08), ...P(1.00, 0.34), ...P(0.90, 0.56));
        ctx.bezierCurveTo(...P(0.82, 0.72), ...P(0.62, 0.98), ...P(0.42, 0.94));
        ctx.bezierCurveTo(...P(0.14, 0.90), ...P(0.04, 0.64), ...P(0.12, 0.40));
        ctx.bezierCurveTo(...P(0.20, 0.16), ...P(0.36, 0.02), ...P(0.56, 0.04));
        ctx.closePath();
        break;
      }
      case 'thyroid': {
        // бабочка: две доли + перемычка
        ctx.moveTo(...P(0.44, 0.46));
        ctx.bezierCurveTo(...P(0.36, 0.12), ...P(0.04, 0.10), ...P(0.08, 0.42));
        ctx.bezierCurveTo(...P(0.10, 0.70), ...P(0.32, 0.92), ...P(0.46, 0.64));
        ctx.closePath();
        ctx.moveTo(...P(0.56, 0.46));
        ctx.bezierCurveTo(...P(0.64, 0.12), ...P(0.96, 0.10), ...P(0.92, 0.42));
        ctx.bezierCurveTo(...P(0.90, 0.70), ...P(0.68, 0.92), ...P(0.54, 0.64));
        ctx.closePath();
        ctx.moveTo(...P(0.44, 0.45));
        ctx.bezierCurveTo(...P(0.48, 0.36), ...P(0.52, 0.36), ...P(0.56, 0.45));
        ctx.bezierCurveTo(...P(0.54, 0.62), ...P(0.46, 0.62), ...P(0.44, 0.45));
        ctx.closePath();
        break;
      }
      case 'intestines': {
        // клубок: скруглённый контур (петли внутри)
        ctx.moveTo(...P(0.18, 0.08));
        ctx.bezierCurveTo(...P(0.48, 0.00), ...P(0.82, 0.04), ...P(0.90, 0.26));
        ctx.bezierCurveTo(...P(0.98, 0.48), ...P(0.96, 0.78), ...P(0.78, 0.92));
        ctx.bezierCurveTo(...P(0.60, 1.02), ...P(0.40, 0.98), ...P(0.28, 0.90));
        ctx.bezierCurveTo(...P(0.08, 0.80), ...P(0.02, 0.48), ...P(0.10, 0.26));
        ctx.bezierCurveTo(...P(0.12, 0.14), ...P(0.14, 0.10), ...P(0.18, 0.08));
        ctx.closePath();
        break;
      }
      default: {
        ctx.moveTo(...P(0.15, 0.30));
        ctx.bezierCurveTo(...P(0.30, 0.05), ...P(0.70, 0.05), ...P(0.85, 0.30));
        ctx.bezierCurveTo(...P(0.95, 0.55), ...P(0.75, 0.95), ...P(0.50, 0.95));
        ctx.bezierCurveTo(...P(0.25, 0.95), ...P(0.05, 0.55), ...P(0.15, 0.30));
        ctx.closePath();
      }
    }
  },

  drawOrganExternal(ctx, id, x, y, w, h, color) {
    // Внешние детали, не обрезанные clip: сосуды сердца, трахея лёгких, мочеточники почек.
    const W = w, H = h;
    const P = (ax, ay) => [x + W * ax, y + H * ay];
    ctx.save();
    ctx.strokeStyle = this.hexToRgba(color, 0.85);
    ctx.lineWidth = this.S(2.2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (id === 'heart') {
      // аорта / лёгочные сосуды сверху
      ctx.beginPath();
      ctx.moveTo(...P(0.40, 0.16));
      ctx.bezierCurveTo(...P(0.36, 0.02), ...P(0.30, 0.02), ...P(0.26, 0.10));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...P(0.54, 0.14));
      ctx.bezierCurveTo(...P(0.60, 0.00), ...P(0.68, 0.02), ...P(0.72, 0.12));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...P(0.46, 0.18));
      ctx.bezierCurveTo(...P(0.48, 0.04), ...P(0.52, 0.04), ...P(0.54, 0.14));
      ctx.stroke();
    } else if (id === 'lungs') {
      // трахея сверху
      ctx.beginPath();
      ctx.moveTo(...P(0.50, 0.00));
      ctx.lineTo(...P(0.50, 0.10));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...P(0.46, 0.10));
      ctx.lineTo(...P(0.36, 0.18));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...P(0.54, 0.10));
      ctx.lineTo(...P(0.64, 0.18));
      ctx.stroke();
    } else if (id === 'kidneys') {
      // мочеточники сверху
      ctx.beginPath();
      ctx.moveTo(...P(0.52, 0.06));
      ctx.bezierCurveTo(...P(0.48, 0.00), ...P(0.46, 0.00), ...P(0.44, 0.04));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...P(0.58, 0.06));
      ctx.bezierCurveTo(...P(0.62, 0.00), ...P(0.64, 0.00), ...P(0.66, 0.04));
      ctx.stroke();
    }
    ctx.restore();
  },

  drawOrganDetails(ctx, id, x, y, w, h) {
    const W = w, H = h;
    const P = (ax, ay) => [x + W * ax, y + H * ay];

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = this.S(1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const curve = (p1, p2, p3) => {
      ctx.beginPath();
      ctx.moveTo(...P(...p1));
      ctx.quadraticCurveTo(...P(...p2), ...P(...p3));
      ctx.stroke();
    };

    switch (id) {
      case 'brain': {
        curve([0.22,0.42],[0.38,0.18],[0.50,0.40]);
        curve([0.50,0.40],[0.64,0.20],[0.80,0.44]);
        curve([0.28,0.62],[0.42,0.44],[0.52,0.66]);
        curve([0.52,0.66],[0.64,0.50],[0.76,0.66]);
        curve([0.36,0.24],[0.44,0.32],[0.38,0.44]);
        curve([0.62,0.30],[0.70,0.40],[0.64,0.52]);
        break;
      }
      case 'lungs': {
        ctx.beginPath();
        ctx.moveTo(...P(0.50,0.10));
        ctx.lineTo(...P(0.44,0.42));
        ctx.stroke();
        curve([0.44,0.42],[0.30,0.54],[0.28,0.70]);
        curve([0.44,0.42],[0.54,0.52],[0.58,0.68]);
        curve([0.44,0.42],[0.64,0.46],[0.70,0.58]);
        curve([0.44,0.42],[0.36,0.58],[0.34,0.76]);
        break;
      }
      case 'heart': {
        curve([0.50,0.42],[0.36,0.58],[0.46,0.80]);
        curve([0.30,0.50],[0.44,0.44],[0.58,0.52]);
        curve([0.58,0.52],[0.66,0.64],[0.54,0.78]);
        curve([0.42,0.50],[0.38,0.62],[0.44,0.72]);
        break;
      }
      case 'liver': {
        // дольки/прожилки в обеих долях
        curve([0.12,0.45],[0.30,0.50],[0.46,0.50]);
        curve([0.30,0.30],[0.34,0.50],[0.28,0.72]);
        curve([0.70,0.40],[0.80,0.44],[0.90,0.44]);
        curve([0.76,0.28],[0.80,0.48],[0.76,0.70]);
        break;
      }
      case 'stomach': {
        // складки по C-образной
        curve([0.40,0.20],[0.70,0.40],[0.56,0.80]);
        curve([0.48,0.30],[0.64,0.44],[0.56,0.66]);
        break;
      }
      case 'gallbladder': {
        // продольные складки
        curve([0.46,0.18],[0.40,0.50],[0.48,0.84]);
        curve([0.58,0.20],[0.52,0.50],[0.58,0.82]);
        break;
      }
      case 'pancreas': {
        // проток
        curve([0.08,0.52],[0.50,0.35],[0.92,0.58]);
        curve([0.30,0.50],[0.36,0.62],[0.42,0.50]);
        curve([0.58,0.46],[0.64,0.60],[0.70,0.48]);
        curve([0.78,0.48],[0.82,0.58],[0.86,0.52]);
        break;
      }
      case 'adrenals': {
        curve([0.50,0.20],[0.56,0.50],[0.50,0.78]);
        break;
      }
      case 'kidneys': {
        // ворота
        curve([0.50,0.34],[0.68,0.50],[0.50,0.66]);
        curve([0.50,0.42],[0.60,0.50],[0.50,0.58]);
        break;
      }
      case 'intestines': {
        // клубок петель
        ctx.lineWidth = this.S(1.4);
        const loops = [
          [[0.18,0.22],[0.34,0.10],[0.44,0.24]],
          [[0.44,0.24],[0.56,0.10],[0.68,0.22]],
          [[0.68,0.22],[0.82,0.14],[0.86,0.30]],
          [[0.18,0.40],[0.32,0.30],[0.40,0.44]],
          [[0.40,0.44],[0.52,0.32],[0.64,0.44]],
          [[0.64,0.44],[0.78,0.34],[0.84,0.48]],
          [[0.20,0.58],[0.34,0.50],[0.44,0.62]],
          [[0.44,0.62],[0.56,0.50],[0.68,0.62]],
          [[0.68,0.62],[0.80,0.52],[0.82,0.66]],
          [[0.24,0.76],[0.38,0.68],[0.50,0.78]],
          [[0.50,0.78],[0.62,0.68],[0.74,0.78]]
        ];
        for (const l of loops) curve(l[0], l[1], l[2]);
        break;
      }
    }
    ctx.restore();
  },

  hexToRgba(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  },

  drawOrgan(ctx, sh, health, selected) {
    const [px, py] = this.L(sh.x, sh.y);
    const sw = this.S(sh.w), shh = this.S(sh.h);
    const color = this.healthColor(health);
    const level = Math.max(0, Math.min(1, (70 - health) / 70));
    const pulse = level > 0.55 ? 0.72 + 0.28 * Math.sin(performance.now() / 200) : 1;

    ctx.save();
    ctx.beginPath();
    this.drawOrganShape(ctx, sh.id, px, py, sw, shh);
    ctx.closePath();

    const cx = px + sw / 2, cy = py + shh / 2;
    const grad = ctx.createRadialGradient(cx, cy, this.S(1), cx, cy, Math.max(sw, shh) * 0.72);
    grad.addColorStop(0, this.hexToRgba(color, 0.26 + 0.08 * level));
    grad.addColorStop(0.65, this.hexToRgba(color, 0.14 + 0.06 * level));
    grad.addColorStop(1, this.hexToRgba(color, 0.07 + 0.06 * level));
    ctx.fillStyle = grad;

    ctx.shadowColor = color;
    ctx.shadowBlur = this.S((selected ? 8 : 4) + 12 * level) * pulse;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.clip();
    this.drawOrganDetails(ctx, sh.id, px, py, sw, shh);
    const g2 = ctx.createRadialGradient(
      px + sw * 0.34, py + shh * 0.28, this.S(1),
      px + sw * 0.5, py + shh * 0.5, Math.max(sw, shh) * 0.75
    );
    g2.addColorStop(0, 'rgba(255,255,255,0.16)');
    g2.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    g2.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = g2;
    ctx.fillRect(px - 4, py - 4, sw + 8, shh + 8);
    ctx.restore();

    // светящийся контур по краям
    ctx.beginPath();
    this.drawOrganShape(ctx, sh.id, px, py, sw, shh);
    ctx.closePath();
    ctx.strokeStyle = this.hexToRgba(color, 0.95);
    ctx.lineWidth = this.S(1.6);
    ctx.shadowColor = color;
    ctx.shadowBlur = this.S(10 + 18 * level) * pulse;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    this.drawOrganShape(ctx, sh.id, px, py, sw, shh);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = this.S(0.8);
    ctx.stroke();

    ctx.restore();

    if (sw >= 18 && shh >= 10) {
      const healthy = health >= 70;
      const strong = selected || !healthy;
      const alpha = strong ? 0.95 : 0.42;
      const fs = strong ? Math.max(9, Math.min(12, shh * 0.7)) : Math.max(7, Math.min(9, shh * 0.55));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = this.S(3);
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
      ctx.lineWidth = this.S(2.5);
      ctx.shadowColor = '#ffe08a';
      ctx.shadowBlur = this.S(10);
      ctx.stroke();
      ctx.restore();
    }
  },

  drawMiniOrgan(canvas, id, health) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const w = rect.width, h = rect.height;
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw; canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = performance.now() / 450;
    const pulseSize = 1 + Math.sin(t) * 0.05;
    const pad = 8;
    const sw = (w - pad * 2) * pulseSize;
    const sh = (h - pad * 2) * pulseSize;
    const x = (w - sw) / 2, y = (h - sh) / 2;
    const color = this.healthColor(health);
    const level = Math.max(0, Math.min(1, (70 - health) / 70));
    const pulse = level > 0.55 ? 0.75 + 0.25 * Math.sin(performance.now() / 200) : 1;

    ctx.save();
    ctx.beginPath();
    this.drawOrganShape(ctx, id, x, y, sw, sh);
    ctx.closePath();

    const grad = ctx.createRadialGradient(x + sw / 2, y + sh / 2, 1, x + sw / 2, y + sh / 2, Math.max(sw, sh) * 0.72);
    grad.addColorStop(0, this.hexToRgba(color, 0.30 + 0.08 * level));
    grad.addColorStop(0.65, this.hexToRgba(color, 0.16 + 0.06 * level));
    grad.addColorStop(1, this.hexToRgba(color, 0.08 + 0.06 * level));
    ctx.fillStyle = grad;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8 + 14 * level;
    ctx.fill();
    ctx.shadowBlur = 0;

    this.drawOrganExternal(ctx, id, x, y, sw, sh, color);

    ctx.save();
    ctx.clip();
    this.drawOrganDetails(ctx, id, x, y, sw, sh);
    ctx.restore();

    ctx.beginPath();
    this.drawOrganShape(ctx, id, x, y, sw, sh);
    ctx.closePath();
    ctx.strokeStyle = this.hexToRgba(color, 0.95);
    ctx.lineWidth = 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10 + 18 * level * pulse;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    this.drawOrganShape(ctx, id, x, y, sw, sh);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 4;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(health), w / 2, h / 2 + 1);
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
