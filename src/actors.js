// 등장인물 그리기: 장의사, 망자(기사와 말), 갑옷 속의 남자, 데이터 망자
// 좌표는 게임 좌표(발밑 기준)이고, 도트 화면에는 절반 크기로 찍힌다
(function () {
  // 갑옷 파츠 기준점 (장례의 붙잡기 판정에도 쓴다)
  ME.KNIGHT_PARTS = {
    lance:  { x: 46,  y: -107, r: 24 },
    helm:   { x: 0,   y: -112, r: 15 },
    shield: { x: -21, y: -85,  r: 15 },
    horse:  { x: 0,   y: -50,  r: 34 },
    chest:  { x: 0,   y: -82,  r: 14 },
  };
  const SUN = 0xffb066, SKYL = 0xff7a6a, INK = 0x1a0b1c;
  const T = () => (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const PI2 = Math.PI * 2;

  // ---------- 말: 관절이 있는 질주 동작 ----------
  // ph: 달리는 위상(라디안), run: 0 서 있기 ~ 1 전력 질주, air: 공중 자세
  function horse(fb, x, y, k, rot, o) {
    const t = o.t, ph = o.ph, run = o.run, p = new ME.Pen(fb, x, y, k, rot);
    const D0 = 0x24121c, D1 = 0x3a1d28, D2 = 0x5a2d30, D3 = 0x7d4438;
    const bob = run ? Math.sin(ph * 2) * 2.5 * run : Math.sin(t * 1.8) * 0.6, pit = run * Math.sin(ph) * 3;
    const foot = (off, hx) => {
      if (o.air) return off < 3 ? { x: hx - 24, y: -14 } : { x: hx + 26, y: -22 };
      if (!run) return { x: hx, y: 0 };
      const a = ph + off, c = Math.cos(a), s = Math.sin(a);
      return { x: hx + c * 27 * run, y: -Math.max(0, s) * 20 * run };
    };
    const leg = (hx, hy, f, side, col, back) => {
      const L = run || o.air ? (back ? 27 : 25) : Math.hypot(f.x - hx, f.y - 4 - hy) / 2 + 0.25;
      const j = ME.ik(hx, hy, f.x, f.y - 4, L, L, side);
      p.cap(hx, hy, back ? 9 : 7, j.x, j.y, 3.6, col); p.cap(j.x, j.y, 3.4, j.bx, j.by, 2.4, col);
      p.cap(j.bx, j.by, 2.6, j.bx + 2, j.by + 3, 3.2, back === 2 || !back ? 0x120810 : 0x1c0e14);
    };
    const hipY = -52 + bob + pit, shY = -50 + bob - pit;
    // 꼬리
    for (let i = 0; i < 4; i++) {
      const w = Math.sin(t * (run ? 11 : 2) - i * 0.7) * 4, l = run ? 1 : 0.45, dn = run ? 6 : 30;
      p.cap(-34, -64 + bob + pit + i * 2, 4, -50 * (0.7 + 0.3 * l) - i * 2, -60 + bob + i * 4 + dn * 0.5 + w * 0.5, 3.4, i % 2 ? 0xc98a3e : 0x8a4e2c);
      p.cap(-50 * (0.7 + 0.3 * l) - i * 2, -60 + bob + i * 4 + dn * 0.5 + w * 0.5, 3.2, -40 - 30 * l - i, -54 + bob + i * 5 + dn + w, 0.8, i % 2 ? 0xffd28a : 0xc98a3e);
    }
    // 먼 쪽 다리
    leg(-22, hipY, foot(0.75, -24), 1, D0, 1); leg(26, shY, foot(3.75, 26), -1, D0, 0);
    // 몸통
    p.cap(-22, -58 + bob + pit, 15, 22, -59 + bob - pit, 15.5, D1);
    p.cap(-20, -62 + bob + pit, 11, 22, -63 + bob - pit, 11, D2);
    p.cap(-14, -69 + bob + pit, 3, 20, -70 + bob - pit, 3, D3);
    // 목, 머리
    const ny = bob - pit + (run ? Math.sin(ph * 2 + 1) * 2 : Math.sin(t * 1.3) * 1.2);
    p.cap(24, -62 + bob - pit, 13, 42, -90 + ny, 7.5, D1); p.cap(27, -66 + bob - pit, 8, 43, -91 + ny, 5, D2);
    p.cap(43, -93 + ny, 7.2, 58, -84 + ny, 4.4, D1); p.cap(44, -95 + ny, 5, 58, -86 + ny, 2.8, D2);
    p.poly([[38, -98 + ny], [40, -108 + ny], [44, -99 + ny]], D1); p.poly([[42, -99 + ny], [45, -108 + ny], [48, -98 + ny]], D2);
    p.rect(47, -96 + ny, 3, 3, 0xffd28a); p.px(61, -84 + ny, 0x120810);
    // 고삐와 이마 장식
    p.line(52, -90 + ny, 50, -82 + ny, 0xb8803a); p.line(50, -84 + ny, 14, -74 + bob, 0x8a5a2a); p.poly([[45, -100 + ny], [53, -96 + ny], [51, -92 + ny], [44, -95 + ny]], 0xe9c46a);
    // 갈기: 바람에 날리는 불꽃 모양
    for (let i = 0; i < 6; i++) {
      const mx = 38 - i * 3.4, my = -100 + ny + i * 5.4, w = Math.sin(t * (run ? 13 : 2.4) - i * 0.9) * 3, l = run ? 13 : 5;
      p.cap(mx, my, 2.8, mx - l * 0.6, my + (run ? 0 : 6) + w * 0.4, 2.2, 0xc98a3e); p.cap(mx - l * 0.6, my + (run ? 0 : 6) + w * 0.4, 2.4, mx - l, my + (run ? 2 : 12) + w, 0.8, 0xffd28a);
    }
    // 가까운 쪽 다리
    leg(26, shY, foot(3.1, 28), -1, D2, 0); leg(-22, hipY, foot(0, -22), 1, D2, 2);
    p.ell(-22, -56 + bob + pit, 11, 13, D2); p.ell(-24, -61 + bob + pit, 6, 5, D3);
    // 마의: 붉은 천과 금테, 아랫단이 펄럭인다
    const top = [], bot = [], trim = [];
    for (let i = 0; i <= 6; i++) { const u = i / 6, xx = -24 + u * 42, w = Math.sin(t * (run ? 12 : 2) - i * 0.9) * (run ? 3 : 1); const yy = bob + pit * (1 - u) - pit * u; top.push([xx, -74 + yy]); bot.unshift([xx - 4 * run, -42 + yy + w]); trim.unshift([xx - 4 * run, -46 + yy + w]); }
    p.poly(top.concat(bot), 0xe9c46a); p.poly(top.concat(trim), 0x7a1c34);
    p.poly([[-24, -74 + bob + pit], [18, -74 + bob - pit], [17, -66 + bob - pit], [-24, -66 + bob + pit]], 0xa82e44);
    for (let i = 0; i < 3; i++) { const cx = -16 + i * 13, cy = -56 + bob; p.poly([[cx, cy - 5], [cx + 4, cy], [cx, cy + 5], [cx - 4, cy]], 0xc9963e); }
    // 안장
    p.cap(-9, -75 + bob, 4, 9, -75 + bob, 4, 0x4a2430); p.rect(-12, -80 + bob, 4, 6, 0xc9963e);
  }

  // ---------- 갑옷 속의 남자: 낡은 가디건을 입은 평범한 사람 ----------
  function man(fb, x, y, k, rot, o) {
    const p = new ME.Pen(fb, x, y, k, rot), st = o.stand, br = Math.sin(o.t * 1.6) * 0.6;
    const K0 = 0x3d4252, K1 = 0x565d70, K2 = 0x747c8e, SK = 0xd9a88a, SK2 = 0xb57e6c, HR = 0x2a1f28;
    if (st) { // 땅에 내려선 다리
      p.cap(-4, -66, 6, -6, -44, 4.6, 0x23263a); p.cap(4, -66, 6, 6, -44, 4.6, 0x2d3148); p.rect(-11, -44, 11, 4, 0x1a1722); p.rect(1, -44, 11, 4, 0x221d2a);
    } else { // 말 위에 앉은 다리
      p.cap(0, -68, 6.5, 13, -58, 5, 0x2d3148); p.cap(13, -58, 4.6, 9, -42, 3.6, 0x23263a); p.cap(8, -40, 3.4, 15, -38, 3, 0x221d2a);
    }
    p.cap(-1, -70, 9, 0, -94 + br, 9.5, K0); p.cap(1, -71, 7, 2, -93 + br, 7, K1);
    p.poly([[2, -98 + br], [7, -98 + br], [5, -84 + br]], 0xd8d2c8);                 // 셔츠 깃
    p.line(5, -84 + br, 4, -66, K0);
    if (o.arms !== false) { p.cap(5, -94 + br, 5, 12, -82, 4, K1); p.cap(12, -82, 4, 18, -90, 3.2, K2); p.ell(19, -91, 3.4, 3.4, SK); }
    else { p.cap(5, -94 + br, 5, 9, -78 + br, 4.2, K1); p.cap(9, -78 + br, 4, 9, -66 + br, 3.2, K2); p.ell(9, -64 + br, 3.2, 3.4, SK); }
    // 머리: 고개를 조금 숙이고 있다
    const hy = -111 + br + (st ? 1.5 : 0);
    p.cap(0, -101 + br, 4, 0, -106 + br, 4, SK2); p.ell(1, hy, 9, 10, SK); p.ell(-2, hy + 1, 6.5, 8.5, SK2); p.ell(3, hy + 1, 7, 8, SK);
    p.poly([[-10, hy + 4], [-10, hy - 8], [-4, hy - 13], [6, hy - 12], [11, hy - 6], [10, hy - 2], [5, hy - 6], [0, hy - 3], [-3, hy + 2], [-6, hy + 7]], HR);
    p.poly([[-6, hy - 11], [3, hy - 12], [6, hy - 9], [-3, hy - 8]], 0x4a3a44);
    p.rect(6, hy, 3, 2, 0x2a1f28); p.px(8, hy + 6, 0x9a5e54);
  }

  const partFns = {
    // 망토와 흉갑
    chest(p, t, run) {
      const w = (i) => Math.sin(t * (run ? 10 : 2.2) - i * 1.1) * (run ? 4 : 1.5), L = run ? 1 : 0.35;
      p.poly([[-4, -100], [-16 - 14 * L, -96 + w(1)], [-26 - 26 * L, -84 + w(2) + 14 * (1 - L)], [-30 - 34 * L, -72 + w(3) + 26 * (1 - L)], [-22 - 24 * L, -70 + w(4) + 24 * (1 - L)], [-18 - 16 * L, -62 + w(3) + 18 * (1 - L)], [-6, -72]], 0x6a162e);
      p.poly([[-4, -100], [-16 - 14 * L, -96 + w(1)], [-26 - 26 * L, -84 + w(2) + 14 * (1 - L)], [-12 - 14 * L, -84 + w(2)], [-6, -88]], 0xa82e44);
      p.cap(0, -72, 9, 0, -92, 11, 0x7a4a2a); p.cap(2, -73, 7.5, 2, -92, 9, 0xb8803a); p.cap(4, -76, 4.5, 4, -91, 6, 0xe9c46a); p.cap(6, -84, 1.4, 6, -92, 2, 0xfff1c9);
      p.line(-9, -80, 11, -80, 0x7a4a2a); p.rect(-10, -72, 21, 5, 0x5c1530); p.rect(1, -72, 5, 5, 0xffe08a);
      p.poly([[-9, -67], [11, -67], [14, -56], [4, -59], [-3, -55], [-11, -58]], 0xb8803a); p.poly([[2, -67], [11, -67], [14, -57], [5, -60]], 0xe9c46a);
      p.ell(-7, -95, 7, 6, 0xb8803a); p.ell(-8, -97, 5, 3.6, 0xe9c46a); p.ell(9, -95, 5.5, 5, 0xc9963e); p.ell(10, -96, 3.6, 3, 0xfff1c9);
    },
    helm(p, t, run) {
      const w = Math.sin(t * (run ? 11 : 2.4)) * (run ? 3 : 1);
      for (let i = 0; i < 4; i++) p.cap(-1 - i, -123, 3.4, -15 - i * 3, -128 + i * 5 + w, 1.4 + i * 0.3, [0xe0506a, 0xc23a54, 0x8e2338, 0x6a162e][i]);
      p.ell(0, -112, 11, 12, 0x7a4a2a); p.ell(1, -113, 10, 11, 0xb8803a); p.ell(3, -115, 7, 7.5, 0xe9c46a); p.ell(4, -119, 3.4, 2.4, 0xfff1c9);
      p.poly([[2, -118], [13, -115], [13, -103], [6, -100], [0, -103]], 0xb8803a); p.poly([[4, -117], [13, -114], [13, -108], [4, -107]], 0xe9c46a);
      p.rect(1, -114, 13, 3.6, 0x180a14); p.rect(7, -114, 4, 3, 0xfff1c9);
      p.line(5, -107, 11, -106, 0x5a3420); p.line(5, -104, 10, -103, 0x5a3420); p.rect(-2, -125, 4, 14, 0xc9963e);
    },
    shield(p) {
      const s = [[-32, -101], [-11, -101], [-11, -84], [-16, -74], [-21.5, -69], [-28, -75], [-32, -85]];
      p.poly(s, 0x7a4a2a); p.poly(s.map(q => [-21.5 + (q[0] + 21.5) * 0.78, -87 + (q[1] + 87) * 0.8]), 0x7a1c34);
      p.poly([[-30, -99], [-21.5, -99], [-21.5, -72], [-26, -76], [-30, -85]].map(q => [-21.5 + (q[0] + 21.5) * 0.86, q[1]]), 0xa82e44);
      p.rect(-23, -98, 3.6, 25, 0xffe08a); p.rect(-29, -91, 15.5, 3.6, 0xffe08a); p.rect(-32, -102, 21, 2.4, 0xfff1c9);
    },
    lance(p, t, run) {
      const w = Math.sin(t * (run ? 12 : 2.4)) * (run ? 3 : 1);
      p.cap(-8, -78, 2.2, 10, -87, 2.6, 0x5a3420); p.cap(10, -87, 2.6, 82, -127, 1.6, 0x8a5a34); p.line(12, -89, 80, -128, 0xd8a060);
      p.poly([[8, -96], [16, -94], [18, -84], [10, -81]], 0xe9c46a); p.poly([[8, -96], [12, -95], [13, -83], [10, -81]], 0xb8803a);
      p.poly([[80, -131], [98, -138], [84, -123]], 0xfff1c9); p.poly([[83, -127], [98, -138], [84, -123]], 0xc9b48a);
      p.poly([[74, -123], [58, -126 + w], [40, -118 + w * 1.6], [50, -115 + w], [44, -108 + w * 1.8], [60, -113 + w], [70, -119]], 0x8e2338); p.poly([[74, -123], [58, -126 + w], [40, -118 + w * 1.6], [56, -119 + w]], 0xd0405a);
      p.ell(15, -89, 4.2, 4.2, 0xc9963e); p.ell(16, -90, 2.4, 2.4, 0xfff1c9);          // 장갑 낀 손
    },
  };

  // 망자 전체. o: { ph, run, air, rot, a, flash, dis, body, drop, parts, ghost, t }
  ME.drawKnight = function (fb, X, Y, s, o) {
    o = o || {};
    const t = o.t == null ? T() : o.t, k = 0.5 * s, x = X / 2, y = Y / 2, run = o.run == null ? 0 : o.run, rot = o.rot || 0;
    const body = o.body == null ? 1 : o.body, drop = (o.drop || 0) * 40 * k;
    const part = (id) => (o.parts && o.parts[id]) || { a: 1, ox: 0, oy: 0 };
    const cold = o.cold || 0;
    const rimC = ME.mix(SUN, 0xbfd4ff, cold), topC = ME.mix(SKYL, 0x8fa8d0, cold);
    const st = (q, extra) => Object.assign({ out: INK, rimL: [rimC, 0.75], rimT: [topC, 0.45], low: [0x12061a, 0.35], dx: q.ox / 2, dy: q.oy / 2, dis: Math.max(o.dis || 0, 1 - q.a), flash: o.flash, a: o.a, glitch: o.glitch, mono: o.mono }, extra);
    const bob = run ? Math.sin((o.ph || 0) * 2) * 2.5 * run : 0;
    const H = part('horse');
    if (H.a > 0) ME.sprite(fb, f => horse(f, x, y, k, rot, { t, ph: o.ph || 0, run, air: o.air }), st(H));
    const by = y + drop + bob * k;
    if (body > 0) ME.sprite(fb, f => man(f, x, by, k, rot, { t, stand: (o.drop || 0) > 0.02, arms: part('lance').a > 0 && part('lance').ox === 0 }), st({ a: body, ox: 0, oy: 0 }));
    for (const id of ['chest', 'helm', 'lance', 'shield']) {
      const q = part(id); if (q.a <= 0) continue;
      ME.sprite(fb, f => partFns[id](new ME.Pen(f, x, by, k, rot), t, run), st(q, q.lit ? { flash: [0xfff1c9, q.lit] } : null));
    }
  };

  // ---------- 장의사: 갓, 긴 상복, 손잡이 달린 조등 ----------
  // o: { ph 달리는 위상, run 0~1, vy 공중일 때 세로 속도, a, flash, aim }
  ME.drawUndertaker = function (fb, X, Y, o) {
    o = o || {};
    const t = o.t == null ? T() : o.t, run = o.run || 0, ph = o.ph || 0, air = o.vy != null, x = X / 2, y = Y / 2;
    const bob = run ? -Math.abs(Math.sin(ph)) * 3 : Math.sin(t * 1.8) * 0.7, lean = run * 4;
    const C0 = 0x0d1020, C1 = 0x1b2036, C2 = 0x2c3553, C3 = 0x46527a, SK = 0xd8b49a;
    const lx = 39, ly = -39 + (air ? 0 : bob * 0.5);
    ME.sprite(fb, f => {
      const p = new ME.Pen(f, x, y, 0.5);
      const foot = (off) => {
        if (air) return off ? { x: 12, y: o.vy < 0 ? -14 : -6 } : { x: -12, y: o.vy < 0 ? -4 : -12 };
        if (!run) return { x: off ? 6 : -5, y: 0 };
        const a = ph + off; return { x: 1 + Math.cos(a) * 19, y: -Math.max(0, Math.sin(a)) * 13 };
      };
      const leg = (f0, c, c2) => { const j = ME.ik(0, -36 + bob, f0.x, f0.y - 3, 18, 18, -1); p.cap(0, -36 + bob, 5.5, j.x, j.y, 4, c); p.cap(j.x, j.y, 4, j.bx, j.by, 2.8, c); p.poly([[j.bx - 3, j.by - 2], [j.bx + 3, j.by - 2], [j.bx + 8, j.by + 3], [j.bx - 4, j.by + 3]], c2); };
      const w = (i, a) => Math.sin(t * (run || air ? 13 : 2.2) - i * 1.1) * a;
      // 뒤로 날리는 상복 자락 (안쪽)
      const L = air ? 0.8 : run;
      p.poly([[-9, -58 + bob], [-16 - 12 * L, -38 + bob + w(1, 2)], [-20 - 24 * L, -20 - 8 * L + w(2, 3)], [-10 - 12 * L, -12 - 6 * L + w(3, 3)], [6, -16], [8, -50]], C0);
      leg(foot(Math.PI), 0x0b0d18, 0x05060c);
      leg(foot(0), 0x171b2c, 0x0b0d18);
      // 상복 앞자락과 허리끈
      p.poly([[-10 + lean * 0.5, -62 + bob], [9 + lean, -62 + bob], [12 + lean * 0.4, -40 + bob], [11, -17 + w(2, 1.5)], [2, -14 + w(3, 1.5)], [-8 - 10 * L, -14 - 4 * L + w(3, 2)], [-13 - 8 * L, -24 + w(2, 2)], [-12, -42 + bob]], C1);
      p.poly([[-1 + lean, -60 + bob], [9 + lean, -60 + bob], [11 + lean * 0.4, -40 + bob], [10, -18 + w(2, 1.5)], [3, -16 + w(3, 1.5)], [2, -40 + bob]], C2);
      p.line(3 + lean * 0.4, -44 + bob, 4, -17, C0); p.rect(-12, -43 + bob, 24, 4, 0xc9c2b4); p.poly([[-10, -41 + bob], [-20 - 10 * L, -36 + bob + w(2, 3)], [-19 - 10 * L, -32 + bob + w(2, 3)], [-9, -38 + bob]], 0xe6dfd0);  // 삼베 띠
      p.poly([[-4 + lean, -64 + bob], [7 + lean, -64 + bob], [4 + lean, -54 + bob]], 0xe6e2da);                                                       // 흰 동정
      // 머리와 갓
      const hx = lean * 1.3, hy = -70 + bob;
      p.ell(1 + hx, hy + 1, 6.6, 7.4, SK); p.poly([[-7 + hx, hy - 6], [-1 + hx, hy - 6], [-2 + hx, hy + 6], [-6 + hx, hy + 5]], 0x14121c); p.poly([[-6 + hx, hy - 6], [9 + hx, hy - 6], [9 + hx, hy - 1], [-6 + hx, hy - 1]], 0x3a2c38); // 챙 그늘
      p.rect(4 + hx, hy - 2, 3, 2, 0x9ff2ff);
      p.poly([[-19 + hx, hy - 6], [19 + hx, hy - 6], [15 + hx, hy - 9], [-15 + hx, hy - 9]], 0x0a0c16); p.line(-17 + hx, hy - 9, 16 + hx, hy - 9, C3);
      p.poly([[-7 + hx, hy - 9], [7 + hx, hy - 9], [6 + hx, hy - 20], [-6 + hx, hy - 20]], 0x0d1020); p.rect(-7 + hx, hy - 12, 14, 2, 0x8a93ad); p.rect(2 + hx, hy - 19, 3, 7, C2);
      // 갓끈
      p.line(-5 + hx, hy + 5, -10 - 16 * L, hy + 16 + w(1, 3), 0x6a7391); p.line(-10 - 16 * L, hy + 16 + w(1, 3), -14 - 26 * L, hy + 22 - 6 * L + w(2, 4), 0x46527a);
      // 팔과 조등
      p.cap(4 + lean, -56 + bob, 5, 14, -46 + bob, 4.4, C2); p.cap(14, -46 + bob, 4.4, 23, -45 + bob * 0.8, 3.2, C1); p.ell(25, -45 + bob * 0.8, 3, 3, SK);
      p.line(24, -44 + bob * 0.8, 24, -36 + bob * 0.8, 0x4a3a3a); p.cap(24, -48 + bob * 0.8, 1.4, 38, -53 + bob * 0.5, 1.2, 0x7a5a42);
    }, { out: 0x070812, rimL: [o.rim == null ? SUN : o.rim, 0.5], rimR: [0x7fe6ff, 0.6], a: o.a, flash: o.flash, dis: o.dis });
    // 종이 등
    if (o.dis >= 1) return;
    const X1 = Math.round(x + lx / 2), Y1 = Math.round(y + ly / 2), al = (o.a == null ? 1 : o.a) * (1 - (o.dis || 0));
    const fl = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    fb.rect(X1 - 3, Y1 - 6, 7, 1, 0x14121c, al).rect(X1 - 4, Y1 - 5, 9, 10, 0x9fdcf0, al).rect(X1 - 3, Y1 - 5, 7, 10, 0xd8f6ff, al).rect(X1 - 1, Y1 - 3, 3, 6, 0xffffff, al)
      .rect(X1 - 4, Y1 - 2, 9, 1, 0x6fb0cc, al).rect(X1 - 4, Y1 + 2, 9, 1, 0x6fb0cc, al).rect(X1 - 3, Y1 + 5, 7, 1, 0x14121c, al).rect(X1, Y1 + 6, 1, 4, 0xc23a54, al);
    fb.glow(X1, Y1, 30, 0x3fb8e0, 0.42 * fl * al, 5); fb.glow(X1, Y1, 13, 0xaaf0ff, 0.4 * fl * al, 4);
  };

  // ---------- 데이터가 된 망자: 사람 모습을 잃고 빛만 남은 혼령 ----------
  // 흰 빛줄기 덩어리(혼령)를 어두운 기운이 감싸고, 그 안에 전기 균열, 퍼지는 전파 고리, 데이터 조각이 튄다
  // o: { a 나타난 정도, prog 지워진 정도(0~1), diss 흩어짐(0~1), t }, X, Y는 빛 덩어리의 한가운데
  const SPAL = [0x060a1e, 0x101c42, 0x28508c, 0x5aaede, 0xa8e8fa, 0xe6fbff, 0xffffff];
  const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), n = ME.noise; return (n(X, Y) * (1 - a) + n(X + 1, Y) * a) * (1 - b) + (n(X, Y + 1) * (1 - a) + n(X + 1, Y + 1) * a) * b; };
  ME.drawSpirit = function (fb, X, Y, k, o) {
    const t = o.t, pr = o.prog, live = o.a * (1 - o.diss), dis = Math.max(1 - o.a, o.diss * 1.15), R = Math.random;
    const cx = Math.round(X / 2 + (R() - 0.5) * (1 + pr * 3)), cy = Math.round(Y / 2 + Math.sin(t * 1.3) * 2 - o.diss * 26);
    const rx = 43 * k, ry = 56 * k, f12 = Math.floor(t * 12), f8 = Math.floor(t * 8);
    fb.glow(cx, cy, 120 * k, 0x3f9ec8, 0.42 * live, 7); fb.glow(cx, cy, 78 * k, 0xaee9ff, 0.34 * live, 6);
    // 껍질 밖으로 튀는 빛 가시
    for (let i = 0; i < 9; i++) { const h = ME.hash(i * 5.3 + f8); if (h < 0.45) continue; const q = i / 9 * Math.PI * 2 + ME.hash(i + f8) * 0.6, L = 1.05 + h * 0.42; fb.line(cx + Math.cos(q) * rx * 0.94, cy + Math.sin(q) * ry * 0.94, cx + Math.cos(q) * rx * L, cy + Math.sin(q) * ry * L, 0xd8f6ff, live * 0.8); }
    // 빛줄기: 세로줄마다 길이와 밝기가 따로 떨린다
    const W2 = Math.ceil(rx), len = [], br = [];
    for (let i = -W2; i <= W2; i++) { const u = Math.abs(i) / (25 * k), h = ME.hash(i * 3.7 + f12), g = ME.hash(i * 1.9); len.push(u < 1 ? ry * (1 - Math.pow(u, 1.7)) * (0.5 + 0.34 * g + 0.26 * h) : 0); br.push(u < 0.34 ? 0.86 + 0.14 * h : 0.6 + 0.4 * h - u * 0.12); }
    for (let y = -Math.ceil(ry * 1.25); y <= ry * 1.35; y++) {
      const gh = ME.hash(Math.floor(y / 3) * 7.1 + f12), gx = gh > 0.955 - pr * 0.16 ? Math.round((ME.hash(y + f12) - 0.5) * (14 + pr * 26)) : 0;
      for (let x = -W2 - 2; x <= W2 + 2; x++) {
        let d = Math.sqrt((x / rx) * (x / rx) + (y / ry) * (y / ry));
        if (d > 1.4) continue;
        if (dis > 0 && ME.noise(x + 90, y + 90) < dis) continue;
        const n = vn(x * 0.11 + 40, y * 0.075 + 60 + t * 1.1), low = Math.max(0, y / ry - 0.15);   // 아래쪽은 혼령의 옷자락처럼 찢겨 흐른다
        d += (n - 0.5) * 0.16 + low * (vn(x * 0.3 + 9, y * 0.05 + 80 - t * 2.2) - 0.42) * 0.95;
        const by = ME.bayer(x + 200, y + 200); if (d > 0.84 && by < (d - 0.84) / 0.16) continue;
        const veil = Math.max(0, 1 - Math.abs(d - 0.52) / 0.36), n2 = vn(x * 0.2 + 7, y * 0.16 + 30 - t * 0.7);
        let v = 0.82 - veil * (0.42 + 0.62 * n2);
        const i = x + W2, L = len[i]; if (L && Math.abs(y) < L) v = Math.max(v, br[i] - (Math.abs(y) > L * 0.8 ? 0.2 : 0));
        const z = Math.max(0, Math.min(6, Math.floor(v * 6 + by * 0.95))); fb.px(cx + x + gx, cy + y, SPAL[z], d > 0.84 ? 0.8 : 1);
      }
    }
    // 전기 균열: 어두운 기운 속을 달린다
    for (let i = 0; i < 7; i++) {
      const s = Math.floor(t * 9 + i * 0.37) + i * 31, side = i % 2 ? 1 : -1; if (ME.hash(s) < 0.25 - pr * 0.2) continue;
      let x = cx + side * rx * (0.42 + ME.hash(s + 1) * 0.3), y = cy + (ME.hash(s + 2) - 0.4) * ry * 1.1;
      for (let j = 0; j < 6; j++) { const x2 = x + (ME.hash(s + j * 3 + 5) - 0.5 + side * 0.12) * 11, y2 = y + (ME.hash(s + j * 5 + 7) - 0.35) * 11; fb.line(x, y + 1, x2, y2 + 1, 0x3fd2ff, live * 0.7); fb.line(x, y, x2, y2, 0xffffff, live); x = x2; y = y2; }
    }
    // 전파: 톱니 고리가 안에서 밖으로 퍼진다
    for (let j = 0; j < 2; j++) {
      const p = (t * (0.5 + pr * 0.7) + j * 0.5) % 1, r = (5 + p * 36) * k, N = Math.round(20 + p * 36), al = live * Math.min(1, (1 - p) * 2.4);
      for (let i = 0; i < N; i++) { const q = i / N * Math.PI * 2 + t * 0.4, c = Math.cos(q), s = Math.sin(q); fb.line(cx + c * r, cy + s * r, cx + c * (r + 3), cy + s * (r + 3), i % 2 ? 0x16264e : 0xbff3ff, al); }
    }
    // 가로로 스치는 빛과 별빛
    for (let i = 0; i < 3; i++) { const s = f8 + i * 17, h = ME.hash(s); if (h < 0.4) continue; const x = cx + (ME.hash(s + 1) - 0.5) * rx * 1.3, y = cy + (ME.hash(s + 2) - 0.5) * ry * 1.2, L = 6 + h * 18; fb.rect(x - L, y, L * 2, 1, 0xe6fbff, live * 0.75).rect(x, y - 4, 1, 9, 0xe6fbff, live * 0.75).rect(x - 1, y - 1, 3, 3, 0xffffff, live); }
    // 데이터 조각: 둘레를 떠돌다 위로 빠져나간다. 지워질수록 많아진다
    const n = Math.floor(34 + pr * 90 + o.diss * 60);
    for (let i = 0; i < n; i++) {
      const life = (t * (0.2 + ME.hash(i) * 0.3) + ME.hash(i + 50)) % 1, q = ME.hash(i + 9) * Math.PI * 2, rr = 0.55 + ME.hash(i + 21) * 0.55, x = cx + Math.cos(q + t * 0.15) * rx * rr, y = cy + Math.sin(q + t * 0.15) * ry * rr - life * life * (50 + o.diss * 50);
      const al = Math.min(1, (1 - life) * 1.6) * o.a * (1 - o.diss * 0.7), out = rr > 0.85, c = i % 9 === 0 ? 0xff6fb4 : out ? 0xbff3ff : i % 3 ? 0xffffff : 0x0c1838;
      if (i % 6 === 0) fb.rect(x - 1, y, 3, 1, c, al).rect(x, y - 1, 1, 3, c, al); else if (i % 5 === 0) fb.rect(x, y, 5, 1, c, al); else fb.rect(x, y, i % 2 ? 1 : 2, i % 2 ? 1 : 2, c, al);
    }
  };
})();
