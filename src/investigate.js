// 메모리 엔더 — 추리 구간 (현실, 탑뷰)
// 조등 전파로 흔적 탐색(가까울수록 신호 강함) → 단서 3개 → 단서 조합 → TV에 전파 → 망자의 세계로
(function () {
  const { W, H } = ME;
  const I = ME.INVESTIGATE;
  const T = ME.INVESTIGATE_TEXT;

  // 방 구조: 벽 두께 30, 가구는 충돌 사각형
  const WALL = 30;
  const FURNITURE = [
    { id: 'tv', x: 400, y: 30, w: 160, h: 26 },      // TV (위쪽 벽)
    { id: 'sofa', x: 380, y: 300, w: 200, h: 56 },   // TV를 향한 소파
    { id: 'table', x: 430, y: 200, w: 100, h: 40 },  // 낮은 탁자
    { id: 'shelf', x: 760, y: 30, w: 170, h: 40 },   // 선반 (영화 단서 자리)
    { id: 'bed', x: 760, y: 360, w: 170, h: 150 },   // 침대
    { id: 'desk', x: 30, y: 380, w: 110, h: 130 },   // 책상 ('왜' 단서 자리)
  ];

  class InvestigateScene extends Phaser.Scene {
    constructor() { super('Investigate'); }

    create() {
      ME.sfx.bgmStart('investigate');
      this.events.once('shutdown', () => ME.sfx.bgmStop());
      this.stage = new ME.Stage(this); this.lights = new ME.Lights(); this.panel = null; this.walk = false;
      this.txtObj = ME.text(this, 36, 15, '', 'body', '#e4f4ff').setDepth(11);
      this.txtCount = ME.text(this, W - 36, 15, '', 'body', '#e4f4ff').setOrigin(1, 0).setDepth(11);
      this.txtSignal = ME.text(this, 34, H - 48, '신호', 'small', '#cfe7f5').setDepth(11);
      this.txtHint = ME.text(this, W / 2, H - 40, '', 'body', '#ffffff').setOrigin(0.5).setStroke('#0a0612', 6).setDepth(11);
      this.uiTexts = [];

      this.clues = ME.CLUES.map(c => ({ ...c, prog: 0, found: false }));
      this.player = { x: I.startX || 480, y: I.startY || 470 };
      this.mouse = { x: W / 2, y: H / 2, down: false, clicked: false };
      const at = (p) => { this.mouse.x = p.x / ME.Z; this.mouse.y = p.y / ME.Z; };
      this.input.on('pointermove', p => { if (!this.pad.move(p)) at(p); });
      this.input.on('pointerdown', p => { if (this.pad.down(p)) return; at(p); this.mouse.down = true; this.mouse.clicked = true; });
      this.input.on('pointerup', p => { if (!this.pad.up(p)) this.mouse.down = false; });
      this.input.on('gameout', () => { if (!ME.TOUCH) this.mouse.down = false; });
      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
      this.input.setDefaultCursor('none');

      this.t = 0; this.sinceFound = 0; this.pulse = 0; this.pulses = [];
      this.sparks = []; this.waves = [];
      this.tvProg = 0;
      this.phase = 'intro';
      this.openPanel(T.intro, null);
      this.coach = new ME.Coach(this, 82);
      this.tut = { stage: 0, moved: 0, lastX: this.player.x, lastY: this.player.y, aimT: 0 };
      this.cursor = new ME.Cursor(this); this.aim = -Math.PI / 2;
      this.pad = new ME.Pad(this, { sticks: true, active: () => this.phase === 'explore' || this.phase === 'open' });
      this.cameras.main.fadeIn(500, 0, 0, 0);
    }

    // ---------- 패널(카드) ----------
    openPanel(text, title, choices) {
      this.closePanel();
      const bw = choices ? 720 : 600, bh = choices ? 420 : 228, bx = (W - bw) / 2, by = (H - bh) / 2;
      this.panel = { bx, by, bw, bh, t: 0 };
      const add = (...a) => { const t = ME.text(this, ...a).setDepth(21); this.uiTexts.push(t); return t; };
      let y = by + 26;
      if (title) { add(W / 2, y, title, 'head', '#bff3ff').setOrigin(0.5, 0); y += 42; }
      add(W / 2, y, text, 'body', '#f0f4fa', { align: choices ? 'left' : 'center', lineSpacing: 8, wordWrap: { width: bw - 60 } }).setOrigin(0.5, 0);
      this.choiceRects = [];
      if (choices) {
        choices.forEach((c, i) => {
          const cw = 310, ch = 46, cx = bx + (bw - cw * 2 - 20) / 2 + (i % 2) * (cw + 20), cy = by + bh - 126 + Math.floor(i / 2) * 56;
          add(cx + cw / 2, cy + ch / 2, c, 'body', '#ffffff').setOrigin(0.5);
          this.choiceRects.push({ x: cx, y: cy, w: cw, h: ch, i });
        });
      } else add(W / 2, by + bh - 24, '클릭해서 계속', 'small', '#8fb4c8').setOrigin(0.5);
    }
    closePanel() { this.panel = null; this.uiTexts.forEach(t => t.destroy()); this.uiTexts = []; this.choiceRects = null; }

    // ---------- 이동·충돌 ----------
    blocked(x, y) {
      const r = 14;
      if (x - r < WALL || x + r > W - WALL || y - r < WALL || y + r > H - WALL) return true;
      return FURNITURE.some(f => x + r > f.x && x - r < f.x + f.w && y + r > f.y && y - r < f.y + f.h);
    }
    move(dt) {
      const k = this.keys;
      let vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      let vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      const len = Math.hypot(vx, vy) || 1, s = this.pad.vec('L');
      vx /= len; vy /= len; if (s) { vx = s.x * s.m; vy = s.y * s.m; }
      vx *= I.moveSpeed * dt; vy *= I.moveSpeed * dt;
      const p = this.player; this.walk = !!(vx || vy);
      if (!this.blocked(p.x + vx, p.y)) p.x += vx;
      if (!this.blocked(p.x, p.y + vy)) p.y += vy;
    }

    // 터치: 오른쪽을 민 방향으로 조등을 겨눈다. 손을 떼고 걸으면 걷는 쪽을 비춘다
    touchAim() {
      this.pad.tick(); if (!this.pad.on()) return;
      const r = this.pad.vec('R'), l = this.pad.vec('L'), p = this.player, m = this.mouse;
      if (r && r.m) this.aim = Math.atan2(r.y, r.x); else if (!r && l && l.m) this.aim = Math.atan2(l.y, l.x);
      m.x = p.x + Math.cos(this.aim) * 130; m.y = p.y + Math.sin(this.aim) * 130; m.down = !!r;
    }

    // ---------- 전파 탐색 ----------
    inCone(tx, ty, range) {
      const p = this.player, d = Math.hypot(tx - p.x, ty - p.y);
      if (d > range) return false;
      const aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x), to = Math.atan2(ty - p.y, tx - p.x);
      return Math.abs(Phaser.Math.Angle.Wrap(to - aim)) < I.scanAngle;
    }
    signal() {
      // 가까울수록, 조준이 맞을수록 신호가 강해짐
      const p = this.player, aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
      let best = 0;
      for (const c of this.clues) {
        if (c.found) continue;
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        const dist = Math.pow(Math.max(0, 1 - d / I.signalRange), I.signalCurve || 1);
        const align = 0.6 + 0.4 * Math.cos(Phaser.Math.Angle.Wrap(Math.atan2(c.y - p.y, c.x - p.x) - aim));
        best = Math.max(best, dist * align);
      }
      return best;
    }
    scan(dt) {
      const scanning = this.mouse.down;
      for (const c of this.clues) {
        if (c.found) continue;
        if (scanning && this.inCone(c.x, c.y, I.scanRange)) {
          c.prog += dt / I.scanTime;
          if (c.prog >= 1) { this.foundClue(c); return; }
        } else c.prog = Math.max(0, c.prog - dt * 0.5);
      }
      if (scanning && Math.random() < dt * 12) {
        const p = this.player;
        this.waves.push({ x: p.x, y: p.y, ang: Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x), r: 20, life: 0.5 });
      }
    }
    foundClue(c) {
      c.found = true; c.prog = 1; this.sinceFound = 0;
      this.cameras.main.shake(120, 0.004); ME.sfx.play('clue');
      this.phase = 'card';
      const n = this.clues.filter(q => q.found).length;
      this.openPanel(c.desc, c.name + '  (' + n + ' / ' + this.clues.length + ')');
    }

    // ---------- 메인 루프 ----------
    update(time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1000), m = this.mouse;
      this.t += dt; this.dt = dt; this.walk = false; this.touchAim();
      if (this.phase === 'intro' || this.phase === 'card' || this.phase === 'wrong') {
        if (m.clicked) {
          ME.sfx.play('ui');
          this.closePanel();
          const all = this.clues.every(c => c.found);
          if (all && this.phase !== 'wrong') this.openDeduction();
          else if (this.phase === 'wrong') this.openDeduction();
          else this.phase = 'explore';
        }
      } else if (this.phase === 'deduce') {
        if (m.clicked && this.choiceRects) {
          const hit = this.choiceRects.find(r => m.x > r.x && m.x < r.x + r.w && m.y > r.y && m.y < r.y + r.h);
          if (hit) {
            this.closePanel();
            if (hit.i === ME.DEDUCTION.answer) { this.phase = 'open'; this.cameras.main.flash(200, 120, 230, 255); ME.sfx.play('correct'); }
            else { this.phase = 'wrong'; ME.sfx.play('wrong'); this.openPanel(ME.DEDUCTION.wrongHint, '다시 생각해 보자'); }
          }
        }
      } else if (this.phase === 'explore') {
        this.move(dt); this.scan(dt);
        this.sinceFound += dt;
      } else if (this.phase === 'open') {
        this.move(dt);
        // TV에 전파를 쏘아 출입구 열기
        const tv = FURNITURE[0], tx = tv.x + tv.w / 2, ty = tv.y + tv.h / 2;
        if (m.down && this.inCone(tx, ty, I.scanRange + 60)) {
          this.tvProg += dt / I.tvScanTime;
          if (Math.random() < dt * 12) this.waves.push({ x: this.player.x, y: this.player.y, ang: Math.atan2(ty - this.player.y, tx - this.player.x), r: 20, life: 0.5 });
          if (this.tvProg >= 1) this.enterTV();
        } else this.tvProg = Math.max(0, this.tvProg - dt * 0.4);
      }
      m.clicked = false;
      this.updateFx(dt);
      this.updateCoach();
      this.draw();
    }
    // 처음 하는 사람을 위한 단계별 조작 안내 (11/24 피드백: 무엇을 해야 할지 모르겠다)
    updateCoach() {
      const tu = this.tut, p = this.player, c = this.coach, dt = this.dt;
      tu.moved += Math.hypot(p.x - tu.lastX, p.y - tu.lastY); tu.lastX = p.x; tu.lastY = p.y;
      const found = this.clues.filter(q => q.found).length;
      let step = null;
      if (this.phase === 'explore') {
        if (tu.stage === 0 && tu.moved > 90) tu.stage = 1;
        if (tu.stage === 1) { tu.aimT += dt; if (this.signal() > 0.5 || tu.aimT > 6) tu.stage = 2; }
        if (tu.stage === 2 && found > 0) tu.stage = 3;
        if (tu.stage === 0) step = { icon: 'keys', text: 'WASD 또는 방향키로 방 안을 걸어 보세요' };
        else if (tu.stage === 1) step = { icon: 'aim', text: '마우스로 조등을 겨눠 보세요. 신호 막대가 차오르는 쪽에 흔적이 있습니다', };
        else if (tu.stage === 2) step = { icon: 'hold', text: this.mouse.down ? '그대로 누르고 있으세요. 흔적에 빛이 닿으면 원이 채워집니다' : '신호가 강한 쪽을 겨누고 마우스 왼쪽 버튼을 꾹 누르고 있으세요' };
      } else if (this.phase === 'open') {
        const tv = FURNITURE[0];
        step = { icon: 'hold', text: 'TV 가까이 가서 TV를 겨누고 마우스를 꾹 눌러 출입구를 여세요', target: { x: tv.x + tv.w / 2, y: tv.y + tv.h / 2, r: 60 } };
      }
      c.set(step);
    }
    openDeduction() {
      this.phase = 'deduce';
      // 단서마다 핵심 문장을 다시 보여 주고, 장의사의 수칙을 먼저 알려 준다 (11/24 피드백: 처음 하는 사람은 고를 근거가 없다)
      const list = this.clues.map(c => c.name + ': ' + c.desc.split('\n')[0].replace(/^["「]/, '')).join('\n') + '\n\n장의사의 수칙: ' + ME.DEDUCTION.wrongHint;
      this.openPanel(list, ME.DEDUCTION.question, ME.DEDUCTION.choices);
    }
    enterTV() {
      this.phase = 'leaving'; ME.sfx.bgmStop(0.5); ME.sfx.play('warp');
      this.cameras.main.shake(600, 0.01);
      this.cameras.main.fadeOut(900, 255, 255, 255);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Chase'));
    }

    updateFx(dt) {
      // 연인 머리 위 전파 스파크
      const lover = this.clues[0];
      if (Math.random() < dt * 14) {
        const a = Math.random() * Math.PI * 2;
        this.sparks.push({ x: lover.x + Math.cos(a) * 12, y: lover.y - 6 + Math.sin(a) * 12, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: 0.3 });
      }
      this.sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; });
      this.sparks = this.sparks.filter(s => s.life > 0);
      this.waves.forEach(w => { w.r += 380 * dt; w.life -= dt; });
      this.waves = this.waves.filter(w => w.life > 0);
      // 신호 펄스: 신호가 강할수록 자주
      if (this.phase === 'explore' && this.tut && this.tut.stage >= 1) {   // 걷기 안내가 끝난 뒤부터 신호를 켠다
        const s = this.signal();
        this.pulse -= dt;
        if (s > 0.05 && this.pulse <= 0) { this.pulses.push({ r: 16, life: 0.6, s }); this.pulse = 1.1 - s * 0.95; ME.sfx.play('ping', s); }
      }
      this.pulses.forEach(q => { q.r += 120 * dt; q.life -= dt; });
      this.pulses = this.pulses.filter(q => q.life > 0);
    }

    // ---------- 그리기 (도트 화면) ----------
    drawTv(fb) {
      const t = this.t, x = 206, y = 1, w = 68, h = 19;
      for (let j = 0; j < h; j++) fb.rect(x, y + j, w, 1, j < 5 ? 0x5a2a5c : j < 9 ? 0xb04a5e : j < 12 ? 0xf08a58 : j < 14 ? 0xffc278 : 0x3a1636);
      fb.ell(x + 18, y + 11, 4, 4, 0xfff0c4); fb.rect(x, y + 14, w, 5, 0x3a1636); for (let i = 0; i < 22; i++) { const xx = ((i * 7 - t * 26) % w + w) % w; fb.rect(x + xx, y + 12 + (i % 3), 1, 5, i % 2 ? 0x94425a : 0x5a2444); }
      const kx = x + 42 + Math.round(Math.sin(t * 0.9) * 5), ky = y + 12 - (Math.sin(t * 11) > 0 ? 1 : 0); fb.rect(kx - 3, ky, 7, 3, 0x3a1a20).rect(kx + 3, ky - 2, 2, 3, 0x3a1a20).rect(kx - 1, ky - 5, 3, 5, 0xe9c46a).rect(kx - 5, ky - 1, 2, 1, 0xffd28a).line(kx + 2, ky - 2, kx + 7, ky - 6, 0xfff1c9); fb.rect(kx - 3 + (Math.sin(t * 11) > 0 ? 0 : 1), ky + 3, 1, 3, 0x3a1a20).rect(kx + 3, ky + 3, 1, 3, 0x3a1a20);
      // 기억 범람: 화면이 찢기고 새어 나온다
      for (let i = 0; i < 4; i++) if (Math.random() < 0.5) fb.rect(x, y + Math.random() * h, w, 1, Math.random() < 0.5 ? 0x78e6ff : 0xffffff, 0.3 + Math.random() * 0.4);
      if (this.phase === 'open' || this.phase === 'leaving') {
        fb.rect(x, y, w, h, 0xffffff, this.tvProg * 0.9); fb.box(x - 2, y - 2, w + 4, h + 4, 0x78e6ff, 0.6 + Math.sin(this.t * 8) * 0.4);
        fb.glow(240, 12, 60 + this.tvProg * 70, 0x78e6ff, 0.35 + this.tvProg * 0.5, 6);
      }
    }
    draw() {
      const fb = this.stage.fb, p = this.player, t = this.t, lover = this.clues[0], lx = lover.x / 2, ly = lover.y / 2 - 16;
      const aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x), px = p.x / 2, py = p.y / 2, scanning = this.mouse.down && (this.phase === 'explore' || this.phase === 'open');
      fb.copy(ME.drawRoomBase());
      // 단서 3: 책상 위 장례 집행 안내문
      const why = this.clues.find(c => c.id === 'why'), wx = why.x / 2, wy = why.y / 2;
      fb.poly([[wx - 6, wy - 7], [wx + 6, wy - 6], [wx + 5, wy + 8], [wx - 7, wy + 7]], why.found ? 0xdff6ff : 0xf8f2e6); for (let i = 0; i < 4; i++) fb.rect(wx - 4, wy - 4 + i * 2, 8 - (i % 2) * 2, 1, 0x9a92a0); fb.ell(wx + 2.5, wy + 5, 2, 2, 0xd04040);
      let lamp;
      const me = () => { lamp = ME.drawUndertakerTop(fb, p.x, p.y, aim, this.walk, t); };
      const front = p.y > 328; if (!front) me();
      ME.drawSofa(fb); ME.drawLoverBack(fb, lx, ly + 1, t); ME.drawSofa(fb, true);
      if (front) me();
      // 조명: 푸른 밤, TV, 창밖 네온, 책상 스탠드, 조등
      const tvF = 0.9 + Math.sin(t * 9) * 0.08 + Math.sin(t * 21) * 0.07, L = this.lights, beat = Math.sin(t * 6.5) > -0.96 ? 1 : 0.5;
      L.clear(0.15, 0.14, 0.27).point(240, 34, 150, 0xffa088, 0.95 * tvF).point(240, 90, 110, 0xff90a0, 0.35 * tvF)
        .point(4, 82, 130, 0xff4fa3, 0.85 * beat).point(4, 118, 130, 0x3fb0ff, 0.85).point(57, 202, 74, 0xffb860, 1.2)
        .point(lamp.x, lamp.y, 86, 0x9ae4ff, 0.95).point(lamp.x, lamp.y, scanning ? 150 : 118, 0x8adfff, scanning ? 1.15 : 0.5, aim, I.scanAngle);
      if (this.phase === 'open') L.point(240, 20, 130, 0x78e6ff, 0.6 + this.tvProg);
      L.apply(fb); this.drawTv(fb);
      fb.glow(240, 12, 62, 0xff8a70, 0.22 * tvF, 5); fb.glow(57, 196, 26, 0xffb050, 0.32, 5); fb.glow(5, 82, 34, 0xff4fa3, 0.3 * beat, 5); fb.glow(9, 116, 34, 0x3fd2ff, 0.3, 5);
      fb.glow(lamp.x, lamp.y, 24, 0x6ad8ff, 0.6, 5); fb.rect(lamp.x - 1, lamp.y - 2, 3, 5, 0xffffff);
      for (let i = 0; i < 24; i++) { const x = (ME.hash(i) * ME.PW + t * 4 * (0.4 + ME.hash(i + 3))) % ME.PW, y = 26 + ME.hash(i + 8) * 220 + Math.sin(t * 0.8 + i) * 5; if (Math.hypot(x - lamp.x, y - lamp.y) < 62) fb.px(x, y, 0xc8f4ff, 0.5); }
      // 연인의 머리에서 새는 전파
      for (const s of this.sparks) fb.px(lx + (s.x - lover.x) / 2, ly + (s.y - lover.y) / 2, 0xbff3ff, s.life * 3);
      const lr = 11 + Math.sin(t * 6) * 1.2; for (let i = 0; i < 3; i++) { const q = t * 2 + i * 2.09; fb.ring(lx, ly, lr, 1.2, 0x78e6ff, 0.75, q, q + 0.9); }
      // 판독 고리: 전파가 닿아 채워지는 만큼
      for (const c of this.clues) if (c.prog > 0 && !c.found) { const cy = c.id === 'lover' ? ly : c.y / 2, S = -Math.PI / 2; fb.ring(c.x / 2, cy, 15, 3, 0x0a0612, 0.6); fb.ring(c.x / 2, cy, 15, 2, 0x9ceeff, 1, S, S + Math.PI * 2 * c.prog); }
      if (this.tvProg > 0 && this.phase === 'open') { fb.rect(203, 27, 74, 3, 0x0a0612).rect(203, 27, 74 * this.tvProg, 3, 0x9ceeff); }
      // 막힘 방지 힌트: 오래 못 찾으면 가장 가까운 단서가 희미하게 반짝이고, 독백이 그 단서를 가리킨다
      let left = null;
      if (this.phase === 'explore' && this.sinceFound > I.hintDelay) {
        left = this.clues.filter(c => !c.found).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        if (left) fb.ring(left.x / 2, left.y / 2, 16 + Math.sin(t * 4) * 2, 1.2, 0xffffff, 0.4 + Math.sin(t * 4) * 0.25);
      }
      this.txtHint.setText(left ? (T.hints[left.id] || '') : '');
      for (const w of this.waves) fb.ring(w.x / 2, w.y / 2 - 6, w.r / 2, 1.6, 0x78e6ff, Math.max(0, w.life / 0.5), w.ang - I.scanAngle, w.ang + I.scanAngle);
      for (const q of this.pulses) fb.ring(px, py - 4, q.r / 2, 1.2, 0x78e6ff, Math.min(1, q.life * q.s * 1.6));
      fb.grade({ vig: 0.7 });
      // 정보: 목표, 단서, 신호
      const found = this.clues.filter(c => c.found).length, playing = this.phase === 'explore' || this.phase === 'open';
      const obj = this.phase === 'open' || this.phase === 'leaving' ? T.objective3 : (found === this.clues.length ? T.objective2 : T.objective1);
      this.txtObj.setText('목표: ' + obj); this.txtCount.setText('단서 ' + found + ' / ' + this.clues.length);
      ME.frame(fb, 11, 4, this.txtObj.width / 2 + 14, 16, 0x4a7a92); ME.frame(fb, ME.PW - 25 - this.txtCount.width / 2, 4, this.txtCount.width / 2 + 14, 16, 0x4a7a92);
      ME.frame(fb, 10, ME.PH - 28, 118, 17, 0x4a7a92);
      const s = this.phase === 'explore' && this.tut && this.tut.stage >= 1 ? this.signal() : 0;
      for (let i = 0; i < 20; i++) { const on = i < Math.round(s * 20), hh = 3 + Math.floor(i / 3); fb.rect(39 + i * 4, ME.PH - 15 - hh, 3, hh, on ? (i > 14 ? 0xffffff : i > 8 ? 0xaef0ff : 0x5ac0e8) : 0x24344a); }
      if (this.panel) {
        const q = this.panel, k = Math.min(1, (q.t += this.dt) / 0.12); fb.rect(0, 0, ME.PW, ME.PH, 0x060812, 0.62 * k); ME.frame(fb, q.bx / 2, q.by / 2 + (1 - k) * 6, q.bw / 2, q.bh / 2, 0x78e6ff); fb.rect(q.bx / 2 + 2, q.by / 2 + 2, q.bw / 2 - 4, q.bh / 2 - 4, 0x16203a, 0.72);
        (this.choiceRects || []).forEach(r => { const m = this.mouse, on = m.x > r.x && m.x < r.x + r.w && m.y > r.y && m.y < r.y + r.h; fb.rect(r.x / 2, r.y / 2, r.w / 2, r.h / 2, on ? 0x2f6a8c : 0x24304e).box(r.x / 2, r.y / 2, r.w / 2, r.h / 2, on ? 0xbff3ff : 0x4a6a8a).rect(r.x / 2, r.y / 2 + r.h / 2, r.w / 2, 1, 0x060812); });
      }
      if (playing) this.coach.draw(fb, this.dt); else { this.coach.set(null); }
      this.cursor.set(this.mouse.x, this.mouse.y, scanning, !ME.TOUCH || scanning);
      this.stage.present(this.dt);
    }
  }
  ME.InvestigateScene = InvestigateScene;
})();
