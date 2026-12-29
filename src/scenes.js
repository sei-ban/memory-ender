// 기억 장면 5개와 엔딩의 방. 모두 눈높이 시점의 도트 그림이고, 방 안의 빛(TV, 스탠드, 창밖)으로 감정을 구분한다
(function () {
  const PW = ME.PW, PH = ME.PH, hs = ME.hash;
  const L = new ME.Lights();
  const OUT = 0x100814;

  // ---------- TV 속 영화: 노을 갈대밭을 달리는 기사 (추격 배경을 그대로 줄여서 쓴다) ----------
  const mini = new ME.FB();
  function movie(fb, x, y, w, h, t) {
    ME.drawSunset(mini, { scroll: 1400 + t * 260, t, wind: 1.5 });
    ME.drawKnight(mini, 520 + Math.sin(t * 0.9) * 40, ME.GROUND + 4, 1.7, { ph: t * 11, run: 1, t });
    const kx = PW / w, ky = 230 / h;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fb.d[(y + j) * fb.w + x + i] = mini.d[(Math.floor(j * ky + 18) * PW + Math.floor(i * kx)) | 0];
    for (let j = Math.floor(t * 30) % 3; j < h; j += 3) fb.rect(x, y + j, w, 1, 0x000000, 0.14);
    fb.rect(x, y + ((t * 34) % h), w, 2, 0xffffff, 0.1);
  }

  // ---------- 사람 (눈높이, 옆모습). k: 배율 ----------
  // o: { flip, t, hold(손에 든 통지서), head(고개 기울기), rims }
  const he = (p, o) => {
    const b = Math.sin(o.t * 1.5) * 0.5, h = o.head || 0;
    p.cap(-5, -64, 7, -7, -34, 5.4, 0x23283e); p.cap(-7, -34, 5.2, -7, -5, 4, 0x23283e); p.cap(5, -64, 7, 6, -34, 5.4, 0x313854); p.cap(6, -34, 5.2, 6, -5, 4, 0x313854);
    p.line(5, -58, 6, -10, 0x444d70); p.poly([[-12, -4], [-1, -4], [0, 0], [-13, 0]], 0x3a2c34); p.poly([[2, -4], [12, -4], [15, 0], [1, 0]], 0x4c3a42);
    p.cap(-7, -94 + b, 4.6, -12, -76, 4, 0x3d455c); p.cap(-12, -76, 3.8, -8, -60, 3.2, 0x3d455c);
    p.cap(-1, -66, 10, 0, -92 + b, 11, 0x4a546e); p.cap(3, -67, 7, 3, -92 + b, 8, 0x5f6b88); p.poly([[4, -101 + b], [10, -99 + b], [9, -66], [5, -66]], 0xcfc8c4); p.poly([[7, -101 + b], [11, -98 + b], [11, -66], [9, -66]], 0x74809e);
    p.line(-10, -62, 11, -62, 0x353d54); for (let i = 0; i < 4; i++) p.px(9, -90 + i * 8 + b, 0xe8e0d8);
    p.cap(-2, -94 + b, 5.4, -4, -76 + b, 4.6, 0x6a7694); p.cap(-4, -76 + b, 4.4, 2, -60 + b, 3.6, 0x6a7694); p.cap(-4, -92 + b, 2.6, -6, -77 + b, 2.2, 0x8390ae); p.ell(3, -57 + b, 3.6, 4, 0xe0ae8e); p.line(1, -56 + b, 5, -55 + b, 0xb57e6c);
    p.cap(1, -102 + b, 4.4, 2 + h, -108 + b, 4.4, 0xb57e6c);
    const x = 2 + h, y = -116 + b + Math.abs(h) * 0.3;
    p.ell(x, y, 9.4, 10.6, 0xe0ae8e); p.poly([[x + 7, y - 3], [x + 11.5, y + 2], [x + 8, y + 4]], 0xe0ae8e); p.ell(x - 2, y + 4, 7, 6.4, 0xc99278); p.ell(x + 3, y + 2, 6.4, 7, 0xe0ae8e);
    p.poly([[x - 11, y + 5], [x - 12, y - 5], [x - 7, y - 13], [x + 3, y - 14], [x + 10, y - 9], [x + 11, y - 3], [x + 5, y - 6], [x + 1, y - 5], [x - 1, y + 1], [x - 5, y + 1], [x - 6, y + 8]], 0x33242e);
    p.poly([[x - 7, y - 10], [x + 1, y - 13], [x + 6, y - 10], [x - 2, y - 8]], 0x5c4450); p.ell(x - 3.5, y + 2, 2, 2.8, 0xd09a80);
    p.line(x + 4, y - 3, x + 8, y - 2, 0x33242e); p.rect(x + 5, y, 2.4, 3, 0x2a1c26); p.line(x + 5, y + 7, x + 8, y + 7, 0x96584e);
  };
  const she = (p, o) => {
    const b = Math.sin(o.t * 1.4 + 1) * 0.5, h = o.head || 0;
    p.cap(-3, -20, 3.4, -4, -5, 2.8, 0xc99278); p.cap(4, -20, 3.4, 4, -5, 2.8, 0xe0ae8e); p.poly([[-9, -4], [0, -4], [2, 0], [-10, 0]], 0x5a3040); p.poly([[0, -4], [9, -4], [12, 0], [-1, 0]], 0x743e50);
    p.poly([[-9, -66], [9, -66], [14, -16], [5, -13], [-4, -15], [-13, -14]], 0x3a3a62); p.poly([[1, -66], [9, -66], [14, -16], [5, -13]], 0x4c4e80); p.line(-3, -60, -6, -17, 0x2a2a4c); p.line(4, -60, 7, -16, 0x6468a0);
    p.cap(0, -66, 8.6, 0, -88 + b, 9.4, 0x9a5474); p.cap(3, -67, 6, 3, -88 + b, 6.6, 0xb86e8c); p.poly([[4, -98 + b], [9, -95 + b], [8, -62], [4, -62]], 0xf0e6dc); p.line(-8, -61, 9, -61, 0x7a3e5c);
    const x = 1 + h, y = -110 + b;
    p.cap(1, -97 + b, 3.8, x, -102 + b, 3.8, 0xc99278);
    p.poly([[x - 3, y - 11], [x - 10, y - 6], [x - 13, y + 8], [x - 14, y + 28], [x - 10, y + 42], [x - 4, y + 38], [x - 1, y + 14]], 0x4a2a30);   // 등 뒤로 내려온 머리
    p.line(x - 9, y + 4, x - 11, y + 34, 0x6e4448); p.line(x - 6, y + 10, x - 7, y + 36, 0x341a20);
    if (o.hold) { p.cap(-1, -90 + b, 4.6, 8, -78 + b, 4, 0xb86e8c); p.cap(8, -78 + b, 3.8, 20, -80 + b, 3, 0xc87e9a); p.ell(22, -80 + b, 3, 2.8, 0xe0ae8e); p.poly([[22, -92 + b], [35, -90 + b], [34, -72 + b], [21, -74 + b]], 0xf4ece0); for (let i = 0; i < 4; i++) p.line(24, -88 + i * 3 + b, 32, -87 + i * 3 + b, 0xa8a0a8); p.ell(31, -76 + b, 2, 2, 0xd04848); }
    else { p.cap(-1, -90 + b, 4.6, -3, -74 + b, 4, 0xb86e8c); p.cap(-3, -74 + b, 3.8, 2, -60 + b, 3, 0xb86e8c); p.ell(3, -57 + b, 3, 3.4, 0xe0ae8e); }
    p.ell(x, y, 8.8, 10, 0xe8b898); p.poly([[x + 6, y - 2], [x + 10.4, y + 2], [x + 7, y + 4]], 0xe8b898); p.ell(x - 2, y + 4, 6, 5.6, 0xd09a80); p.ell(x + 3, y + 2, 5.6, 6.6, 0xe8b898);
    p.poly([[x - 10, y + 12], [x - 11, y - 4], [x - 6, y - 12], [x + 3, y - 13], [x + 9, y - 8], [x + 9, y - 3], [x + 4, y - 7], [x + 1, y - 2], [x - 1, y + 9], [x - 5, y + 16]], 0x4a2a30); p.poly([[x - 6, y - 9], [x + 1, y - 12], [x + 5, y - 9], [x - 2, y - 7]], 0x8a5a54);
    p.line(x + 4, y - 3, x + 7, y - 4, 0x4a2a30); p.rect(x + 4.6, y - 0.5, 2.4, 3, 0x2a1c26); p.px(x + 8, y + 3, 0xe08a88); p.line(x + 5, y + 6.6, x + 7, y + 6.4, 0xb85a5c);
  };
  // 뒤에서 본 사람: 소파에 앉은 두 사람
  const backHe = (f, x, y, lean, t) => {
    const b = Math.sin(t * 1.3) * 0.5; f.cap(x - 15, y + 25, 8, x + 15, y + 25, 8, 0x4a546e); f.rect(x - 23, y + 25, 47, 24, 0x4a546e); f.cap(x - 12, y + 22, 4, x + 12, y + 22, 4, 0x6a7694); f.line(x - 16, y + 28, x - 14, y + 44, 0x3a4258); f.line(x + 17, y + 28, x + 15, y + 44, 0x3a4258);
    f.cap(x + lean * 0.4, y + 10, 5, x, y + 19, 6, 0xb57e6c); const hx = x + lean, hy = y + b; f.ell(hx - 11.5, hy + 2, 2.6, 4, 0xe0ae8e); f.ell(hx + 11.5, hy + 2, 2.6, 4, 0xe0ae8e);
    f.ell(hx, hy - 1, 11.6, 13, 0x33242e); f.poly([[hx - 11, hy + 1], [hx + 11, hy + 1], [hx + 7, hy + 13], [hx, hy + 11], [hx - 7, hy + 13]], 0x33242e); f.poly([[hx - 7, hy - 9], [hx + 1, hy - 12], [hx + 7, hy - 8], [hx, hy - 7]], 0x5c4450); f.line(hx - 2, hy - 6, hx - 5, hy + 6, 0x221620); f.line(hx + 3, hy - 5, hx + 5, hy + 6, 0x4a3640);
  };
  const backShe = (f, x, y, lean, t, laugh) => {
    const b = laugh ? Math.abs(Math.sin(t * 6)) * -1.2 : Math.sin(t * 1.2) * 0.5; f.cap(x - 12, y + 26 + b, 7, x + 12, y + 26 + b, 7, 0xb06a86); f.rect(x - 19, y + 26 + b, 39, 24, 0xb06a86); f.cap(x - 10, y + 23 + b, 3, x + 10, y + 23 + b, 3, 0xd08aa4);
    const hx = x + lean, hy = y + 2 + b; f.ell(hx, hy - 1, 12, 13, 0x4a2a30); f.poly([[hx - 12, hy - 1], [hx + 12, hy - 1], [hx + 13 - lean * 0.3, hy + 24], [hx + 7 - lean * 0.4, hy + 31], [hx - 1 - lean * 0.4, hy + 28], [hx - 9 - lean * 0.4, hy + 31], [hx - 14 - lean * 0.3, hy + 23]], 0x4a2a30);
    f.poly([[hx - 7, hy - 9], [hx + 1, hy - 12], [hx + 7, hy - 8], [hx, hy - 7]], 0x9a6a60); [[-8, 0x6e4448], [-3, 0x341a20], [2, 0x6e4448], [7, 0x341a20]].forEach(([d, c]) => f.line(hx + d, hy - 3, hx + d * 1.15 - lean * 0.3, hy + 26, c));
  };

  // ---------- 거실: 소파 뒤에서 TV를 보는 구도 ----------
  const lampOn = (f, on) => { f.rect(411, 128, 3, 76, 0x3a2c38).rect(411, 128, 1, 76, 0x7a6a72).rect(402, 203, 21, 3, 0x3a2c38); f.poly([[395, 128], [430, 128], [421, 104], [404, 104]], on ? 0xffd890 : 0x6a5a5c); f.rect(395, 126, 35, 2, on ? 0xffb050 : 0x4a3c42); if (on) f.poly([[404, 124], [421, 124], [418, 106], [407, 106]], 0xfff4d0); };
  const wallBase = {};
  function living(fb, t, o) {
    const key = o.ruin ? 'r' : 'n';
    if (!wallBase[key]) {
      const f = wallBase[key] = new ME.FB();
      f.rect(0, 0, PW, 206, 0x8a7468); for (let x = 0; x < PW; x += 20) { f.rect(x, 0, 10, 206, 0x947e70); for (let y = 6; y < 200; y += 18) { f.px(x + 15, y, 0xb89a84).px(x + 14, y + 1, 0xb89a84).px(x + 16, y + 1, 0xb89a84).px(x + 15, y + 2, 0xb89a84); } }
      f.rect(0, 0, PW, 5, 0xc8b8a8).rect(0, 5, PW, 1, 0x5a4644); f.rect(0, 194, PW, 12, 0xb8a494).rect(0, 194, PW, 1, 0xe0d0bc).rect(0, 204, PW, 2, 0x4a3434);
      for (let y = 206, r = 0; y < PH; y += 6 + r * 2, r++) { f.rect(0, y, PW, 8 + r * 2, [0x80543e, 0x744a38][r % 2]).rect(0, y, PW, 1, 0xa87454); for (let i = 0; i < 8; i++) f.rect((hs(i + r * 9) * PW) | 0, y, 1, 8 + r * 2, 0x4a2c28); }
      // TV장
      f.rect(140, 166, 200, 40, 0x7a4c3c).rect(140, 166, 200, 2, 0xb07c58).rect(145, 173, 60, 26, 0x5e382e).rect(275, 173, 60, 26, 0x5e382e).rect(211, 173, 58, 26, 0x2c1a20); f.rect(199, 184, 2, 5, 0xe0b070).rect(279, 184, 2, 5, 0xe0b070);
      for (let i = 0, x = 213; x < 264; i++) { const w = 3 + Math.floor(hs(i + 3) * 3); f.rect(x, 181 + hs(i) * 3, w, 18, [0xb84a4a, 0x4a72a8, 0xe0b04a, 0x5a9a6a, 0xe0d4bc][Math.floor(hs(i * 5) * 5)]); x += w + 1; }
      // 액자들 (둘의 사진)
      [[356, 44, 26, 20, 0], [386, 56, 16, 20, 1], [360, 70, 18, 14, 2]].forEach(([x, y, w, h, i]) => { if (o.ruin && i === 1) { f.rect(x, y, w, h, 0x9e887a).rect(x + 7, y, 1, 2, 0x3a2a2a); return; } f.rect(x + 1, y + 2, w, h, 0x5a4644).rect(x, y, w, h, 0x4a2e2a).rect(x + 2, y + 2, w - 4, h - 4, [0xe8b080, 0xb8d0dc, 0xd89aa0][i]); if (!i) { f.ell(x + 10, y + 10, 3, 3, 0x33242e); f.ell(x + 16, y + 11, 3, 3, 0x4a2a30); f.rect(x + 6, y + 13, 7, 5, 0x5f6b88).rect(x + 13, y + 14, 7, 4, 0xb86e8c); } });
      // 화분
      f.poly([[96, 186], [116, 186], [113, 205], [99, 205]], 0xc07050); f.rect(94, 184, 24, 3, 0xe09070);
      if (!o.ruin) for (let i = 0; i < 17; i++) { const a = -Math.PI * (0.08 + i / 17 * 0.84), r = 20 + hs(i) * 18, x = 106 + Math.cos(a) * r * 0.8, y = 184 + Math.sin(a) * r * 1.25; f.line(106, 184, x, y, 0x3a6a4a); f.cap(106 + (x - 106) * 0.55, 184 + (y - 184) * 0.6, 2, x, y, 4.4, [0x3f8a58, 0x4f9e66, 0x76c080][i % 3]); }
      else { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + i / 7 * 0.75), x = 106 + Math.cos(a) * 22, y = 180 + Math.sin(a) * 10; f.line(106, 184, 106 + (x - 106) * 0.5, y - 10, 0x6a5a3a); f.line(106 + (x - 106) * 0.5, y - 10, x, y + 6, 0x6a5a3a); f.cap(x, y + 4, 2, x + 1, y + 10, 1.4, 0x8a7444); } for (let i = 0; i < 6; i++) f.rect(88 + hs(i) * 40, 203 + hs(i + 3) * 8, 4, 2, 0x8a7444); }
    }
    fb.copy(wallBase[key]);
    // 창문
    if (!o.ruin) { ME.drawCity(fb, 28, 40, 78, 96, t, 3); ME.drawRain(fb, 28, 40, 78, 96, t, 26, 0.35); }
    fb.rect(24, 36, 86, 4, 0xe0d0bc).rect(24, 136, 86, 5, 0xe0d0bc).rect(24, 36, 4, 104, 0xe0d0bc).rect(106, 36, 4, 104, 0xe0d0bc); if (!o.ruin) fb.rect(65, 40, 3, 96, 0xe0d0bc).rect(28, 84, 78, 3, 0xe0d0bc);
    if (o.ruin) { for (let i = 0; i < 13; i++) fb.rect(22 + i * 7, 32, 7, 118 + (i % 3) * 2, i % 2 ? 0x5a4a5e : 0x6e5c70).rect(22 + i * 7, 32, 1, 118, 0x443648); fb.rect(18, 30, 100, 3, 0x3a2c38); fb.rect(66, 34, 1, 112, 0x9ab0e0); }
    else { [[14, 1], [104, -1]].forEach(([x, d]) => { for (let i = 0; i < 4; i++) fb.rect(x + i * 5, 32, 5, 116 - i * 2, i % 2 ? 0xa86a70 : 0xc08482); }); fb.rect(10, 30, 116, 3, 0x5a3a3a); }
    lampOn(fb, o.lamp);
    // TV
    fb.rect(158, 44, 164, 100, 0x101018).rect(158, 44, 164, 1, 0x4a4c62).rect(226, 144, 28, 6, 0x1c1c28).rect(206, 160, 68, 6, 0x1c1c28).rect(230, 148, 20, 14, 0x14141e);
    if (o.tv) movie(fb, 162, 48, 156, 90, t); else { fb.rect(162, 48, 156, 90, 0x1c1e2c); fb.poly([[172, 48], [206, 48], [176, 138], [162, 138], [162, 78]], 0x262a3c); fb.rect(312, 141, 3, 1, 0xe04848); }
  }
  function sofaBack(f, ruin) {
    const c = ruin ? [0x46507a, 0x5a6694, 0x323a5c] : [0x4a5c92, 0x6880bc, 0x34426e];
    [[112, 178], [241, 178]].forEach(([x, y]) => { f.cap(x + 8, y + 6, 6, x + 119, y + 6, 6, c[1]); f.rect(x + 2, y + 6, 125, 50, c[0]); f.cap(x + 12, y + 4, 2, x + 112, y + 4, 2, ME.mix(c[1], 0xffffff, 0.25)); f.line(x + 2, y + 34, x + 126, y + 34, c[2]); for (let i = 0; i < 5; i++) f.px(x + 22 + i * 21, y + 20, c[2]).px(x + 21 + i * 21, y + 19, c[2]).px(x + 23 + i * 21, y + 19, c[2]); });
    f.rect(236, 184, 8, 30, c[0]); f.rect(106, 212, 268, 58, c[0]).rect(106, 212, 268, 1, c[2]); [[94, 1], [362, 0]].forEach(([x]) => { f.cap(x + 12, 190, 12, x + 12, 270, 12, c[1]); f.cap(x + 12, 194, 8, x + 12, 270, 8, c[0]); }); f.rect(240, 184, 1, 30, c[2]);
  }

  const S = {};
  // 1. 매일 밤, 같은 소파에서 같은 기사를 응원했다: 따뜻한 빛, 기댄 두 사람
  S.sofa = (fb, t) => {
    living(fb, t, { tv: true, lamp: true });
    const fl = 1 + Math.sin(t * 7) * 0.05 + Math.sin(t * 17) * 0.04;
    L.clear(0.34, 0.27, 0.42).point(412, 118, 190, 0xffb060, 1.25).point(240, 95, 250, 0xff9a80, 1.0 * fl).point(66, 90, 110, 0x7080ff, 0.55); L.apply(fb);
    movie(fb, 162, 48, 156, 90, t); fb.glow(240, 93, 130, 0xff7a50, 0.13 * fl, 6); fb.glow(412, 116, 56, 0xffb050, 0.32, 6); lampOn(fb, true);
    const sp = { out: OUT, rimT: [0xffc890, 0.8], rimR: [0xffb060, 0.55], rimL: [0xff9a80, 0.45] };
    ME.sprite(fb, f => backHe(f, 200, 159, 4, t), sp); ME.sprite(fb, f => backShe(f, 280, 158, -7, t, true), sp);
    ME.sprite(fb, f => { f.poly([[228, 174], [254, 174], [250, 190], [232, 190]], 0xd84848); f.rect(236, 174, 3, 16, 0xf4ece0); f.rect(245, 174, 3, 16, 0xf4ece0); for (let i = 0; i < 12; i++) f.ell(230 + i * 2, 172 - (i % 3) * 2, 3, 2.4, i % 2 ? 0xfff0c8 : 0xf0d090); }, { out: OUT });
    ME.sprite(fb, f => sofaBack(f), { rimT: [0xffa878, 0.6] });
    fb.rect(0, 214, PW, 56, 0x120818, 0.35);
    for (let i = 0; i < 5; i++) { const p = (t * 0.6 + i * 0.2) % 1; fb.px(300 + i * 7 + Math.sin(t * 3 + i) * 3, 150 - p * 26, 0xffe6a0, 1 - p); }
  };
  // 2. 처음으로 TV를 끄고 싸웠다: 꺼진 화면, 갈라진 빛
  S.fight = (fb, t) => {
    living(fb, t, { tv: false, lamp: true });
    const P = Math.sin(t * 2.2) * 0.04;
    L.clear(0.2, 0.17, 0.3).point(418, 116, 210, 0xffa050, 1.35 + P).point(66, 90, 190, 0x5a78ff, 0.95).point(240, 215, 90, 0xff4a40, 0.35 + P); L.apply(fb);
    fb.glow(412, 116, 56, 0xffa040, 0.32, 6); lampOn(fb, true);
    ME.sprite(fb, f => { f.rect(196, 208, 92, 5, 0x8a5a44); f.rect(196, 208, 92, 1, 0xc08a64); f.rect(202, 213, 5, 22, 0x5e382e); f.rect(277, 213, 5, 22, 0x5e382e); f.poly([[226, 202], [250, 201], [254, 208], [224, 208]], 0xf4ece0); f.line(230, 204, 244, 203, 0xa8a0a8); f.line(229, 206, 240, 205, 0xa8a0a8); f.ell(247, 205, 2.6, 2, 0xd04848); }, { out: OUT });
    const shake = Math.sin(Math.min(t, 6) * 5) * (t > 1 ? 1.6 : 0);
    ME.sprite(fb, f => he(new ME.Pen(f, 140, 252, 1.12), { t, head: shake }), { out: OUT, rimL: [0x7a96ff, 0.8], rimR: [0xffa860, 0.55], low: [0x100818, 0.3] });
    ME.sprite(fb, f => she(new ME.Pen(f, 342, 252, 1.12, 0, true), { t, head: 1.5, hold: true }), { out: OUT, rimR: [0xffb060, 0.9], rimL: [0xffc890, 0.35], low: [0x100818, 0.3] });
    fb.grade({ mul: [1, 0.92, 0.95] });
  };
  // 3. 그녀의 기억에서 나는 사라졌다: 희고 차가운 시설, 빛으로 흩어지는 그녀
  const hall = {};
  S.forget = (fb, t) => {
    if (!hall.f) {
      const f = hall.f = new ME.FB();
      f.grad(0, 0, PW, 206, [[0, 0x8fa4bc], [0.5, 0xc4d4e2], [1, 0xe6eef4]], 9);
      [[0, 60], [420, 480]].forEach(([a, b], s) => { for (let i = 0; i < 5; i++) { const x = s ? 480 - i * 24 : i * 24, w = 19; f.rect(s ? x - w : x, 14 + i * 9, w, 192 - i * 9 - i * 5, 0xaabccc).rect(s ? x - w : x + w - 2, 14 + i * 9, 2, 192 - i * 14, 0x8a9eb4).rect(s ? x - w + 4 : x + 4, 60 + i * 5, 10, 60 - i * 4, 0xd8e6f0); } });
      f.poly([[200, 206], [280, 206], [272, 92], [208, 92]], 0xf6fbff); f.rect(207, 90, 66, 3, 0x9ab0c4);
      for (let i = 0; i < 4; i++) { const y = 206 + i * i * 6 + i * 4; f.rect(0, y, PW, PH - y, [0xbccbd8, 0xb0c0d0, 0xa4b6c8, 0x98abc0][i]).rect(0, y, PW, 1, 0x8a9eb4); } for (let i = -6; i <= 6; i++) f.line(240 + i * 26, 206, 240 + i * 78, 270, 0x8a9eb4);
      [90, 240, 390].forEach(x => { f.rect(x - 34, 8, 68, 5, 0x6e8298).rect(x - 32, 13, 64, 3, 0xffffff); for (let i = 0; i < 90; i++) f.rect(x - 32 - i * 0.36, 16 + i * 2, 64 + i * 0.72, 2, 0xffffff, 0.22 * (1 - i / 100)); });
      // 천장에 매달린 조등들 (장례 시설)
      for (let i = 0; i < 9; i++) { const x = 40 + i * 50, y = 32 + (i % 2) * 14; f.rect(x, 0, 1, y, 0x6e8298).rect(x - 4, y, 9, 1, 0x2a3448).rect(x - 5, y + 1, 11, 13, 0xe8fbff).rect(x - 3, y + 3, 7, 9, 0xffffff).rect(x - 5, y + 5, 11, 1, 0x9ec8dc).rect(x - 5, y + 10, 11, 1, 0x9ec8dc).rect(x - 4, y + 14, 9, 1, 0x2a3448); }
    }
    fb.copy(hall.f);
    for (let i = 0; i < 9; i++) fb.glow(40 + i * 50, 39 + (i % 2) * 14, 18, 0x6ad0f0, 0.25 + Math.sin(t * 3 + i) * 0.08, 4);
    const k = Math.min(1, t / 3.8);
    const refl = (fn, x, a) => { const T = new ME.FB(); ME.sprite(T, fn, {}); for (let y = 0; y < 26; y++) for (let i = x - 40; i < x + 40; i++) { const p = T.d[(236 - y * 2) * PW + i]; if (p && (y + i) % 2) fb.px(i, 240 + y, 0x5a6c84, a * (1 - y / 26)); } };
    refl(f => he(new ME.Pen(f, 160, 240, 0.95), { t: 0 }), 160, 0.5);
    ME.sprite(fb, f => he(new ME.Pen(f, 160, 240, 0.95), { t, head: 1 + k * 2 }), { out: 0x2a3448, rimT: [0xffffff, 0.9], rimR: [0xffffff, 0.75], low: [0x2a3448, 0.3] });
    ME.sprite(fb, f => she(new ME.Pen(f, 308, 240, 0.95, 0, false), { t, head: 0 }), { out: k < 0.5 ? 0x4a5468 : null, rimT: [0xffffff, 0.9], rimR: [0xffffff, 0.9], rimL: [0xffffff, 0.5], dis: Math.max(0, k * 1.05 - 0.05), flash: [0xffffff, 0.15 + k * 0.6] });
    for (let i = 0; i < 130; i++) { const st = hs(i) * 3.2; if (t < st) continue; const q = (t - st) / 2.6; if (q > 1) continue; const x = 296 + hs(i + 5) * 30 + (q * q) * (30 + hs(i + 7) * 90), y = 236 - hs(i + 11) * 110 - q * 46 + Math.sin(q * 6 + i) * 4; fb.rect(x, y, i % 3 ? 2 : 1, i % 3 ? 2 : 1, i % 4 ? 0xffffff : [0xb86e8c, 0x4a2a30, 0xe8b898][i % 3], 1 - q); }
  };
  // 4. 나는 지울 수 없었다: 같은 구도, 혼자 남은 방
  S.alone = (fb, t) => {
    living(fb, t, { tv: true, lamp: false, ruin: true });
    const fl = 1 + Math.sin(t * 9) * 0.07 + Math.sin(t * 23) * 0.06;
    L.clear(0.13, 0.13, 0.24).point(240, 100, 250, 0x8ab0ff, 1.15 * fl).point(66, 90, 60, 0x5a78ff, 0.3); L.apply(fb);
    movie(fb, 162, 48, 156, 90, t); for (let y = 48; y < 138; y++) for (let x = 162; x < 318; x++) if (ME.bayer(x, y) < 0.3) fb.px(x, y, 0x2a4a8a, 0.4);
    if (Math.sin(t * 2.3) > 0.9) for (let i = 0; i < 4; i++) fb.rect(162, 48 + Math.random() * 86, 156, 2, 0x9ad0ff, 0.5);
    fb.glow(240, 93, 125, 0x4a80ff, 0.16 * fl, 6);
    const sp = { out: 0x0a0612, rimT: [0xa8c8ff, 0.85], rimR: [0x7aa0ff, 0.5], rimL: [0x7aa0ff, 0.4] }, dim = (c) => ME.mix(c, 0x1a1c38, 0.5);
    // 쌓인 상자와 옷가지, 빈 병
    ME.sprite(fb, f => { [[392, 176, 52, 30], [398, 152, 42, 24], [388, 206, 60, 22]].forEach(([x, y, w, h], i) => { f.rect(x, y, w, h, dim([0x9a7050, 0xa87c58, 0x8a6246][i])); f.rect(x + w / 2 - 3, y, 6, h, dim(0xc8a478)); f.rect(x, y + h - 1, w, 1, 0x1a1020); }); for (let i = 0; i < 6; i++) { const x = 132 + i * 7 + (i > 2 ? 166 : 0), h = 15 + hs(i) * 5; f.rect(x, 166 - h, 5, h, dim(0x3f8a58)); f.rect(x + 1, 166 - h - 5, 3, 5, dim(0x3f8a58)); f.rect(x + 1, 166 - h + 5, 3, 4, dim(0xe8e2d2)); } }, sp);
    ME.sprite(fb, f => backHe(f, 200, 163, -2, t * 0.7), sp);
    ME.sprite(fb, f => sofaBack(f, true), { rimT: [0x8ab0ff, 0.6], low: [0x0a0612, 0.3], flash: [0x141830, 0.35] });
    // 그녀의 자리: 구겨진 담요와 옷 무더기
    ME.sprite(fb, f => { f.poly([[256, 184], [270, 170], [290, 173], [306, 164], [330, 170], [350, 184], [352, 214], [318, 208], [290, 218], [262, 208]], dim(0x9a7a8a)); f.poly([[270, 172], [290, 175], [306, 167], [300, 190], [276, 196]], dim(0xc09aa8)); f.line(286, 176, 280, 208, dim(0x6a4a5c)); f.line(316, 170, 322, 204, dim(0x6a4a5c)); f.poly([[312, 170], [334, 172], [346, 186], [320, 184]], dim(0x5f6b88)); }, sp);
    ME.sprite(fb, f => { for (let i = 0; i < 17; i++) { const x = 8 + i * 29 + hs(i) * 14, y = 222 + hs(i + 40) * 14, k = i % 4; if (x > 100 && x < 370) continue; if (k === 0) { f.poly([[x, y], [x + 20, y], [x + 17, y + 11], [x + 3, y + 11]], dim(0xf0e8d8)); f.rect(x + 2, y + 4, 16, 2, dim(0xd04848)); } else if (k === 1) { f.cap(x, y + 8, 3, x + 13, y + 8, 3, dim(0x3f8a58)); f.cap(x + 15, y + 8, 1.4, x + 20, y + 8, 1.4, dim(0x3f8a58)); } else if (k === 2) { f.rect(x, y + 4, 20, 10, dim(0xf4ece0)); f.rect(x + 14, y + 6, 4, 4, dim(0xe05050)); f.line(x + 2, y + 7, x + 11, y + 7, dim(0xa8a0a8)); } else { f.rect(x, y + 3, 9, 9, dim(0xe8e2d2)); f.rect(x + 1, y + 3, 7, 1, dim(0x4a2418)); } } }, sp);
  };
  // 5. 거리에서 그녀를 봤다: 비 오는 네온 거리, 겹쳐 보이는 소파의 밤
  const ghost = new ME.FB();
  S.street = (fb, t) => {
    ME.drawCity(fb, 0, 0, PW, 196, t, 11);
    fb.rect(0, 190, PW, 80, 0x1a1a38); for (let i = 0; i < 5; i++) fb.rect(0, 196 + i * i * 4, PW, 1, 0x2c2c54);
    // 가게들: 간판과 진열창
    [[0, 92, 104, 0xff4fa3], [104, 110, 88, 0x3fd2ff], [368, 100, 112, 0xffa040]].forEach(([x, y, w, c], i) => { fb.rect(x, y, w, 190 - y, 0x14142c).rect(x, y, w, 2, 0x34345e); fb.rect(x + 8, y + 8, w - 16, 14, 0x0c0c1e).box(x + 8, y + 8, w - 16, 14, c); for (let k = 0; k < (w - 30) / 10; k++) { const X = x + 14 + k * 10; fb.rect(X, y + 11, 6, 1, c).rect(X + (k % 2 ? 5 : 0), y + 11, 1, 8, c).rect(X, y + 15 + (k % 3), 6, 1, c); } fb.rect(x + 8, y + 30, w - 16, 52, ME.mix(c, 0x1a1a30, 0.55)).rect(x + w / 2, y + 30, 2, 52, 0x14142c); for (let k = 0; k < 7; k++) fb.rect(x + 12 + hs(k + i * 9) * (w - 30), y + 58 + hs(k) * 8, 6, 16 + hs(k + 2) * 8, ME.mix(c, 0x0c0c1e, 0.75)); fb.glow(x + w / 2, y + 15, 70, c, 0.26, 6); });
    fb.rect(232, 40, 3, 150, 0x0c0c1c).rect(214, 40, 21, 2, 0x0c0c1c).rect(210, 42, 12, 3, 0xfff0c8); fb.glow(216, 46, 40, 0xffd890, 0.4, 6); fb.add = true; fb.poly([[212, 46], [222, 46], [264, 214], [168, 214]], 0xffd890, 0.07); fb.add = false;
    // 젖은 길에 비친 불빛
    for (let y = 194; y < PH; y++) for (let x = 0; x < PW; x++) { const c = x < 104 ? 0xff4fa3 : x < 192 ? 0x3fd2ff : x > 368 ? 0xffa040 : 0xffd890, w = Math.sin(y * 0.9 + t * 3 + Math.sin(x * 0.21) * 2); if (w > 0.45 && ME.bayer(x, y) < 0.55 - (y - 194) / 150) fb.px(x, y, c, 0.3); }
    // 우산을 쓴 행인들 (검은 실루엣)
    for (let i = 0; i < 6; i++) { const d = i % 2 ? -1 : 1, x = ((hs(i) * 560 + d * t * (13 + hs(i + 3) * 10)) % 560 + 560) % 560 - 40, k = 0.62 + hs(i + 7) * 0.16, y = 222 + hs(i + 2) * 10; ME.sprite(fb, f => { const p = new ME.Pen(f, x, y, k, 0, d < 0), s = Math.sin(t * 5 + i) * 9; p.cap(0, -56, 6, s, -2, 4, 0x0a0a1a); p.cap(0, -56, 6, -s, -2, 4, 0x0a0a1a); p.poly([[-12, -96], [12, -96], [14, -48], [-13, -48]], 0x0e0e22); p.ell(1, -106, 8, 9, 0x0e0e22); if (i % 3) { p.poly([[-34, -118], [-24, -132], [0, -138], [24, -132], [36, -118], [18, -121], [0, -118], [-16, -121]], [0x2a1a3e, 0x1a2a48, 0x3a1a2c][i % 3]); p.line(2, -136, 6, -86, 0x3a3a5a); } }, { rimT: [0x6a6ab0, 0.7], rimL: [0xff4fa3, 0.35], rimR: [0xffa040, 0.35] }); }
    ME.drawRain(fb, 0, 0, PW, 236, t, 90, 0.28);
    // 그녀: 멀어지는 뒷모습. 혼자만 따뜻한 빛을 받는다
    fb.glow(280, 176, 74, 0xffc890, 0.26, 6);
    const st = Math.sin(t * 3.4);
    ME.sprite(fb, f => {
      f.cap(274, 236, 4, 273, 262 - Math.max(0, st) * 4, 3, 0xc99278); f.cap(286, 236, 4, 287, 262 - Math.max(0, -st) * 4, 3, 0xe0ae8e); f.rect(269, 260 - Math.max(0, st) * 4, 9, 5, 0x743e50); f.rect(283, 260 - Math.max(0, -st) * 4, 9, 5, 0x743e50);
      f.poly([[266, 204], [295, 204], [300, 242], [280, 246], [261, 242]], 0x4c4e80); f.line(280, 208, 280, 244, 0x3a3a62);
      f.cap(261, 188, 5, 258, 212, 4, 0xa86280); f.cap(300, 188, 5, 303, 212, 4, 0xa86280); backShe(f, 280, 158, 0, t, false); f.rect(263, 200, 35, 10, 0xb06a86);
    }, { out: OUT, rimT: [0xffe0b0, 0.8], rimL: [0xffc890, 0.6], rimR: [0xffd8a0, 0.8] });
    // 소파의 밤이 겹친다: 앉아 있던 뒷모습이 지금의 뒷모습과 같은 자리에 온다
    const ov = Math.min(1, Math.max(0, (t - 0.9) / 1.8));
    if (ov > 0) {
      S.sofa(ghost, t); const jit = Math.floor(t * 15);
      for (let y = 0; y < PH; y++) { const n = hs(Math.floor(y / 4) * 3.1 + jit), dx = n > 0.9 ? Math.round((n - 0.95) * 260 * ov) : 0, a = 0.44 * ov * (0.86 + 0.14 * Math.sin(t * 13)) * (y % 3 ? 1 : 0.7); for (let x = 0; x < PW; x++) { const p = ghost.d[y * PW + Math.min(PW - 1, Math.max(0, x + dx))]; fb.px(x, y, ((p & 255) << 16) | (p & 0xff00) | (p >> 16 & 255), a); } }
      for (let i = 0; i < 12 * ov; i++) fb.rect(Math.random() * PW, Math.random() * PH, 10 + Math.random() * 40, 1, i % 4 ? 0x78e6ff : 0xff4fa3, 0.7 * Math.random());
    }
  };
  ME.drawMemory = function (fb, id, t) {
    S[id](fb, t);
    // 바랜 필름: 가장자리 어둠, 긁힌 자국, 글이 놓일 아래쪽 띠
    fb.grade({ vig: 0.75, white: Math.max(0, 0.5 - t) });
    const j = Math.floor(t * 12); if (hs(j) > 0.72) { const x = hs(j + 3) * PW; fb.rect(x, 0, 1, PH, 0xffffff, 0.08); } for (let i = 0; i < 5; i++) fb.px(hs(j * 3 + i) * PW, hs(j * 5 + i) * PH, 0xffffff, 0.35);
    for (let y = 206; y < PH; y++) for (let x = 0; x < PW; x++) if (ME.bayer(x, y) < (y - 204) / 22) fb.px(x, y, 0x0a0610, 0.72);
    fb.rect(0, 0, PW, 10, 0x0a0610); 
  };

  // ---------- 주마등 조각: 추격 중 맞힐 때마다 스치는 작은 필름 한 칸 (72x44) ----------
  ME.drawFragment = function (fb, X, Y, n, t) {
    const w = 72, h = 44, c = (v) => v;
    fb.rect(X - 4, Y - 4, w + 8, h + 8, 0x14080f); for (let i = 0; i < 10; i++) fb.rect(X - 1 + i * 8, Y - 3, 3, 2, 0xffe6b8).rect(X - 1 + i * 8, Y + h + 1, 3, 2, 0xffe6b8);
    const D = 0x4a2430, M = 0x9a5a4a, B = 0xe8b078, W = 0xffe8b8, r = (x, y, a, b, k) => fb.rect(X + x, Y + y, a, b, k), e = (x, y, a, b, k) => fb.ell(X + x, Y + y, a, b, k), p = (pts, k) => fb.poly(pts.map(q => [X + q[0], Y + q[1]]), k);
    r(0, 0, w, h, B);
    if (n === 1) { r(18, 5, 36, 20, W); p([[40, 21], [44, 11], [50, 13], [47, 22]], M); e(27, 26, 6, 7, D); e(45, 27, 6, 7, D); r(39, 28, 13, 10, D); r(19, 33, 17, 11, D); r(37, 34, 17, 10, D); r(8, 36, 56, 8, M); const l = Math.sin(t * 9) > 0 ? 1 : 0; r(55, 17 - l, 3, 1, D); r(58, 13 + l, 1, 3, D); r(53, 12, 2, 2, W); }                       // 웃는 옆 사람
    else if (n === 2) { r(0, 30, w, 14, M); r(6, 16, 60, 20, D); r(10, 14, 25, 18, 0x7a4040); r(37, 14, 25, 18, 0x7a4040); r(12, 18, 21, 2, M); r(39, 18, 21, 2, M); p([[14, 32], [31, 32], [27, 25], [17, 25]], W); fb.glow(X + 22, Y + 22, 20, 0xffc060, 0.5, 5); }                                                                                               // 비어 있는 한 자리
    else if (n === 3) { r(10, 4, 52, 30, D); r(13, 7, 46, 24, W); r(17, 24, 38, 2, M); for (let i = 0; i < 4; i++) r(18 + i * 10, 11, 7, 10, i === 1 ? D : M); r(28, 22, 7, 1, D); r(30, 34, 12, 4, D); r(22, 38, 28, 2, D); if (Math.sin(t * 6) > 0) p([[30, 13], [34, 16], [30, 19]], W); }                                                                     // 다음 편 고르기
    else if (n === 4) { r(0, 0, w, h, M); p([[22, 6], [52, 9], [48, 40], [18, 37]], W); for (let i = 0; i < 5; i++) r(25 - i * 0.6, 14 + i * 4, 18 - (i % 2) * 5, 1, D); e(41, 33, 4, 4, 0xd04040); p([[0, 26], [14, 22], [24, 26], [24, 31], [12, 33], [0, 40]], D); p([[36, 8], [39, 9], [34, 26], [37, 39], [33, 39], [31, 26]], M); }                                       // 찢긴 통지서
    else { r(0, 34, w, 10, M); r(30, 6, 12, 28, W); r(29, 5, 14, 1, D); e(14, 16, 5, 6, D); r(8, 22, 12, 22, D); e(58, 16, 5, 6, D); r(54, 16, 9, 16, D); r(53, 22, 11, 22, D); r(20, 34, 32, 1, D); }                                                                                                                                             // 말없이 선 두 사람
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ME.bayer(x, y) < 0.12) fb.px(X + x, Y + y, 0x14080f, 0.35);
    const sx = (t * 60) % 90; if (sx < w) r(sx, 0, 1, h, W);
  };

  // ---------- 엔딩: 현실의 방. 처음으로 그녀를 마주 본다 (TV 쪽에서 본 구도) ----------
  // r: { look 0.5 둘러봄, -1 빈자리를 바라봄, tv 0~1 }
  ME.drawEnding = function (fb, r, t) {
    const f = fb;
    f.rect(0, 0, PW, 200, 0x7c7488); for (let x = 0; x < PW; x += 24) f.rect(x, 0, 12, 200, 0x847c90);
    f.rect(0, 0, PW, 4, 0xb8b0c0);
    // 뒤쪽 창: 새벽이 오는 도시
    ME.drawCity(f, 286, 24, 130, 84, t, 21); f.rect(286, 24, 130, 84, 0xffa890, 0.16); ME.drawRain(f, 286, 24, 130, 84, t, 16, 0.25);
    f.rect(282, 20, 138, 4, 0xd8d0d4).rect(282, 108, 138, 5, 0xd8d0d4).rect(282, 20, 4, 92, 0xd8d0d4).rect(416, 20, 4, 92, 0xd8d0d4).rect(350, 24, 3, 84, 0xd8d0d4); f.rect(276, 14, 150, 3, 0x5a3a3a); for (let i = 0; i < 3; i++) f.rect(270 + i * 5, 16, 5, 108, i % 2 ? 0xa86a70 : 0xc08482).rect(417 + i * 5, 16, 5, 108, i % 2 ? 0xa86a70 : 0xc08482);
    // 액자가 걸려 있던 자리
    f.rect(60, 34, 30, 24, 0x928a9c).rect(75, 32, 1, 2, 0x3a2a3a); f.rect(104, 46, 20, 26, 0x4a2e2a).rect(106, 48, 16, 22, 0xb8d0dc).poly([[106, 66], [113, 56], [122, 68], [122, 70], [106, 70]], 0x6a8a78);
    f.rect(0, 196, PW, 74, 0x6a4636); for (let i = 0; i < 4; i++) f.rect(0, 204 + i * i * 6, PW, 1, 0x4a2c28);
    // 소파
    const C = [0x4a5c92, 0x6880bc, 0x34426e], sofa = (g) => {
      g.cap(84, 118, 12, 396, 118, 12, C[1]); g.rect(74, 118, 332, 70, C[0]); g.rect(239, 112, 2, 60, C[2]); [[92, 122, 138, 54], [250, 122, 138, 54]].forEach(([x, y, w, h]) => { g.rect(x, y, w, h, ME.mix(C[0], C[1], 0.45)); g.rect(x, y, w, 2, ME.mix(C[1], 0xffffff, 0.25)); for (let i = 0; i < 3; i++) g.rect(x + 28 + i * 40, y + 24, 2, 2, C[2]); });
      g.rect(80, 172, 159, 26, C[1]); g.rect(241, 172, 159, 26, C[1]); g.rect(80, 172, 159, 2, 0xa8baf0); g.rect(241, 172, 159, 2, 0xa8baf0); g.rect(80, 196, 320, 26, C[0]); g.rect(80, 196, 320, 2, C[2]);
      [58, 394].forEach(x => { g.cap(x + 14, 156, 14, x + 14, 226, 14, C[0]); g.cap(x + 12, 155, 10, x + 12, 226, 10, C[1]); g.ell(x + 11, 152, 7, 5, ME.mix(C[1], 0xffffff, 0.22)); });
      g.ell(316, 176, 40, 5, C[0]); g.ell(316, 177, 30, 3, C[2]);                                                       // 눌린 자국이 남은 빈자리
    };
    ME.sprite(f, sofa, { out: 0x1a1430 });
    ME.sprite(f, g => { g.poly([[352, 136], [382, 130], [388, 164], [358, 170]], 0xe0a04a); g.poly([[352, 136], [382, 130], [383, 134], [353, 140]], 0xffd68e); g.line(362, 142, 380, 156, 0xb87c34); }, { out: 0x1a1430 });
    // 그녀 (앞모습). turn: 고개가 돌아간 정도 (+는 화면 오른쪽, 빈자리 쪽)
    const turn = r.look < 0 ? -r.look : Math.sin(t * 1.5) * r.look * 0.9, b = Math.sin(t * 1.5) * 0.7, X = 164, Y = 92 + b, blink = (t % 3.7) < 0.13;
    ME.sprite(f, g => {
      const hx = X + turn * 3;
      g.ell(hx, Y - 2, 25, 26, 0x4a2a30); g.poly([[hx - 25, Y - 4], [hx + 25, Y - 4], [X + 31, Y + 46], [X + 24, Y + 60], [X - 24, Y + 60], [X - 31, Y + 46]], 0x4a2a30); for (let i = 0; i < 4; i++) { g.line(hx - 22 + i * 2, Y + 4, X - 27 + i * 3, Y + 54, i % 2 ? 0x6e4448 : 0x341a20); g.line(hx + 22 - i * 2, Y + 4, X + 27 - i * 3, Y + 54, i % 2 ? 0x6e4448 : 0x341a20); }
      // 다리, 치마
      g.poly([[X - 28, 172], [X + 28, 172], [X + 34, 226], [X - 34, 226]], 0x4c4e80); g.line(X, 180, X, 226, 0x3a3a62); g.poly([[X - 26, 172], [X - 2, 174], [X - 4, 206], [X - 32, 204]], 0x5e6296); g.poly([[X + 2, 174], [X + 26, 172], [X + 32, 204], [X + 4, 206]], 0x5e6296);
      // 몸: 셔츠와 가디건
      g.cap(X - 17, Y + 46, 9, X + 17, Y + 46, 9, 0xb06a86); g.poly([[X - 25, Y + 46], [X + 25, Y + 46], [X + 22, 180], [X - 22, 180]], 0xb06a86); g.poly([[X - 9, Y + 36], [X + 9, Y + 36], [X + 5, 178], [X - 5, 178]], 0xf0e6dc); g.line(X - 9, Y + 38, X - 5, 178, 0x844660); g.line(X + 9, Y + 38, X + 5, 178, 0x844660);
      g.cap(X - 25, Y + 50, 7, X - 29, Y + 74, 6.4, 0xb86e8c); g.cap(X - 29, Y + 74, 6, X - 10, 176, 5, 0xc87e9a); g.cap(X + 25, Y + 50, 7, X + 29, Y + 74, 6.4, 0xb86e8c); g.cap(X + 29, Y + 74, 6, X + 10, 176, 5, 0xc87e9a);
      g.ell(X - 6, 177, 6, 4.6, 0xe8b898); g.ell(X + 6, 177, 6, 4.6, 0xf0c4a4); g.poly([[X - 3, 166], [X + 5, 165], [X + 8, 180], [X, 181]], 0x20202e); g.rect(X, 168, 2, 2, 0xe05050); g.rect(X + 1, 172, 4, 1, 0x7a7a8e); g.rect(X + 2, 175, 4, 1, 0x7a7a8e);   // 리모컨
      // 목과 얼굴
      g.cap(X, Y + 38, 6.5, hx, Y + 20, 6.5, 0xd09a80); g.ell(hx, Y + 3, 18.5, 20, 0xf0c4a4); g.poly([[hx - 15, Y + 10], [hx + 15, Y + 10], [hx + 6 + turn * 2, Y + 25], [hx - 5 + turn * 2, Y + 25]], 0xf0c4a4); g.poly([[hx - 18, Y + 2], [hx - 11 + turn * 4, Y + 6], [hx - 8 + turn * 4, Y + 20], [hx - 14, Y + 13]], turn > 0.4 ? 0xd8a488 : 0xe8b898);
      const ex = hx + turn * 6, ey = Y + 5; const eyeW = 5;
      [-8, 8].forEach((d, i) => { const w = eyeW - (turn > 0 ? i : 1 - i) * Math.abs(turn) * 1.2, x0 = ex + d * (1 - Math.abs(turn) * 0.12) - w / 2; if (blink) g.rect(x0, ey + 2, w, 1, 0x4a2a30); else { g.rect(x0, ey - 1, w, 5, 0xfff8f0); g.rect(x0 + w / 2 - 1.5 + turn * 1.4, ey - 1, 3, 5, 0x3a2230); g.px(x0 + w / 2 - 0.5 + turn * 1.4, ey, 0xffffff); g.rect(x0 - 1, ey - 2, w + 2, 1, 0x4a2a30); } g.rect(x0 - 1, ey - 6 + (r.look < 0 ? (i ? 0 : -1) : 0), w + 1, 1, 0x7a4c4a); });
      g.px(ex + 1 + turn, ey + 7, 0xc98a74).px(ex + turn, ey + 8, 0xc98a74); g.rect(ex - 3, ey + 13, 6, 1, 0xb85a5c); g.rect(ex - 1, ey + 14, 3, 1, 0xd88a84); g.rect(ex - 13, ey + 7, 4, 2, 0xeca898); g.rect(ex + 9, ey + 7, 4, 2, 0xeca898);
      // 앞머리와 옆머리
      g.poly([[hx - 20, Y + 6], [hx - 21, Y - 12], [hx - 10, Y - 25], [hx + 8, Y - 26], [hx + 20, Y - 13], [hx + 20, Y + 6], [hx + 16, Y - 3], [hx + 11 + turn * 2, Y - 7], [hx + 5 + turn * 3, Y - 2], [hx - 1 + turn * 3, Y - 7], [hx - 7 + turn * 3, Y - 2], [hx - 14 + turn * 2, Y - 5]], 0x4a2a30); g.poly([[hx - 12, Y - 18], [hx, Y - 23], [hx + 11, Y - 18], [hx, Y - 16]], 0x9a6a60);
      g.cap(hx - 19, Y - 4, 3.6, X - 21, Y + 34, 4, 0x4a2a30); g.cap(hx + 19, Y - 4, 3.6, X + 21, Y + 34, 4, 0x4a2a30); g.line(hx - 19, Y, X - 21, Y + 32, 0x6e4448); g.line(hx + 19, Y, X + 21, Y + 32, 0x6e4448);
    }, { out: 0x1a1020, low: [0x1a1020, 0.25] });
    // 탁자 위의 컵 두 개 (화면 앞)
    ME.sprite(f, g => { g.rect(110, 236, 260, 34, 0x8a5a44); g.rect(110, 236, 260, 2, 0xc89268); [[172, 0xe89aa8], [300, 0xe8e2d2]].forEach(([x, c]) => { g.rect(x, 222, 14, 15, c); g.rect(x, 222, 14, 2, 0x4a2418); g.ring(x + 15, 229, 4, 2, c); g.rect(x + 2, 226, 2, 8, 0xffffff); }); }, { out: 0x1a1430 });
    // 빛: 꺼진 방의 새벽빛, TV가 켜지면 정면에서 푸른 노을빛이 얼굴에 닿는다
    const tv = r.tv, fl = tv * (0.92 + Math.sin(t * 8) * 0.06 + Math.sin(t * 19) * 0.05), dawn = Math.min(1, t / 14);
    L.clear(0.24 + dawn * 0.05, 0.24 + dawn * 0.03, 0.4).point(350, 60, 230, 0x7a90ff, 0.75).point(350, 90, 210, 0xffa890, 0.3 + dawn * 0.35).point(170, 130, 190, 0xffb898, 0.45 + 0.3 * fl).point(240, 250, 300, 0xa8c8ff, 0.42 * fl); if (r.look < 0) L.point(316, 160, 70, 0xffc890, 0.3 * -r.look);
    L.apply(f); f.glow(350, 62, 80, 0x8090ff, 0.12, 5);
    for (let i = 0; i < 26; i++) { const x = (hs(i) * PW + t * 3 * (0.5 + hs(i + 4))) % PW, y = 30 + hs(i + 9) * 170 + Math.sin(t * 0.7 + i) * 6; f.px(x, y, 0xffe6d0, 0.18 + 0.2 * Math.sin(t + i)); }
    f.grade({ vig: 0.8 });
    for (let y = 204; y < PH; y++) for (let x = 0; x < PW; x++) if (ME.bayer(x, y) < (y - 202) / 22) f.px(x, y, 0x08060f, 0.72);
  };
})();
