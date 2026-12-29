// 배경 그리기: 노을 갈대밭(망자의 세계), 현실의 방, 기억 장면
// 한 번만 그리면 되는 그림은 처음에 만들어 두고 다시 쓴다
(function () {
  const PW = ME.PW, PH = ME.PH, hs = ME.hash, GY = ME.GROUND / 2;
  const cache = {};
  const once = (k, fn) => cache[k] || (cache[k] = fn());
  const layer = (w, h) => new ME.FB(w || PW, h || PH);
  const smooth = (x, seed, per) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), m = (v) => ((v % per) + per) % per; return hs(m(i) * 1.7 + seed) * (1 - u) + hs(m(i + 1) * 1.7 + seed) * u; };

  // ---------- 노을 하늘 ----------
  const SUNX = 150, SUNY = 132;
  ME.SUN = { x: SUNX, y: SUNY };
  const sky = () => once('sky', () => {
    const f = layer();
    f.grad(0, 0, PW, 200, [[0, 0x1c1238], [0.2, 0x3a1d50], [0.42, 0x7c2c5c], [0.6, 0xc24a58], [0.76, 0xee7a50], [0.9, 0xffae62], [1, 0xffd68e]], 22);
    f.rect(0, 200, PW, 70, 0xffd68e);
    for (let i = 0; i < 46; i++) { const y = hs(i + 3) * 62; f.px(hs(i) * PW, y, i % 5 ? 0xb892b8 : 0xffe6d0, 0.75 - y / 110); }
    f.glow(SUNX, SUNY, 150, 0xff8a4a, 0.34, 9); f.glow(SUNX, SUNY, 84, 0xffb05a, 0.4, 7);
    // 햇살: 부채꼴로 퍼지는 옅은 빛
    f.add = true;
    for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.04 + i * 0.077), w = 0.018 + hs(i + 5) * 0.03, r = 210 + hs(i) * 130; f.poly([[SUNX, SUNY], [SUNX + Math.cos(a - w) * r, SUNY + Math.sin(a - w) * r], [SUNX + Math.cos(a + w) * r, SUNY + Math.sin(a + w) * r]], 0xffa860, 0.05); }
    f.add = false;
    f.ell(SUNX, SUNY, 34, 34, 0xffdf9a); f.ell(SUNX, SUNY, 31, 31, 0xfff0c4); f.ell(SUNX - 2, SUNY - 3, 25, 25, 0xfffbe6);
    for (let i = 0; i < 5; i++) f.rect(SUNX - 40, SUNY + 6 + i * 6, 80, 1 + i * 0.6, ME.mix(0xffb868, 0xff9458, i / 5), 0.75);   // 아지랑이 띠
    return f;
  });
  // 구름: 덩어리를 겹쳐 찍고 해가 있는 아래쪽 테두리만 밝힌다
  const clouds = (id) => once('cloud' + id, () => {
    const w = 720, f = layer(w, 150), C = [[0x5c2a5a, 0xa03e62, 0xff9a66], [0x8a3a5e, 0xc85a60, 0xffc27a]][id];
    const N = [6, 8][id];
    for (let n = 0; n < N; n++) {
      const cx = (n + 0.5 + (hs(n + id * 9) - 0.5) * 0.5) * w / N, cy = [38, 86][id] + hs(n * 3 + id) * [30, 26][id], len = [70, 46][id] * (0.7 + hs(n + 4) * 0.7), T = [9, 5][id];
      const m = layer(w, 150); m.track = false;
      for (let i = 0; i < 26; i++) { const u = (hs(i + n * 31) * 2 - 1), h = (1 - u * u) * T * (0.5 + hs(i * 7 + n) * 0.8); m.ell(cx + u * len, cy - h * 0.5, 7 + h * 1.4, 1.5 + h * 0.8, C[0]); }
      m.rect(cx - len * 1.1, cy + 1, len * 2.2, 2, C[0]);
      for (let y = 1; y < 149; y++) for (let x = 0; x < w; x++) if (m.d[y * w + x]) {
        const dn = !m.d[(y + 1) * w + x] || !m.d[(y + 2 < 150 ? y + 2 : y) * w + x], up = !m.d[(y - 1) * w + x];
        f.px(x, y, dn ? C[2] : (up ? ME.mix(C[0], 0x2a1540, 0.35) : (ME.bayer(x, y) < (y - cy + T) / (T * 1.6) ? C[1] : C[0])));
      }
    }
    return f;
  });
  // 능선: 해를 향한 비탈은 밝고 반대쪽은 어둡다. 아래로 갈수록 안개에 묻힌다
  const ridge = (id) => once('ridge' + id, () => {
    const P = [
      { w: 960, base: 178, amp: 66, n: 9, c: [0xa84a68, 0xd8706a, 0x8a3a62], haze: 0xf08c62, hz: 70 },
      { w: 960, base: 196, amp: 48, n: 15, c: [0x6e2c56, 0xa84660, 0x54204a], haze: 0xb04e60, hz: 60 },
      { w: 960, base: 212, amp: 30, n: 26, c: [0x431a40, 0x74304e, 0x301232], haze: 0x5c2448, hz: 40 },
    ][id], w = P.w, f = layer(w, PH), h = new Float32Array(w);
    for (let x = 0; x < w; x++) { let v = 0, a = 1, n = P.n, s = 0; for (let o = 0; o < 5; o++) { v += smooth(x / w * n, id * 17 + o * 5, n) * a; s += a; a *= 0.48; n *= 2; } h[x] = P.base - Math.pow(v / s, 1.5) * P.amp * 1.7; }
    for (let x = 0; x < w; x++) {
      const y0 = Math.round(h[x]), sl = h[(x + 5) % w] - h[(x - 5 + w) % w];
      for (let y = y0; y < PH; y++) {
        const d = y - y0, cr = Math.sin((x + d * (sl > 0 ? 0.9 : -0.9)) * 0.42 + hs(Math.floor(x / 9)) * 5), b = ME.bayer(x, y);
        let c = sl < -0.6 && cr > d / 22 - 0.6 ? P.c[1] : (sl > 0.8 && cr > d / 30 - 0.3 ? P.c[2] : P.c[0]);
        if (d === 0) c = sl <= 0.5 ? ME.mix(P.c[1], 0xffc88a, 0.45) : P.c[1];
        f.px(x, y, d / P.hz > b + 0.08 ? (d / P.hz > b + 0.6 ? P.haze : ME.mix(c, P.haze, 0.6)) : c);
      }
    }
    if (id === 1) { // 영화 속 배경: 먼 능선 위의 성
      const cx = 610, gy = h[610] + 6, D = 0x54204a, M = 0x6e2c56, L = 0xd8706a;
      [[-26, 30, 9], [-14, 44, 11], [2, 34, 14], [19, 52, 10], [32, 26, 8]].forEach(([dx, hh, ww], i) => {
        f.rect(cx + dx, gy - hh, ww, hh + 12, i % 2 ? M : D).rect(cx + dx, gy - hh, 1, hh + 6, L);
        if (i % 2) { f.poly([[cx + dx - 2, gy - hh], [cx + dx + ww / 2, gy - hh - 13], [cx + dx + ww + 2, gy - hh]], D); f.line(cx + dx - 2, gy - hh, cx + dx + ww / 2, gy - hh - 13, L); }
        else for (let k = 0; k < ww; k += 3) f.rect(cx + dx + k, gy - hh - 2, 2, 2, D);
        f.rect(cx + dx + ww / 2, gy - hh + 7, 1, 3, 0xffd68e);
      });
      f.line(cx + 24, gy - 65, cx + 24, gy - 74, D); f.poly([[cx + 24, gy - 74], [cx + 15, gy - 71], [cx + 24, gy - 69]], 0xc23a54);
    }
    return f;
  });
  // 갈대(억새): 휘는 정도별로 미리 그려 둔 그림을 골라 찍는다
  const PAL = [[0x6a2c50, 0x8e3f5c, 0xb8586a], [0x431a3c, 0x662a4c, 0x94425a], [0x260e2c, 0x44193a, 0xd8785a], [0x10061a, 0x1c0c22, 0x4e2040]];
  const REED_W = 36;
  const reed = (pal, v, b) => once('reed' + pal + v + '_' + b, () => {
    const f = layer(REED_W, 90), C = PAL[pal], H = 46 + hs(v + 2) * 34, bx = 16, by = 89, top = b * 2.6 + (hs(v) - 0.5) * 6;
    const at = (u) => [bx + top * u * u, by - H * u];
    for (let u = 0; u < 1; u += 0.012) { const q = at(u); f.px(q[0], q[1], u > 0.55 ? C[1] : C[0]); }
    if (v % 2) { const q = at(0.4), d = v % 4 === 1 ? 1 : -1; for (let i = 0; i < 11; i++) f.px(q[0] + d * i * 0.8, q[1] - 6 + Math.abs(i - 5) * 0.9 + i * 0.25, C[0]); }
    for (let i = 0; i < 15; i++) { // 이삭: 바람 부는 쪽으로 고개를 숙인 술
      const u = 0.8 + i / 15 * 0.22, q = at(u), l = Math.round(3.2 * Math.sin(Math.min(1, (i + 1.5) / 14) * Math.PI * 0.9));
      for (let j = 0; j <= l; j++) f.px(q[0] + j + Math.round(i * b * 0.06), q[1] + j * 0.5, j >= l - 1 && i % 3 === 0 ? C[0] : C[1]);
      f.px(q[0] - 1 + Math.round(i * b * 0.06), q[1], C[2]); if (i > 8 && i % 2) f.px(q[0] + Math.round(i * b * 0.06), q[1], C[2]);
    }
    return f;
  });
  // scroll: 도트 단위 이동량. gone(i): 사라졌는지(장례 소멸)
  function reeds(fb, pal, baseY, step, scale, scroll, t, wind, gone) {
    const i0 = Math.floor(scroll / step) - 4, n = Math.ceil(PW / step) + 8;
    for (let i = i0; i < i0 + n; i++) {
      const h = hs(i * 1.37 + pal * 11), x = i * step + h * step * 0.9 - scroll, v = Math.floor(hs(i * 2.11 + pal) * 8);
      const g = gone ? gone(i) : 0; if (g >= 1) continue;
      const b = Math.max(-3, Math.min(4, Math.round(wind + Math.sin(t * 1.7 + x * 0.035 + h) * 1.6 + Math.sin(t * 3.1 + x * 0.09) * 0.6)));
      fb.blit(reed(pal, v, b), x - 16, baseY - 89 + Math.floor((1 - scale) * 60 + h * 9), g ? { dis: g } : null);
    }
  }
  // 땅: 풀이 덮인 흙, 돌과 뿌리
  const ground = () => once('ground', () => {
    const w = 640, f = layer(w, 50);
    f.grad(0, 0, w, 50, [[0, 0x4a1c34], [0.3, 0x32122a], [1, 0x180a1a]], 8);
    for (let i = 0; i < 90; i++) { const x = hs(i) * w, y = 7 + hs(i + 40) * 40, l = 4 + hs(i + 80) * 16; f.rect(x, y, l, 1, i % 3 ? 0x260e22 : 0x5a2440); }
    for (let i = 0; i < 26; i++) { const x = hs(i + 200) * w, y = 12 + hs(i + 240) * 32, r = 1.5 + hs(i + 280) * 3.5; f.ell(x, y, r * 1.5, r, 0x5a2a44); f.ell(x - 0.5, y - 0.8, r, r * 0.6, 0x7e3c54); f.rect(x - r, y + r - 1, r * 2, 1, 0x1a0a18); }
    f.rect(0, 0, w, 3, 0x7a3044); f.rect(0, 0, w, 1, 0xffa868);
    for (let x = 0; x < w; x++) { const h = hs(x * 1.3); if (h > 0.35) f.rect(x, 1, 1, 2 + h * 5, h > 0.7 ? 0x8e3c4c : 0x64283e); }
    return f;
  });
  const tufts = () => once('tufts', () => { const w = 640, f = layer(w, 9); for (let i = 0; i < 210; i++) { const x = hs(i + 5) * w, h = 2 + hs(i + 60) * 6; f.line(x, 8, x + (hs(i) - 0.4) * 4, 8 - h, i % 3 ? 0x5a2440 : 0xd8705a); } return f; });

  // 노을 세계 전체. o: { scroll(게임 좌표), t, wind, sky(하늘 흐르는 양), front, gone, glitch }
  ME.drawSunset = function (fb, o) {
    const s = o.scroll / 2, t = o.t, wind = o.wind == null ? 1 : o.wind;
    fb.copy(sky());
    fb.blit(clouds(0), -(s * 0.015 + t * 1.2), 0, { wrap: 1 }); fb.blit(clouds(1), -(s * 0.03 + t * 2), 0, { wrap: 1 });
    fb.blit(ridge(0), -s * 0.05, 0, { wrap: 1 }); fb.blit(ridge(1), -s * 0.11, 0, { wrap: 1 });
    // 새 떼
    for (let i = 0; i < 7; i++) { const x = ((330 + i * 13 + (i % 3) * 5 - s * 0.03 - t * 5) % 620 + 620) % 620 - 40, y = 66 + Math.abs(i - 3) * 6 + Math.sin(t + i) * 2, w = Math.sin(t * 7 + i * 1.3) > 0 ? 1 : 0; fb.px(x, y, 0x3a1636).px(x - 1, y - w, 0x3a1636).px(x + 1, y - w, 0x3a1636).px(x - 2, y - w * 2 + (w ? 0 : 1), 0x3a1636).px(x + 2, y - w * 2 + (w ? 0 : 1), 0x3a1636); }
    fb.blit(ridge(2), -s * 0.22, 0, { wrap: 1 });
    if (o.back) o.back(fb);
    reeds(fb, 0, GY + 8, 6, 0.55, s * 0.34, t, wind, o.gone);
    reeds(fb, 1, GY + 18, 6, 0.75, s * 0.6, t, wind, o.gone);
    reeds(fb, 2, GY + 30, 9, 0.9, s * 0.86, t, wind, o.gone);
    if (!o.noGround) { fb.blit(ground(), -s, GY, { wrap: 1 }); fb.blit(tufts(), -s, GY - 7, { wrap: 1 }); }
  };
  // 화면 맨 앞을 빠르게 지나가는 갈대
  ME.drawFrontReeds = function (fb, scroll, t, wind, gone) { reeds(fb, 3, PH + 12, 46, 1, scroll / 2 * 1.5, t, wind, gone); };

  // ---------- 밤의 도시 (창밖, 거리) ----------
  // 사각형 안에 네온 도시를 그린다
  ME.drawCity = function (fb, x, y, w, h, t, seed) {
    const inR = (X, Y, W, H, c, a) => { const l = Math.max(x, X), r = Math.min(x + w, X + W), u = Math.max(y, Y), d = Math.min(y + h, Y + H); if (r > l && d > u) fb.rect(l, u, r - l, d - u, c, a); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i += 1) { const k = j / h + (ME.bayer(x + i, y + j) - 0.5) * 0.14; fb.px(x + i, y + j, k < 0.25 ? 0x0c1030 : k < 0.5 ? 0x181848 : k < 0.75 ? 0x34205c : 0x5a2a68); }
    for (let L = 0; L < 2; L++) { let bx = x - 6; for (let n = 0; bx < x + w; n++) {
      const q = seed + n * 3.7 + L * 40, bw = 9 + hs(q) * 13, bh = h * (0.35 + hs(q + 1) * (L ? 0.4 : 0.55)), by = y + h - bh, c = L ? 0x0e0f26 : 0x1c1c44;
      inR(bx, by, bw, bh, c); inR(bx, by, 1, bh, L ? 0x2a3468 : 0x34347a); if (hs(q + 6) > 0.6) inR(bx + bw / 2, by - 5, 1, 5, c);
      for (let r = 0; r < bh / 4; r++) for (let c2 = 0; c2 < bw / 3 - 1; c2++) { const z = hs(q * 3 + r * 7.3 + c2 * 1.9); if (z > 0.62) inR(bx + 2 + c2 * 3, by + 3 + r * 4, 1, 2, z > 0.93 ? 0x7fe6ff : z > 0.72 ? 0xffc870 : 0x8a5a68, L ? 1 : 0.7); }
      if (hs(q + 3) > 0.55) { const nc = hs(q + 4) > 0.5 ? 0xff4fa3 : 0x3fd2ff, on = Math.sin(t * 7 + q) > -0.93; inR(bx + 2, by + 6, 3, bh * 0.35, nc, on ? 1 : 0.35); inR(bx + 1, by + 5, 5, bh * 0.35 + 2, nc, on ? 0.25 : 0.05); }
      bx += bw + (L ? 5 : 0);
    } }
  };
  ME.drawRain = function (fb, x, y, w, h, t, n, a) { for (let i = 0; i < n; i++) { const p = (t * (1.6 + hs(i)) + hs(i + 9)) % 1, X = x + hs(i + 30) * w, Y = y + p * h; for (let j = 0; j < 4; j++) if (Y + j < y + h) fb.px(X, Y + j, 0xa8c8ff, a); } };

  // ---------- 현실의 방 (위에서 비스듬히 내려다본 시점) ----------
  ME.drawRoomBase = () => once('room', () => {
    const f = layer(), W = PW, H = PH, wall = 21;
    // 마루: 판자마다 색과 옹이가 조금씩 다르다
    for (let y = wall, r = 0; y < H; y += 9, r++) {
      let x = -Math.floor(hs(r * 3.1) * 60);
      for (let n = 0; x < W; n++) {
        const l = 46 + Math.floor(hs(r * 7 + n) * 40), c = [0x8a5c46, 0x7e523e, 0x966650, 0x86583f][Math.floor(hs(r * 5 + n * 3) * 4)];
        f.rect(x, y, l, 9, c).rect(x, y, l, 1, ME.mix(c, 0xffd8a8, 0.22)).rect(x, y + 8, l, 1, ME.mix(c, 0x1a0c18, 0.55)).rect(x + l - 1, y, 1, 9, ME.mix(c, 0x1a0c18, 0.5));
        for (let g = 0; g < 4; g++) f.rect(x + 3 + hs(r + n * 9 + g) * (l - 16), y + 2 + g * 1.6, 5 + hs(g + n) * 14, 1, ME.mix(c, 0x3a1c20, 0.22));
        x += l;
      }
    }
    // 뒷벽: 벽지, 걸레받이
    f.rect(0, 0, W, wall, 0x5c5a86); for (let x = 0; x < W; x += 12) f.rect(x, 0, 6, wall, 0x646292); f.rect(0, 0, W, 2, 0x2a2844); f.rect(0, wall - 3, W, 3, 0x3c3658).rect(0, wall - 3, W, 1, 0x8c86b4); f.rect(0, wall, W, 3, 0x1a0c18, 0.45);
    // 양옆과 아래 벽 윗면
    f.rect(0, 0, 14, H, 0x24223c).rect(14, wall, 1, H, 0x46426a).rect(W - 14, 0, 14, H, 0x24223c).rect(W - 15, wall, 1, H, 0x46426a); f.rect(0, H - 14, W, 14, 0x24223c).rect(14, H - 15, W - 28, 1, 0x46426a);
    const shadow = (x, y, w, h) => f.rect(x, y, w, h, 0x12081a, 0.4);
    // 액자
    [[262 - 120, 5, 15, 10, 0], [262 - 98, 7, 10, 8, 1], [328, 5, 12, 10, 2]].forEach(([x, y, w, h, i]) => { f.rect(x, y, w, h, 0x2a1a20).rect(x + 1, y + 1, w - 2, h - 2, [0xe89a62, 0xc8d8e0, 0x9a6a8a][i]); if (!i) { f.ell(x + 5, y + 6, 2, 2, 0x3a2030); f.ell(x + 9, y + 6, 2, 2, 0x3a2030); f.rect(x + 3, y + 8, 9, 1, 0x3a2030); } });
    // 러그
    shadow(176, 88, 130, 100); f.rect(175, 85, 130, 100, 0x6a2c50).rect(178, 88, 124, 94, 0x8c3e62).rect(182, 92, 116, 86, 0x6a2c50).rect(184, 94, 112, 82, 0x964868);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = 191 + i * 12, y = 101 + j * 13; f.poly([[x, y - 3], [x + 4, y], [x, y + 3], [x - 4, y]], (i + j) % 2 ? 0xc06c78 : 0x7a3458); }
    for (let x = 175; x < 305; x += 2) { f.px(x, 185, 0xc99a92); f.px(x, 84, 0xc99a92); }
    const wood = (x, y, w, h, d, c) => { shadow(x + 2, y + 3, w + 2, h); f.rect(x, y, w, h - d, c).rect(x, y, w, 1, ME.mix(c, 0xffe0b0, 0.4)).rect(x, y + h - d, w, d, ME.mix(c, 0x1a0c18, 0.45)).rect(x, y + h - d, w, 1, ME.mix(c, 0x1a0c18, 0.15)).rect(x, y + h - 1, w, 1, 0x1a0c18); for (let i = 0; i < w / 9; i++) f.rect(x + 2 + hs(i + x) * (w - 12), y + 2 + hs(i + y) * Math.max(1, h - d - 4), 6 + hs(i) * 6, 1, ME.mix(c, 0x3a1c20, 0.25)); };
    // TV장과 TV
    wood(192, 17, 96, 15, 8, 0x7a4c3c); f.rect(214, 27, 1, 4, 0xe0b070).rect(265, 27, 1, 4, 0xe0b070);
    f.rect(203, -1, 74, 24, 0x14141f).rect(203, -1, 74, 1, 0x3a3c54).rect(234, 23, 12, 2, 0x0a0a12); f.rect(196, 14, 5, 8, 0x2a2a3c).rect(197, 16, 3, 3, 0x46485e).rect(280, 14, 5, 8, 0x2a2a3c).rect(281, 16, 3, 3, 0x46485e);
    // 책장: 영화 상자
    wood(380, 4, 85, 32, 5, 0x6a4236); f.rect(383, 6, 79, 21, 0x2a1822);
    for (let r = 0; r < 2; r++) for (let x = 384, i = 0; x < 459; i++) { const w = 2 + Math.floor(hs(i + r * 30) * 3), h = 7 + Math.floor(hs(i * 3 + r) * 3); f.rect(x, 16 + r * 11 - h, w, h, [0xb84a4a, 0x4a72a8, 0xe0b04a, 0x5a9a6a, 0xe0d4bc, 0x8a5a9a][Math.floor(hs(i * 7 + r) * 6)]).rect(x, 18 + r * 11 - h, w, 1, 0xffffff, 0.35); x += w + (hs(i * 11 + r) > 0.85 ? 4 : 0); } f.rect(383, 16, 79, 1, 0x7a4c3c);
    // 탁자: 컵 두 개, 리모컨, 과자
    wood(215, 100, 50, 21, 5, 0xa06c4a);
    f.rect(224, 105, 9, 3, 0x1c1c28).px(225, 106, 0xe05050).px(228, 106, 0xb0b0c0).px(230, 106, 0xb0b0c0); [[246, 104, 0xe8e2d2], [254, 108, 0xe89aa8]].forEach(([x, y, c]) => { f.rect(x, y, 5, 5, c).rect(x + 1, y, 3, 1, 0x4a2418).px(x + 5, y + 2, c).rect(x, y + 4, 5, 1, ME.mix(c, 0x1a0c18, 0.35)); });
    f.ell(239, 109, 4, 2.6, 0x4a72a8); f.ell(239, 108, 3, 1.6, 0xf0c86a);
    // 침대
    shadow(383, 183, 84, 75); f.rect(380, 176, 85, 79, 0x5a382e).rect(380, 176, 85, 7, 0x7a4c3c).rect(380, 176, 85, 1, 0xb88460); f.rect(383, 183, 79, 68, 0xe4dcd6); f.rect(383, 210, 79, 43, 0x5a6aa0).rect(383, 206, 79, 5, 0x8a9ac8);
    for (let i = 0; i < 9; i++) { const x = 386 + hs(i) * 60, y = 214 + hs(i + 9) * 30; f.line(x, y, x + 9 + hs(i + 4) * 12, y + 4 + hs(i) * 5, 0x46548a); f.line(x, y + 1, x + 8, y + 4, 0x7484bc); } f.rect(383, 251, 79, 4, 0x36426e);
    [[388, 187], [425, 187]].forEach(([x, y], i) => { f.rect(x, y, 31, 14, 0xf8f2ea).rect(x, y + 12, 31, 3, 0xb8acb4).rect(x + 5, y + 5, 14, 2, 0xd8ccd0); if (i) f.rect(x + 3, y + 7, 22, 1, 0xd8ccd0); });
    // 책상: 스탠드, 서류 더미, 의자
    shadow(17, 194, 57, 64); f.rect(15, 190, 55, 59, 0x8a5a42).rect(15, 190, 55, 1, 0xc89268).rect(15, 249, 55, 6, 0x4a2c2a).rect(69, 190, 1, 59, 0xb07c58);
    for (let i = 0; i < 9; i++) f.rect(18 + hs(i) * 36, 194 + i * 6, 12, 1, 0x744834);
    f.ell(57, 203, 5, 3, 0x2a2a3c); f.rect(56, 192, 2, 10, 0x46485e); f.poly([[51, 194], [63, 194], [60, 186], [54, 186]], 0xe8a04a); f.rect(52, 193, 11, 1, 0xfff0c0);
    [[20, 233, 14, 10], [23, 230, 14, 10], [21, 227, 14, 10]].forEach(([x, y, w, h], i) => f.rect(x, y, w, h, [0xb8b0a4, 0xd0c8ba, 0xe8e2d4][i]).rect(x, y + h, w, 1, 0x5a4a50)); for (let i = 0; i < 3; i++) f.rect(23, 229 + i * 2, 10 - i * 2, 1, 0x9a92a0);
    shadow(74, 217, 16, 20); f.rect(72, 214, 15, 17, 0x9a4452).rect(72, 214, 15, 1, 0xd07078).rect(84, 206, 4, 26, 0x5a382e).rect(72, 231, 15, 3, 0x5a2434);
    // 화분
    [[30, 36], [350, 236]].forEach(([x, y], n) => { shadow(x - 6, y + 2, 16, 6); f.poly([[x - 6, y - 5], [x + 6, y - 5], [x + 4, y + 5], [x - 4, y + 5]], 0xb8684a); f.rect(x - 7, y - 6, 14, 2, 0xd88a62); for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + n, r = 6 + hs(i + n) * 6, lx = x + Math.cos(a) * r, ly = y - 13 + Math.sin(a) * r * 0.75; f.cap(x, y - 8, 1.2, lx, ly, 2.6, [0x2f6a4a, 0x3f8a58, 0x62b070][i % 3]); } });
    // 현관문과 발판
    f.rect(225, H - 15, 30, 15, 0x7a4c3c).rect(225, H - 15, 30, 1, 0xc89268).rect(249, H - 8, 3, 2, 0xf0c060); f.rect(222, H - 27, 36, 11, 0x4a5a6a).rect(224, H - 25, 32, 7, 0x5e7286); [[228, H - 24], [233, H - 24]].forEach(([x, y]) => f.rect(x, y, 3, 6, 0x2a2434));
    // 왼쪽 벽 창틀
    f.rect(1, 68, 12, 64, 0x0c1030).rect(0, 66, 14, 2, 0x8c86b4).rect(0, 132, 14, 2, 0x8c86b4).rect(1, 99, 12, 2, 0x8c86b4);
    for (let i = 0; i < 12; i++) f.rect(2 + hs(i) * 9, 70 + hs(i + 9) * 58, 1, 3, [0xffc870, 0xff4fa3, 0x3fd2ff][i % 3]);
    f.rect(3, 72, 3, 20, 0xff4fa3).rect(8, 104, 3, 24, 0x3fd2ff);
    return f;
  });
  // 소파는 앉은 사람과 앞뒤가 겹치므로 따로 찍는다. front: 등받이(앞쪽)만
  ME.drawSofa = function (f, front) {
    const x = 188, y = 140;
    if (!front) {
      f.rect(x + 4, y + 8, 104, 36, 0x12081a, 0.4);
      f.rect(x, y, 104, 30, 0x46588c).rect(x + 9, y + 2, 42, 20, 0x6e84c0).rect(x + 53, y + 2, 42, 20, 0x6e84c0); [9, 53].forEach(d => f.rect(x + d, y + 2, 42, 1, 0xa8baf0).rect(x + d + 2, y + 6, 20, 1, 0x5a70aa).rect(x + d + 20, y + 11, 18, 1, 0x5a70aa));
      f.rect(x + 12, y + 7, 14, 11, 0xe0a04a).rect(x + 12, y + 7, 14, 1, 0xffd68e).rect(x + 12, y + 16, 14, 2, 0xa86a30);
    } else {
      f.rect(x - 1, y + 17, 106, 13, 0x5a70aa).rect(x - 1, y + 17, 106, 1, 0x94a8e4).rect(x - 1, y + 30, 106, 13, 0x34426e).rect(x - 1, y + 30, 106, 1, 0x46588c).rect(x - 1, y + 42, 106, 1, 0x161a34);
      f.rect(x - 1, y - 2, 9, 45, 0x5a70aa).rect(x + 96, y - 2, 9, 45, 0x5a70aa).rect(x - 1, y - 2, 9, 1, 0xa8baf0).rect(x + 96, y - 2, 9, 1, 0xa8baf0).rect(x - 1, y + 28, 9, 15, 0x3c4c7e).rect(x + 96, y + 28, 9, 15, 0x3c4c7e); f.rect(x + 51, y + 18, 1, 24, 0x2c3860);
      f.rect(x + 1, y + 43, 4, 2, 0x2a1822).rect(x + 99, y + 43, 4, 2, 0x2a1822);
    }
  };
  // 소파에 앉은 연인의 뒷모습 (추리)
  ME.drawLoverBack = function (fb, x, y, t) {
    const b = Math.round(Math.sin(t * 1.2) * 0.6);
    ME.sprite(fb, f => {
      f.cap(x - 6, y + 10, 5, x + 6, y + 10, 5, 0xb06a86); f.rect(x - 10, y + 10, 21, 12, 0xb06a86); f.rect(x - 9, y + 7, 6, 2, 0xd890a4); f.rect(x + 3, y + 7, 6, 2, 0xd890a4);
      f.ell(x + 0.5, y - 1 + b, 7.5, 8, 0x4a2a30); f.rect(x - 7, y - 1 + b, 15, 12, 0x4a2a30); f.poly([[x - 7, y + 10 + b], [x + 8, y + 10 + b], [x + 5, y + 16 + b], [x - 4, y + 16 + b]], 0x4a2a30);
      f.rect(x - 4, y - 6 + b, 5, 2, 0x8a5a54); f.line(x - 3, y + 1 + b, x - 4, y + 13 + b, 0x6a3e42); f.line(x + 3, y - 2 + b, x + 4, y + 12 + b, 0x6a3e42); f.line(x, y + b, x, y + 14 + b, 0x34191f);
    }, { out: 0x180c18, rimT: [0xc8e8ff, 0.5] });
  };
  // 위에서 비스듬히 본 장의사 (걷기 4방향 느낌: 조준 방향에 따라 앞뒤와 좌우가 바뀐다)
  ME.drawUndertakerTop = function (fb, X, Y, aim, walk, t) {
    const x = Math.round(X / 2), y = Math.round(Y / 2) + 5, up = Math.sin(aim) < -0.35, fl = Math.cos(aim) < 0 ? -1 : 1, st = walk ? Math.sin(t * 11) : 0, b = walk ? Math.round(-Math.abs(st) * 1.6) : Math.round(Math.sin(t * 1.8) * 0.5);
    fb.ell(x, y + 1, 11, 4, 0x0a0612, 0.45);
    const lx = x + Math.cos(aim) * 13, ly = y - 13 + Math.sin(aim) * 8.5;
    const lamp = () => { fb.line(x + fl * 5, y - 15 + b, lx, ly - 4, 0x7a5a42); fb.rect(lx - 2, ly - 4, 5, 1, 0x14121c).rect(lx - 3, ly - 3, 7, 7, 0xbfeeff).rect(lx - 1, ly - 2, 3, 5, 0xffffff).rect(lx - 3, ly, 7, 1, 0x6fb0cc).rect(lx - 2, ly + 4, 5, 1, 0x14121c); };
    if (up) lamp();
    ME.sprite(fb, f => {
      f.rect(x - 4, y - 5 + (st > 0 ? -1 : 0), 3, 6, 0x0b0d18); f.rect(x + 2, y - 5 + (st < 0 ? -1 : 0), 3, 6, 0x0b0d18);
      f.poly([[x - 6, y - 20 + b], [x + 7, y - 20 + b], [x + 9, y - 3], [x - 8, y - 3]], 0x1f2540); f.poly([[x + (fl > 0 ? 1 : -6), y - 20 + b], [x + (fl > 0 ? 7 : 0), y - 20 + b], [x + (fl > 0 ? 9 : 0), y - 3], [x + (fl > 0 ? 1 : -8), y - 3]], 0x303a5c);
      f.rect(x - 7, y - 12 + b, 15, 2, 0xd8d0c0); if (!up) { f.poly([[x - 2, y - 20 + b], [x + 4, y - 20 + b], [x + 1, y - 15 + b]], 0xe6e2da); f.line(x + 1, y - 10 + b, x + 1, y - 3, 0x12162a); } else f.poly([[x - 1, y - 12 + b], [x + 3, y - 12 + b], [x + 4, y - 5], [x, y - 5]], 0xd8d0c0);
      f.cap(x + fl * 5, y - 18 + b, 2.4, x + fl * 6, y - 14 + b, 2, 0x303a5c);
      f.ell(x + 0.5, y - 24 + b, 4.5, 5, up ? 0x2a2434 : 0xd8b49a); if (!up) { f.rect(x - 4, y - 28 + b, 9, 4, 0x3a2c38); f.px(x - 1 + fl, y - 24 + b, 0x9ff2ff); f.px(x + 2 + fl, y - 24 + b, 0x9ff2ff); }
      f.ell(x + 0.5, y - 28 + b, 11, 4.2, 0x10142a); f.ell(x + 0.5, y - 29 + b, 9.5, 3, 0x232a48); f.rect(x - 4, y - 36 + b, 9, 8, 0x10142a); f.ell(x + 0.5, y - 36 + b, 4.5, 1.8, 0x303a5c); f.rect(x - 4, y - 31 + b, 9, 1, 0x8a93ad);
    }, { out: 0x06060e, rimL: fl < 0 ? [0x7fe6ff, 0.6] : [0x8a7ac0, 0.35], rimR: fl > 0 ? [0x7fe6ff, 0.6] : [0x8a7ac0, 0.35] });
    if (!up) lamp();
    return { x: lx, y: ly };
  };
})();
