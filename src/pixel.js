// 도트 그리기 엔진
// 게임 규칙은 960x540 좌표를 그대로 쓰고, 그림은 480x270 도트 화면에 직접 찍은 뒤 정수배로 키운다.
// 번짐(안티앨리어싱)이 없고, 빛과 그림자도 도트 단위 디더링으로 표현한다.
(function () {
  const PW = 480, PH = 270;
  ME.PW = PW; ME.PH = PH;

  const conv = (c) => (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255)) >>> 0;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  ME.bayer = (x, y) => B4[((y & 3) << 2) | (x & 3)];
  ME.mix = function (a, b, t) {
    t = clamp01(t);
    const r = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t, g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t, l = (a & 255) + ((b & 255) - (a & 255)) * t;
    return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(l);
  };
  // 결정적 난수 (같은 입력이면 늘 같은 값)
  ME.hash = function (n) { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
  // 도트 단위 노이즈 (소멸 연출용)
  ME.noise = function (x, y) { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

  class FB {
    constructor(w, h) {
      this.w = w || PW; this.h = h || PH;
      this.d = new Uint32Array(this.w * this.h);
      this.track = false; this.x0 = 0; this.y0 = 0; this.x1 = this.w; this.y1 = this.h;
      this.add = false;   // true면 빛처럼 더해서 그린다
    }
    clear(c) { this.d.fill(c == null ? 0 : conv(c)); return this; }
    copy(o) { this.d.set(o.d); return this; }
    _mark(y, a, b) { if (a < this.x0) this.x0 = a; if (b > this.x1) this.x1 = b; if (y < this.y0) this.y0 = y; if (y + 1 > this.y1) this.y1 = y + 1; }
    // 가로 한 줄 [a, b)
    span(y, a, b, c, al) {
      if (y < 0 || y >= this.h) return;
      if (a < 0) a = 0; if (b > this.w) b = this.w;
      if (a >= b) return;
      if (this.track) this._mark(y, a, b);
      const d = this.d, o = y * this.w;
      if (!this.add && (al == null || al >= 1)) { d.fill(conv(c), o + a, o + b); return; }
      if (al == null) al = 1; if (al <= 0) return;
      const r = c >> 16 & 255, g = c >> 8 & 255, l = c & 255;
      if (this.add) {
        const R = r * al, G = g * al, L = l * al;
        for (let i = o + a; i < o + b; i++) {
          const p = d[i]; let rr = (p & 255) + R, gg = (p >> 8 & 255) + G, bb = (p >> 16 & 255) + L;
          d[i] = (0xff000000 | ((bb > 255 ? 255 : bb) << 16) | ((gg > 255 ? 255 : gg) << 8) | (rr > 255 ? 255 : rr)) >>> 0;
        }
      } else {
        for (let i = o + a; i < o + b; i++) {
          const p = d[i], pr = p & 255, pg = p >> 8 & 255, pb = p >> 16 & 255;
          d[i] = (0xff000000 | ((pb + (l - pb) * al) << 16) | ((pg + (g - pg) * al) << 8) | (pr + (r - pr) * al)) >>> 0;
        }
      }
    }
    px(x, y, c, al) { x = Math.floor(x); this.span(Math.floor(y), x, x + 1, c, al); return this; }
    rect(x, y, w, h, c, al) {
      const a = Math.round(x), b = Math.round(x + w), t = Math.round(y), e = Math.round(y + h);
      for (let j = Math.max(0, t); j < Math.min(this.h, e); j++) this.span(j, a, b, c, al);
      return this;
    }
    // 테두리만
    box(x, y, w, h, c, al) { return this.rect(x, y, w, 1, c, al).rect(x, y + h - 1, w, 1, c, al).rect(x, y + 1, 1, h - 2, c, al).rect(x + w - 1, y + 1, 1, h - 2, c, al); }
    poly(p, c, al) {
      let lo = 1e9, hi = -1e9; const n = p.length;
      for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
      lo = Math.max(0, Math.floor(lo)); hi = Math.min(this.h - 1, Math.ceil(hi));
      const xs = [];
      for (let y = lo; y <= hi; y++) {
        const cy = y + 0.5; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const ay = p[i][1], by = p[j][1];
          if ((ay > cy) !== (by > cy)) xs.push(p[i][0] + (cy - ay) / (by - ay) * (p[j][0] - p[i][0]));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) this.span(y, Math.round(xs[k]), Math.round(xs[k + 1]), c, al);
      }
      return this;
    }
    ell(cx, cy, rx, ry, c, al) {
      const t = Math.max(0, Math.floor(cy - ry)), e = Math.min(this.h - 1, Math.ceil(cy + ry));
      for (let y = t; y <= e; y++) { const k = (y + 0.5 - cy) / ry, q = 1 - k * k; if (q <= 0) continue; const w = Math.sqrt(q) * rx; this.span(y, Math.round(cx - w), Math.round(cx + w), c, al); }
      return this;
    }
    // 굵기가 변하는 막대 (팔다리)
    cap(ax, ay, ar, bx, by, br, c, al) {
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-6, m = Math.max(ar, br);
      const t = Math.max(0, Math.floor(Math.min(ay, by) - m)), e = Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + m));
      const l = Math.max(0, Math.floor(Math.min(ax, bx) - m)), r = Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + m));
      for (let y = t; y <= e; y++) {
        let s = -1, f = -1;
        for (let x = l; x <= r; x++) {
          const px = x + 0.5 - ax, py = y + 0.5 - ay; const k = clamp01((px * dx + py * dy) / L2);
          const qx = px - dx * k, qy = py - dy * k, rr = ar + (br - ar) * k;
          if (qx * qx + qy * qy <= rr * rr) { if (s < 0) s = x; f = x + 1; }
        }
        if (s >= 0) this.span(y, s, f, c, al);
      }
      return this;
    }
    line(x0, y0, x1, y1, c, al) {
      x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.floor(x1); y1 = Math.floor(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let er = dx + dy, g = 0;
      while (g++ < 2000) { this.span(y0, x0, x0 + 1, c, al); if (x0 === x1 && y0 === y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } }
      return this;
    }
    // 고리 / 호. a0~a1 라디안(생략하면 전체)
    ring(cx, cy, r, th, c, al, a0, a1) {
      const o = r + th / 2, n = Math.max(0, r - th / 2), t = Math.max(0, Math.floor(cy - o)), e = Math.min(this.h - 1, Math.ceil(cy + o));
      const arc = a0 != null, T = Math.PI * 2;
      for (let y = t; y <= e; y++) for (let x = Math.max(0, Math.floor(cx - o)); x <= Math.min(this.w - 1, Math.ceil(cx + o)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, q = Math.sqrt(dx * dx + dy * dy);
        if (q > o || q < n) continue;
        if (arc) { let a = (Math.atan2(dy, dx) - a0) % T; if (a < 0) a += T; if (a > a1 - a0) continue; }
        this.span(y, x, x + 1, c, al);
      }
      return this;
    }
    // 디더링된 빛 번짐 (더하기)
    glow(cx, cy, r, c, al, steps) {
      const was = this.add; this.add = true; steps = steps || 5;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, Math.ceil(cy + r)); y++)
        for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, Math.ceil(cx + r)); x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, k = 1 - Math.sqrt(dx * dx + dy * dy) / r;
          if (k <= 0) continue;
          const q = Math.floor(k * k * steps + B4[((y & 3) << 2) | (x & 3)]) / steps;
          if (q > 0) this.span(y, x, x + 1, c, q * al);
        }
      this.add = was; return this;
    }
    // 다른 도트 그림을 찍는다. o: { a, flip, wrap(가로 반복), dis(0~1 소멸) }
    blit(s, X, Y, o) {
      X = Math.round(X); Y = Math.round(Y); o = o || {};
      const a = o.a == null ? 1 : o.a; if (a <= 0) return this;
      const D = this.d, S = s.d, w = this.w;
      for (let y = Math.max(0, Y); y < Math.min(this.h, Y + s.h); y++) {
        const so = (y - Y) * s.w, dofs = y * w;
        const l = o.wrap ? 0 : Math.max(0, X), r = o.wrap ? w : Math.min(w, X + s.w);
        for (let x = l; x < r; x++) {
          let sx = x - X; if (o.wrap) { sx %= s.w; if (sx < 0) sx += s.w; } if (o.flip) sx = s.w - 1 - sx;
          const p = S[so + sx]; if (!p) continue;
          if (o.dis && ME.noise(sx, y - Y) < o.dis) continue;
          if (a >= 1) { D[dofs + x] = p; if (this.track) this._mark(y, x, x + 1); }
          else { const q = D[dofs + x], qr = q & 255, qg = q >> 8 & 255, qb = q >> 16 & 255; D[dofs + x] = (0xff000000 | ((qb + ((p >> 16 & 255) - qb) * a) << 16) | ((qg + ((p >> 8 & 255) - qg) * a) << 8) | (qr + ((p & 255) - qr) * a)) >>> 0; }
        }
      }
      return this;
    }
    // 색 띠를 디더링으로 이어 칠한다. stops: [[0, 색], [1, 색]]
    grad(x, y, w, h, stops, steps) {
      const at = (t) => { for (let i = 0; i < stops.length - 1; i++) if (t <= stops[i + 1][0]) return ME.mix(stops[i][1], stops[i + 1][1], (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0])); return stops[stops.length - 1][1]; };
      const pal = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, pal[Math.min(steps, Math.floor(j / h * steps + B4[(((y + j) & 3) << 2) | ((x + i) & 3)]))]);
      return this;
    }
    // 화면 전체 색 보정. o: { sat 채도, mul [r,g,b], vig 가장자리 어둡기, white 흰색으로 덮는 정도 }
    grade(o) {
      const d = this.d, sat = o.sat == null ? 1 : o.sat, m = o.mul || [1, 1, 1], W = o.white || 0, v = o.vig || 0, w = this.w, h = this.h;
      if (v && !this.vm) {
        this.vm = new Float32Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2), q = clamp01((dx * dx + dy * dy - 0.55) / 1.45); this.vm[y * w + x] = Math.floor(q * 7 + B4[((y & 3) << 2) | (x & 3)]) / 7; }
      }
      for (let i = 0; i < d.length; i++) {
        const p = d[i]; let r = p & 255, g = p >> 8 & 255, b = p >> 16 & 255;
        if (sat !== 1) { const L = r * 0.3 + g * 0.55 + b * 0.15; r = L + (r - L) * sat; g = L + (g - L) * sat; b = L + (b - L) * sat; }
        const k = v ? 1 - this.vm[i] * v : 1; r *= m[0] * k; g *= m[1] * k; b *= m[2] * k;
        if (W) { r += (255 - r) * W; g += (255 - g) * W; b += (255 - b) * W; }
        d[i] = (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
      }
      return this;
    }
  }
  ME.FB = FB;

  // ---------- 펜: 관절 좌표로 캐릭터를 그린다 (배율, 회전, 좌우 뒤집기) ----------
  class Pen {
    constructor(fb, x, y, k, rot, flip) { this.fb = fb; this.x = x; this.y = y; this.k = k; this.c = Math.cos(rot || 0); this.s = Math.sin(rot || 0); this.f = flip ? -1 : 1; }
    P(x, y) { x *= this.f; return [this.x + (x * this.c - y * this.s) * this.k, this.y + (x * this.s + y * this.c) * this.k]; }
    poly(p, c, a) { this.fb.poly(p.map(q => this.P(q[0], q[1])), c, a); return this; }
    cap(x0, y0, r0, x1, y1, r1, c, a) { const A = this.P(x0, y0), B = this.P(x1, y1); this.fb.cap(A[0], A[1], r0 * this.k, B[0], B[1], r1 * this.k, c, a); return this; }
    ell(x, y, rx, ry, c, a) { const A = this.P(x, y); this.fb.ell(A[0], A[1], rx * this.k, ry * this.k, c, a); return this; }
    rect(x, y, w, h, c, a) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a); }
    line(x0, y0, x1, y1, c, a) { const A = this.P(x0, y0), B = this.P(x1, y1); this.fb.line(A[0], A[1], B[0], B[1], c, a); return this; }
    px(x, y, c, a) { const A = this.P(x, y); this.fb.px(A[0], A[1], c, a); return this; }
  }
  ME.Pen = Pen;
  // 두 마디 관절의 가운데 점. side: 굽는 방향
  ME.ik = function (ax, ay, bx, by, l1, l2, side) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const m = l1 + l2 - 0.01;
    if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
    if (d < 0.01) d = 0.01;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return { x: ax + dx / d * a - dy / d * h * side, y: ay + dy / d * a + dx / d * h * side, bx, by };
  };

  // ---------- 스프라이트 층: 임시 화면에 그린 뒤 윤곽선과 테두리 빛을 입혀 찍는다 ----------
  const tmp = new FB(PW, PH); tmp.track = true;
  // o: { out 윤곽선 색, rimL/rimR/rimT 테두리 빛 [색, 세기], low 아래쪽 그늘, a, dis 소멸(0~1), flash [색, 세기], glitch(y)=>dx, dx, dy, mono 단색 }
  ME.sprite = function (fb, draw, o) {
    o = o || {}; const T = tmp, w = T.w, h = T.h;
    T.x0 = w; T.y0 = h; T.x1 = 0; T.y1 = 0;
    draw(T);
    if (T.x1 <= T.x0) return;
    const X0 = Math.max(0, T.x0 - 1), X1 = Math.min(w, T.x1 + 1), Y0 = Math.max(0, T.y0 - 1), Y1 = Math.min(h, T.y1 + 1), D = T.d;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : D[y * w + x];
    const un = (p) => ((p & 255) << 16) | (p & 0xff00) | (p >> 16 & 255);
    const ox = Math.round(o.dx || 0), oy = Math.round(o.dy || 0);
    for (let y = Y0; y < Y1; y++) {
      const gx = o.glitch ? Math.round(o.glitch(y)) : 0;
      for (let x = X0; x < X1; x++) {
        const p = D[y * w + x]; let c;
        if (!p) {
          if (o.out == null || !(at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) continue;
          c = o.out;
        } else {
          c = o.mono == null ? un(p) : o.mono;
          if (o.rimL && !at(x - 1, y)) c = ME.mix(c, o.rimL[0], o.rimL[1]);
          else if (o.rimR && !at(x + 1, y)) c = ME.mix(c, o.rimR[0], o.rimR[1]);
          else if (o.rimT && !at(x, y - 1)) c = ME.mix(c, o.rimT[0], o.rimT[1]);
          else if (o.low && !at(x, y + 1)) c = ME.mix(c, o.low[0], o.low[1]);
        }
        if (o.dis && ME.noise(x - X0, y - Y0) < o.dis) continue;
        if (o.flash) c = ME.mix(c, o.flash[0], o.flash[1]);
        fb.px(x + ox + gx, y + oy, c, o.a);
      }
    }
    for (let y = T.y0; y < T.y1; y++) D.fill(0, y * w + T.x0, y * w + T.x1);
  };

  // ---------- 빛: 색이 있는 조명을 모아 화면에 곱한다 (절반 해상도 + 디더링) ----------
  class Lights {
    constructor() { this.w = PW / 2; this.h = PH / 2; this.v = new Float32Array(this.w * this.h * 3); }
    clear(r, g, b) { const v = this.v; for (let i = 0; i < v.length; i += 3) { v[i] = r; v[i + 1] = g; v[i + 2] = b; } return this; }
    // 점 조명 / 부채꼴(ang, half) 조명. 좌표는 도트 화면 기준. sy: 세로로 눌린 정도
    point(x, y, r, c, it, ang, half, sy) {
      x /= 2; y /= 2; r /= 2; sy = sy || 1;
      const R = (c >> 16 & 255) / 255 * it, G = (c >> 8 & 255) / 255 * it, B = (c & 255) / 255 * it, v = this.v, w = this.w;
      for (let j = Math.max(0, Math.floor(y - r * sy)); j < Math.min(this.h, y + r * sy); j++) for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(w, x + r); i++) {
        const dx = i + 0.5 - x, dy = (j + 0.5 - y) / sy, q = (dx * dx + dy * dy) / (r * r); if (q >= 1) continue;
        let k = (1 - q) * (1 - q);
        if (ang != null) { let a = Math.abs(Math.atan2(dy, dx) - ang) % (Math.PI * 2); if (a > Math.PI) a = Math.PI * 2 - a; const e = clamp01((half - a) / 0.14); if (e <= 0) continue; k = Math.sqrt(1 - q) * e; }
        const o = (j * w + i) * 3; v[o] += R * k; v[o + 1] += G * k; v[o + 2] += B * k;
      }
      return this;
    }
    apply(fb) {
      const d = fb.d, v = this.v, w = this.w, S = 10;
      for (let y = 0; y < fb.h; y++) for (let x = 0; x < fb.w; x++) {
        const o = ((y >> 1) * w + (x >> 1)) * 3, b = B4[((y & 3) << 2) | (x & 3)], i = y * fb.w + x, p = d[i];
        const r = (p & 255) * Math.floor(v[o] * S + b) / S, g = (p >> 8 & 255) * Math.floor(v[o + 1] * S + b) / S, l = (p >> 16 & 255) * Math.floor(v[o + 2] * S + b) / S;
        d[i] = (0xff000000 | ((l > 255 ? 255 : l) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
    }
  }
  ME.Lights = Lights;

  // ---------- 무대: 도트 화면을 Phaser 화면에 올린다 ----------
  ME.Z = 2;   // 글자를 선명하게 그리기 위한 출력 배율 (960x540 좌표 x 2 = 1920x1080)
  class Stage {
    constructor(scene) {
      this.fb = new FB(PW, PH); this.fb.clear(0x000000);
      this.out = new Uint32Array(PW * PH);
      this.img = null; this.shakeT = 0; this.shakeD = 1; this.shakeI = 0;
      const key = 'stage-' + scene.sys.settings.key;
      if (scene.textures.exists(key)) scene.textures.remove(key);
      this.tex = scene.textures.createCanvas(key, PW, PH); this.ctx = this.tex.getContext();
      this.data = new ImageData(new Uint8ClampedArray(this.out.buffer), PW, PH);
      scene.add.image(0, 0, key).setOrigin(0).setScale(ME.W / PW).setDepth(-10);
      const cam = scene.cameras.main; cam.setZoom(ME.Z); cam.centerOn(ME.W / 2, ME.H / 2);
      cam.shake = (ms, it) => { if (it * 480 >= this.shakeI * (this.shakeT > 0 ? this.shakeT / this.shakeD : 0)) { this.shakeT = this.shakeD = ms / 1000; this.shakeI = it * 480; } return cam; };
    }
    present(dt) {
      if (this.overlay) this.overlay(this.fb, dt);
      let ox = 0, oy = 0;
      if (this.shakeT > 0) { this.shakeT -= dt || 0.016; const k = Math.max(0, this.shakeT / this.shakeD) * this.shakeI; ox = Math.round((Math.random() * 2 - 1) * k); oy = Math.round((Math.random() * 2 - 1) * k); }
      const S = this.fb.d, D = this.out;
      if (!ox && !oy) D.set(S);
      else for (let y = 0; y < PH; y++) { const sy = Math.min(PH - 1, Math.max(0, y + oy)) * PW; for (let x = 0; x < PW; x++) D[y * PW + x] = S[sy + Math.min(PW - 1, Math.max(0, x + ox))]; }
      this.ctx.putImageData(this.data, 0, 0); this.tex.refresh();
    }
  }
  ME.Stage = Stage;

  // ---------- 글자: 도트 글꼴이 깨지지 않는 크기만 쓴다 ----------
  // small 12 / body 15 / line 22.5(이야기 문장) / head 18 / title 24 / logo 48
  const KIND = {
    small: ['Galmuri11', 12], body: ['Galmuri14', 15], line: ['Galmuri14', 22.5], bodyB: ['Galmuri11Bold', 12], head: ['Galmuri11Bold', 18], title: ['Galmuri11Bold', 24], logo: ['Galmuri11Bold', 48],
  };
  ME.text = function (scene, x, y, str, kind, color, o) {
    let [f, s] = KIND[kind === 'small' && ME.TOUCH ? 'body' : kind]; o = Object.assign({}, o);   // 작은 화면에서는 작은 글자를 키운다
    const ja = ME.LANG === 'ja';
    if (ja && f === 'Galmuri11Bold') f = 'Galmuri11';   // 굵은 글꼴에는 한자가 없다
    const family = '"' + f + '",' + (ja ? '"Yu Gothic","Meiryo","Hiragino Sans"' : '"Malgun Gothic","Apple SD Gothic Neo"') + ',sans-serif';
    if (ja && o.wordWrap) { const w = o.wordWrap.width; o.wordWrap = { callback: v => ME.wrapJa(v, w, s + 'px ' + family) }; }
    const t = scene.add.text(x, y, ME.t(str), Object.assign({ fontFamily: family, fontSize: s + 'px', color: color || '#ffffff', resolution: ME.Z }, o));
    const set = t.setText; t.setText = v => set.call(t, ME.t(v));
    return t;
  };
})();
