// 메모리 엔더 — 추격 구간 (망자의 세계, 사이드뷰)
// 포착(타이밍 클릭) → 흡수(연타) → 발사(망자 명중) ×5 → 마지막 붙잡기(홀드)
(function () {
  const { W, H, GROUND } = ME;
  const C = ME.CHASE;
  const rand = (a, b) => a + Math.random() * (b - a);

  class ChaseScene extends Phaser.Scene {
    constructor() { super('Chase'); }

    create() {
      ME.sfx.bgmStart('chase');
      this.events.once('shutdown', () => { ME.sfx.bgmStop(); ME.sfx.pullOff(); });
      this.stage = new ME.Stage(this);
      this.flash = 0; this.dt = 0; this.runPh = 0; this.gallop = 0; this.trail = [];
      this.dust = Array.from({ length: 34 }, () => ({ x: Math.random() * W, y: Math.random() * 400, v: 10 + Math.random() * 30, ph: Math.random() * 6, z: Math.random() }));
      this.txtGap = ME.text(this, 34, 20, '망자와의 거리', 'small', '#f4ead8');
      this.txtFrag = ME.text(this, W - 34, 20, '주마등', 'small', '#f4ead8').setOrigin(1, 0);
      this.txtMark = ME.text(this, 0, 0, '', 'title', '#ffffff').setOrigin(0.5).setStroke('#3a1024', 6);
      this.txtRevealT = ME.text(this, 456, 34, '', 'small', '#ffd28a').setDepth(12);
      this.txtRevealS = ME.text(this, 456, 54, '', 'body', '#fff6e4', { wordWrap: { width: 258 }, lineSpacing: 5 }).setDepth(12);
      this.txtCenter = ME.text(this, W / 2, 150, '', 'head', '#fff8e6').setOrigin(0.5).setStroke('#2a0e1c', 6);
      this.txtMash = ME.text(this, 0, 0, '연타!', 'bodyB', '#ffffff').setOrigin(0.5).setStroke('#2a0e1c', 5);
      this.txtOverlayT = ME.text(this, W / 2, H / 2 - 76, '', 'title', '#fff0cf').setOrigin(0.5).setDepth(20);
      this.txtOverlayS = ME.text(this, W / 2, H / 2 - 36, '', 'body', '#e8dcd0', { align: 'center', lineSpacing: 9 }).setOrigin(0.5, 0).setDepth(20);
      this.overlay = false;

      // 입력
      this.mouse = { x: W / 2, y: H / 2, down: false, clicked: false };
      const at = (p) => { this.mouse.x = p.x / ME.Z; this.mouse.y = p.y / ME.Z; };
      this.input.on('pointermove', p => { if (!this.pad.move(p)) at(p); });
      this.input.on('pointerdown', p => { if (this.pad.down(p)) return; at(p); this.mouse.p = p; this.mouse.down = true; this.mouse.clicked = true; });
      this.input.on('pointerup', p => { if (!this.pad.up(p)) this.mouse.down = false; });
      this.input.on('gameout', () => { if (!ME.TOUCH) this.mouse.down = false; });
      this.keys = this.input.keyboard.addKeys('SPACE,W,UP');
      this.input.setDefaultCursor('none');

      this.resetState();
      this.mode = 'intro';
      this.showOverlay('망자의 세계', '스페이스로 점프, 링이 겹치는 순간 클릭하면 포착\n연타로 흡수하고, 망자를 조준해 클릭하면 발사\n\n클릭해서 추격 시작');
      this.coach = new ME.Coach(this, H - 34);
      this.bubble = { text: '', t: 0, next: 3, i: 0, hits: 0 };
      this.txtBubble = ME.text(this, 0, 0, '', 'body', '#2a1420', { align: 'center', wordWrap: { width: 240 } }).setOrigin(0.5).setDepth(31);
      this.learned = { capture: false, absorb: false, fire: false, jumps: 0 };
      this.cursor = new ME.Cursor(this);
      this.pad = new ME.Pad(this, { jump: true, active: () => this.mode === 'play' && !this.finale });
      this.cameras.main.fadeIn(600, 255, 255, 255);
    }

    // ---------- 상태 ----------
    resetState() {
      this.t = 0; this.scroll = 0;
      this.player = { x: 220, y: GROUND, vy: 0, onGround: true, stun: 0 };
      this.gap = C.gapStart; this.kx = 280 + C.gapStart * C.gapPx;
      this.orb = { state: 'wait', timer: 1.2 };
      this.frags = 0; this.reveal = null;
      this.shots = []; this.waves = []; this.parts = [];
      this.stagger = 0; this.hitstop = 0; this.slow = 0;
      this.kd = { phase: 'idle', t: 2, type: 'hop', dur: 0.5, mark: '!' };
      this.pits = []; this.pitTimer = 4; this.debris = []; this.debrisTimer = 4;
      this.finale = null;
    }
    retryKeepFrags() {
      this.gap = C.gapStart; this.kx = 280 + C.gapStart * C.gapPx;
      this.shots = []; this.pits = []; this.debris = [];
      this.orb = { state: 'wait', timer: 1.2 };
      this.player.stun = 0;
    }

    showOverlay(title, sub) {
      this.overlay = true;
      this.txtOverlayT.setText(title); this.txtOverlayS.setText(sub);
    }
    hideOverlay() { this.overlay = false; this.txtOverlayT.setText(''); this.txtOverlayS.setText(''); }

    // ---------- 계산 헬퍼 ----------
    gunPos() { return { x: this.player.x + 39, y: this.player.y - 39 }; }
    dodgeP() { return this.kd.phase === 'dodge' ? 1 - this.kd.t / this.kd.dur : 0; }
    knightTargetX() {
      const dash = this.kd.phase === 'dodge' && this.kd.type === 'dash' ? Math.sin(Math.PI * this.dodgeP()) * 120 : 0;
      return 280 + this.gap * C.gapPx + dash;
    }
    knightX() { return this.kx - (this.stagger > 0 ? Math.sin(this.t * 40) * 4 : 0); }
    knightLift() {
      if (this.kd.phase !== 'dodge') return 0;
      const p = this.dodgeP();
      if (this.kd.type === 'hop') return Math.sin(Math.PI * p) * 95;
      if (this.kd.type === 'double') return Math.abs(Math.sin(2 * Math.PI * p)) * 80;
      return 0;
    }
    knightY() { return GROUND - this.knightLift(); }
    shake(d, i) { this.cameras.main.shake(d * 1000, i, true); }

    burst(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = rand(120, 440);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.35, 0.65), color });
      }
    }
    // 발굽과 발이 차올리는 흙먼지
    kick(x, y, n) { for (let i = 0; i < n; i++) this.parts.push({ x: x + rand(-8, 8), y: y - rand(0, 4), vx: -rand(60, 330), vy: -rand(20, 190), life: rand(0.25, 0.6), color: Math.random() < 0.4 ? 0xd8785a : 0x7a3044, dust: true }); }
    pop(x, y, text) {
      const t = ME.text(this, x, y, text, 'head', '#d8f8ff').setOrigin(0.5).setStroke('#12304a', 5);
      this.tweens.add({ targets: t, y: y - 26, alpha: 0, duration: 350, onComplete: () => t.destroy() });
    }
    emitWave(tx, ty) {
      const g = this.gunPos();
      this.waves.push({ x: g.x, y: g.y, ang: Math.atan2(ty - g.y, tx - g.x), r: 10, life: 0.45 });
    }

    // ---------- 주마등 오브젝트 ----------
    spawnOrb() {
      this.orb = { state: 'offer', x: rand(640, 800), y: rand(110, 280), vx: -40, ph: rand(0, 6), life: C.captureRing };
      this.orb.baseY = this.orb.y;
    }
    loseOrb() { this.orb.state = 'fade'; this.orb.timer = 0.4; }
    updateOrb(dt) {
      const o = this.orb, m = this.mouse;
      if (this.frags >= C.fragMax) { o.state = 'none'; return; }
      if (o.state === 'wait') {
        o.timer -= dt; if (o.timer <= 0) this.spawnOrb();
      } else if (o.state === 'offer') {
        o.life -= dt; o.ph += dt; o.x += o.vx * dt; o.y = o.baseY + Math.sin(o.ph * 2) * 10;
        if (m.clicked) {
          this.emitWave(m.x, m.y);
          const onIt = Math.hypot(m.x - o.x, m.y - o.y) < C.captureRadius * (ME.TOUCH ? C.touchRadius : 1);
          if (onIt && Math.abs(o.life) <= C.judge) {
            Object.assign(o, { state: 'absorb', prog: 0, hits: 0, mashT: C.mashTime, kick: 0, sx: o.x, sy: o.y, ph: 0 });
            this.hitstop = 0.06; this.burst(o.x, o.y, 14, 0x78e6ff); ME.sfx.play('catch');
          } else if (onIt) { this.loseOrb(); ME.sfx.play('miss'); }
          else ME.sfx.play('zap');
        }
        if (o.state === 'offer' && o.life < -C.judge) this.loseOrb();
      } else if (o.state === 'absorb') {
        o.ph += dt; o.mashT -= dt;
        const g = this.gunPos(), k = o.prog * 0.8;
        o.x = o.sx + (g.x + 60 - o.sx) * k + Math.sin(o.ph * 3.1) * 18 * (1 - k);
        o.y = o.sy + (g.y - 40 - o.sy) * k + Math.cos(o.ph * 2.4) * 20 * (1 - k);
        if (m.clicked) {
          o.hits++; o.prog = o.hits / C.mashNeed; o.kick = 1; ME.sfx.play('mash', o.hits);
          this.shake(0.06, 0.004); this.hitstop = Math.max(this.hitstop, 0.025);
          this.burst(o.x, o.y, 6, Math.random() < 0.5 ? 0x78e6ff : 0xffebbe);
          this.waves.push({ x: g.x, y: g.y, ang: Math.atan2(o.y - g.y, o.x - g.x), r: 14, life: 0.3 });
          this.pop(o.x + rand(-20, 20), o.y - 36, String(o.hits));
        }
        if (o.kick > 0) o.kick = Math.max(0, o.kick - dt * 8);
        if (o.prog >= 1) {
          o.state = 'charged'; o.lock = C.fireLock; ME.sfx.play('charge');
          this.shake(0.2, 0.008); this.hitstop = 0.09;
          this.burst(g.x + 4, g.y, 26, 0xfff0c8);
        } else if (o.mashT <= 0) { this.loseOrb(); ME.sfx.play('miss'); }
      } else if (o.state === 'charged') {
        if (o.lock > 0) o.lock -= dt;
        if (m.clicked && o.lock <= 0) {
          const g = this.gunPos(), a = Math.atan2(m.y - g.y, m.x - g.x);
          this.shots.push({ x: g.x, y: g.y, vx: Math.cos(a) * C.shotSpeed, vy: Math.sin(a) * C.shotSpeed, life: C.shotLife });
          o.state = 'flying'; ME.sfx.play('fire');
        }
      } else if (o.state === 'fade') {
        o.timer -= dt; if (o.timer <= 0) { o.state = 'wait'; o.timer = C.respawn; }
      }
    }
    updateShots(dt) {
      for (const sh of this.shots) {
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
        const kx = this.knightX(), ky = this.knightY() - 60;
        if (!sh.done && !sh.dodged && this.kd.phase === 'dodge' && Math.abs(sh.x - kx) < 60) sh.dodged = true;
        if (!sh.done && !sh.dodged && Math.abs(sh.x - kx) < 50 && Math.abs(sh.y - ky) < 60) {
          sh.done = true; this.frags++; this.stagger = C.staggerTime;
          this.reveal = { n: this.frags, t: 2.6 };   // 주마등은 망자가 맞은 순간 공개 (11/22 피드백)
          this.shake(0.25, 0.01); this.hitstop = 0.1; this.burst(kx, ky, 30, 0x78e6ff); this.burst(kx, ky, 18, 0xffe08a); this.flash = 1; ME.sfx.play('hit');
          for (let i = 0; i < 3; i++) this.waves.push({ x: kx, y: ky, ang: 0, r: 10 + i * 14, life: 0.5, full: true });
          this.orb = { state: 'wait', timer: C.respawnAfterHit };
        }
        if (!sh.done && (sh.life <= 0 || sh.x > W + 40 || sh.x < -40 || sh.y < -40 || sh.y > H + 40)) {
          sh.done = true; this.orb = { state: 'wait', timer: C.respawn };
        }
      }
      this.shots = this.shots.filter(s => !s.done);
      this.waves.forEach(w => { w.r += 420 * dt; w.life -= dt; });
      this.waves = this.waves.filter(w => w.life > 0);
      this.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.9; q.vy *= 0.9; q.life -= dt; });
      this.parts = this.parts.filter(q => q.life > 0);
    }

    // ---------- 기믹 ----------
    hurt(mult) {
      const p = this.player;
      p.stun = C.stunTime; this.gap += C.trapPush * mult;
      this.shake(0.15, 0.006); this.cameras.main.flash(120, 255, 255, 255); ME.sfx.play('hurt');
    }
    updateGimmicks(dt, speed) {
      const p = this.player, active = this.frags < C.fragMax, kd = this.kd;
      // 망자 회피
      if (active) {
        kd.t -= dt;
        if (kd.t <= 0) {
          if (kd.phase === 'idle') {
            let r = Math.random(), pick = C.dodgePatterns[0];
            for (const pt of C.dodgePatterns) { if (r < pt.weight) { pick = pt; break; } r -= pt.weight; }
            Object.assign(kd, { phase: 'tell', t: C.dodgeTell, type: pick.type, mark: pick.mark, dur: pick.dur });
          } else if (kd.phase === 'tell') { kd.phase = 'dodge'; kd.t = kd.dur; }
          else { kd.phase = 'idle'; kd.t = C.dodgeCooldown * rand(0.6, 1.4); }
        }
      } else { kd.phase = 'idle'; }
      // 붕괴 지형
      if (active) {
        this.pitTimer -= dt;
        if (this.pitTimer <= 0) { this.pits.push({ x: W + 40, w: rand(...C.pitWidth), open: false }); this.pitTimer = rand(...C.pitInterval); }
      }
      this.pits.forEach(pt => { pt.x -= speed * dt; if (!pt.open && pt.x < C.pitOpenX) pt.open = true; });
      this.pits = this.pits.filter(pt => pt.x + pt.w > -20);
      for (const pt of this.pits) {
        if (pt.open && !pt.hit && p.stun <= 0 && p.onGround && p.x > pt.x + 6 && p.x < pt.x + pt.w - 6) {
          pt.hit = true; this.hurt(1.2); p.vy = -500; p.onGround = false;
        }
      }
      // 망자의 잔해
      if (active) {
        this.debrisTimer -= dt;
        if (this.debrisTimer <= 0) {
          this.debris.push({ x: this.knightX() - 30, y: GROUND - 18, vx: -(speed + 260), r: 12, warn: C.debrisWarn });
          this.debrisTimer = rand(...C.debrisInterval);
        }
      }
      this.debris.forEach(d => { if (d.warn > 0) d.warn -= dt; else d.x += d.vx * dt; });
      this.debris = this.debris.filter(d => d.x > -30);
      for (const d of this.debris) {
        if (!d.hit && d.warn <= 0 && p.stun <= 0 && Math.abs(d.x - p.x) < d.r + 12 && p.y > GROUND - 30) { d.hit = true; this.hurt(0.8); }
      }
    }

    // 조작 안내: 처음 한 번 성공할 때까지 상황마다 보여 준다 (11/24 피드백)
    updateCoach() {
      const L = this.learned, o = this.orb, c = this.coach;
      if (o.state === 'absorb') L.capture = true;
      if (o.state === 'charged') L.absorb = true;
      if (this.frags >= 1) L.fire = true;
      let step = null;
      const hazard = this.pits.some(pt => pt.x > this.player.x - 20 && pt.x < this.player.x + 260) || this.debris.some(d => d.x > this.player.x && d.x < this.player.x + 300);
      if (this.mode !== 'play' || this.finale) step = this.finale && !this.finale.done ? { icon: 'hold', text: '망자를 겨누고 마우스를 꾹 누른 채 버티세요', target: { x: this.knightX(), y: this.knightY() - 70, r: 70 } } : null;
      else if (hazard && L.jumps < 2) step = { icon: 'space', text: '앞에 함정! 스페이스로 뛰어넘으세요' };
      else if (o.state === 'offer' && !L.capture) step = { icon: 'click', text: '빛 구슬의 바깥 링이 줄어들어 겹치는 순간 클릭', target: { x: o.x, y: o.y, r: 34 } };
      else if (o.state === 'absorb' && !L.absorb) step = { icon: 'mash', text: '마우스를 빠르게 연타해서 기억을 빨아들이세요' };
      else if (o.state === 'charged' && !L.fire) step = { icon: 'click', text: '망자를 겨누고 클릭해서 기억을 쏘세요', target: { x: this.knightX(), y: this.knightY() - 70, r: 60 } };
      c.set(step); c.draw(this.stage.fb, this.game.loop.delta / 1000);
    }

    // 망자의 말풍선: 기사 흉내 대사, 주마등을 맞히면 흉내가 깨진다
    say(text) { this.bubble.text = text; this.bubble.t = ME.KNIGHT_LINES.show; }
    updateBubble() {
      const B = this.bubble, KL = ME.KNIGHT_LINES, dt = this.mode === 'play' ? this.game.loop.delta / 1000 : 0;
      if (this.frags > B.hits) { B.hits = this.frags; const l = KL.hit[this.frags - 1]; if (l) { this.say(l); B.next = KL.every; } }
      if (this.mode === 'play' && !this.finale && KL.run.length) { B.next -= dt; if (B.next <= 0 && B.t <= 0) { this.say(KL.run[B.i++ % KL.run.length]); B.next = KL.every; } }
      B.t -= dt;
      const g = this.stage.fb;
      if (B.t <= 0 || !B.text) { this.txtBubble.setText(''); return; }
      const x = this.knightX(), y = this.knightY() - 175;
      this.txtBubble.setText(B.text).setPosition(x, y);
      const w = this.txtBubble.width + 24, h = this.txtBubble.height + 16, a = Math.min(1, B.t * 4);
      g.rect((x - w / 2) / 2, (y - h / 2) / 2, w / 2, h / 2, 0x5a2440, a).rect((x - w / 2) / 2 + 1, (y - h / 2) / 2 + 1, w / 2 - 2, h / 2 - 2, 0xfff6e4, a).poly([[x / 2 - 4, (y + h / 2) / 2 - 1], [x / 2 + 4, (y + h / 2) / 2 - 1], [x / 2 - 1, (y + h / 2) / 2 + 5]], 0xfff6e4, a);
      this.txtBubble.setAlpha(a);
    }

    // ---------- 메인 루프 ----------
    update(time, deltaMs) {
      let dt = Math.min(0.05, deltaMs / 1000); this.dt = dt;
      const m = this.mouse;
      this.pad.tick(); if (ME.TOUCH && m.down && m.p && !m.p.isDown) m.down = false;
      const pressed = this.pad.jump() || Phaser.Input.Keyboard.JustDown(this.keys.SPACE) || Phaser.Input.Keyboard.JustDown(this.keys.W) || Phaser.Input.Keyboard.JustDown(this.keys.UP);
      // 착지 직전이나 화면이 멈칫하는 순간에 누른 점프도 놓치지 않고 받아 둔다
      if (pressed) this.jumpBuf = C.jumpBuffer; else if (this.jumpBuf > 0) this.jumpBuf -= dt;
      const jump = this.jumpBuf > 0;

      if (this.mode !== 'play') {
        if (m.clicked) {
          if (this.mode === 'intro') { this.hideOverlay(); this.mode = 'play'; }
          else if (this.mode === 'fail') { this.hideOverlay(); this.retryKeepFrags(); this.mode = 'play'; }
        }
        m.clicked = false;
        this.draw();
        return;
      }
      if (this.slow > 0) { this.slow -= dt; dt *= 0.3; }
      if (this.hitstop > 0) { this.hitstop -= Math.min(0.05, deltaMs / 1000); dt = 0; }
      this.step(dt, jump);
      m.clicked = false;
      this.draw();
    }

    step(dt, jump) {
      this.t += dt;
      const p = this.player;
      const speed = C.runSpeed * (p.stun > 0 ? 0.5 : 1);
      this.scroll += speed * dt;
      this.runPh += dt * 15 * (p.stun > 0 ? 0.5 : 1); this.gallop += dt * 12;
      if (p.onGround && Math.random() < dt * 14) this.kick(p.x - 8, GROUND, 1);
      if (this.knightLift() < 4 && Math.random() < dt * 22) this.kick(this.knightX() - 20 + Math.random() * 40, GROUND, 1);

      if (jump && p.onGround && dt > 0) { p.vy = -C.jumpVelocity; p.onGround = false; this.jumpBuf = 0; this.kick(p.x - 6, GROUND, 7); ME.sfx.play('jump'); if (this.learned) this.learned.jumps++; }
      p.vy += C.gravity * dt; p.y += p.vy * dt;
      if (p.y >= GROUND) { if (!p.onGround) this.kick(p.x, GROUND, 9); p.y = GROUND; p.vy = 0; p.onGround = true; }
      if (p.stun > 0) p.stun -= dt;

      if (this.frags >= C.fragMax) this.updateFinale(dt);
      else {
        if (this.stagger > 0) this.stagger -= dt;
        if (p.stun <= 0) this.gap = Math.max(C.gapMin, this.gap - C.recover * dt);
        if (this.gap >= C.gapFail) {
          this.mode = 'fail';
          this.showOverlay('망자를 놓쳤다', '모은 주마등은 유지됩니다\n클릭해서 다시 추격');
        }
      }
      this.kx += (this.knightTargetX() - this.kx) * Math.min(1, dt * 5);
      this.updateGimmicks(dt, speed);
      this.updateOrb(dt);
      this.updateShots(dt);
      if (this.reveal) { this.reveal.t -= dt; if (this.reveal.t <= 0) this.reveal = null; }
    }

    updateFinale(dt) {
      if (!this.finale) {
        this.finale = { t: 0, pull: false, done: 0 };
        this.slow = C.finaleSlow; this.shake(0.4, 0.012); this.cameras.main.flash(400, 255, 255, 255); ME.sfx.bgmStop(); ME.sfx.play('finale');
      }
      const F = this.finale, m = this.mouse;
      F.t += dt;
      const kx = this.knightX(), ky = this.knightY() - 60;
      F.pull = F.t > 0.5 && m.down && Math.abs(m.x - kx) < 70 && Math.abs(m.y - ky) < 80;
      if (F.done > 0) {
        F.done += dt;
        if (F.done > 1.4 && !F.leaving) {
          F.leaving = true; ME.sfx.pullOff();
          this.cameras.main.fadeOut(900, 255, 255, 255);
          this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Funeral'));
        }
      } else if (F.pull) {
        this.gap = Math.max(0, this.gap - C.pullSpeed * dt); ME.sfx.pullOn(1 - Math.min(1, this.gap / C.pullBackMax));
        if (Math.random() < dt * 25) this.burst(kx + rand(-20, 20), ky + rand(-25, 25), 2, 0x78e6ff);
        if (this.gap <= 0.5) { F.done = 0.001; this.shake(0.35, 0.012); this.hitstop = 0.12; this.burst(kx, ky, 40, 0xfff0c8); ME.sfx.pullOff(); ME.sfx.play('hit'); }
      } else if (F.t > 0.5) {
        ME.sfx.pullOff();
        this.gap = Math.min(C.pullBackMax, this.gap + C.pullBack * dt);
      }
    }

    // ---------- 그리기 (도트 화면) ----------
    draw() {
      const fb = this.stage.fb, F = this.finale, dt = this.dt, wind = 2 + Math.sin(this.t * 0.7) * 0.8;
      ME.drawSunset(fb, { scroll: this.scroll, t: this.t, wind });
      // 떠다니는 빛 알갱이
      for (const d of this.dust) {
        const dx = ((d.x - this.scroll * (0.2 + d.z * 0.5) - this.t * d.v) % W + W) % W, dy = d.y + Math.sin(this.t + d.ph) * 8;
        fb.px(dx / 2, dy / 2, 0xffe6b0, 0.3 + d.z * 0.6); if (d.z > 0.6) fb.px(dx / 2 + 1, dy / 2, 0xffc880, 0.5);
      }
      this.drawTraps(fb);
      for (const q of this.parts) if (q.dust) fb.rect(q.x / 2, q.y / 2, q.life > 0.35 ? 2 : 1, q.life > 0.35 ? 2 : 1, q.color, Math.min(1, q.life * 3));
      this.drawKnight(fb); this.drawPlayer(fb);
      ME.drawFrontReeds(fb, this.scroll, this.t, wind);
      if (F) fb.grade({ sat: 1 - Math.min(0.45, F.t * 0.3), mul: [1 - Math.min(0.32, F.t * 0.2), 1 - Math.min(0.36, F.t * 0.22), 1 - Math.min(0.2, F.t * 0.14)], vig: 0.6 + Math.min(0.35, F.t * 0.2) });
      else fb.grade({ vig: 0.55, sat: this.player.stun > 0 ? 0.5 : 1 });
      this.drawOrb(fb); this.drawWaves(fb);
      for (const q of this.parts) if (!q.dust) { const s = q.life > 0.3 ? 2 : 1; fb.rect(q.x / 2, q.y / 2, s, s, q.color, Math.min(1, q.life * 2.5)); }
      // 명중 순간: 하늘에 번지는 충격
      if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3); fb.grade({ white: this.flash * 0.35, mul: [1, 1, 1 + this.flash * 0.3] }); }
      this.drawHud(fb);
      this.stage.present(dt);
    }
    // 붕괴 지형(데이터가 비어 버린 구멍)과 망자의 잔해
    drawTraps(fb) {
      const gy = GROUND / 2;
      for (const pt of this.pits) {
        const x = Math.round(pt.x / 2), w = Math.round(pt.w / 2);
        if (pt.open) {
          fb.rect(x, gy - 1, w, ME.PH - gy + 1, 0x0a0510);
          for (let y = gy; y < ME.PH; y++) { const k = (y - gy) / (ME.PH - gy), l = Math.round(ME.hash(Math.floor(y / 4) + 3) * 5), r = Math.round(ME.hash(Math.floor(y / 4) + 9) * 5); fb.rect(x - 1, y, l, 1, 0x32122a).rect(x + w - r + 1, y, r, 1, 0x32122a).px(x + l - 1, y, 0xd8785a, 0.7 * (1 - k)).px(x + w - r, y, 0x7a3044, 0.8 * (1 - k)); }
          for (let i = 0; i < 9; i++) { const p = (this.t * 0.9 + ME.hash(i)) % 1, xx = x + 5 + ME.hash(i + 5) * (w - 12); fb.rect(xx, ME.PH - p * 52, 1 + (i % 3) * 2, 1, i % 4 ? 0x78e6ff : 0xff6aa8, (1 - p) * 0.9); }
          for (let i = 0; i < 3; i++) { const p = (this.t * 1.3 + i / 3) % 1; fb.rect(x + (i ? w - 6 : 2), gy + p * 34, 3, 2, 0x7a3044, 1 - p); }
        } else {
          const near = 1 - Math.min(1, Math.max(0, (pt.x - C.pitOpenX) / 340)), sh = near > 0.4 ? Math.round(Math.random()) : 0;
          for (let i = 0; i < 4; i++) { let xx = x + w * (i + 0.5) / 4, y = gy + 1; for (let k = 0; k < 6; k++) { const nx = xx + (ME.hash(i * 7 + k) - 0.5) * 9, ny = y + 3 + ME.hash(i + k * 3) * 3; fb.line(xx + sh, y, nx + sh, ny, 0x0a0510); fb.line(xx + sh + 1, y, nx + sh + 1, ny, 0x78e6ff, 0.25 + near * 0.6); xx = nx; y = ny; } }
          fb.rect(x, gy, w, 1, 0x78e6ff, 0.3 + near * 0.6);
        }
      }
      for (const d of this.debris) {
        const x = d.x / 2, y = d.y / 2, r = d.r / 2;
        if (d.warn <= 0) for (let i = 1; i < 5; i++) fb.rect(x + i * 5, y - 1 + (i % 2), 5, 1, 0xffd28a, 0.5 - i * 0.1);
        ME.sprite(fb, f => { const p = new ME.Pen(f, x, y, r / 6, d.warn > 0 ? 0 : -this.t * 9); p.poly([[-7, -3], [-2, -7], [6, -4], [7, 3], [1, 7], [-6, 4]], 0xb8803a); p.poly([[-5, -3], [-1, -6], [5, -3], [0, 1]], 0xffe08a); p.line(-4, 3, 4, -1, 0x7a1c34); }, { out: 0x2a0e1c, flash: d.warn > 0 ? [0xffffff, 0.8] : null });
      }
    }
    drawKnight(fb) {
      const x = this.knightX(), y = this.knightY(), F = this.finale, kd = this.kd, lift = this.knightLift();
      let rot = 0, dis = 0;
      if (F) { rot = F.pull ? Math.sin(this.t * 30) * 0.05 - 0.2 : -0.08; if (F.done > 0) dis = Math.min(0.55, F.done * 0.6); }
      else if (kd.phase === 'tell') rot = kd.type === 'dash' ? 0.1 : -0.16;
      else if (lift > 4) rot = (this.dodgeP() * (kd.type === 'double' ? 2 : 1) % 1 - 0.5) * 0.4;
      // 돌진 잔상
      if (kd.phase === 'dodge' && kd.type === 'dash') for (let i = 3; i >= 1; i--) ME.drawKnight(fb, x - i * 26, y, 1, { ph: this.gallop - i * 0.5, run: 1, t: this.t, rot, mono: [0xffd28a, 0xe8785a, 0xa83a5a][i - 1], a: 0.34 - i * 0.07 });
      fb.ell(x / 2, GROUND / 2 + 1, 26 - lift * 0.12, 3, 0x12061a, 0.5);
      const hit = this.stagger > 0 ? this.stagger / C.staggerTime : 0, jit = Math.floor(this.t * 20);
      ME.drawKnight(fb, x, y, 1, { ph: this.gallop * (F && !F.pull ? 0.6 : 1), run: F && F.pull ? 0.7 : 1, air: lift > 14, t: this.t, rot, dis,
        flash: hit > 0.8 ? [0xffffff, 0.85] : hit > 0 && Math.sin(this.t * 40) > 0 ? [0x78e6ff, 0.35] : null,
        glitch: hit > 0 || (F && F.pull) ? (yy) => { const n = ME.hash(Math.floor(yy / 3) * 5.3 + jit); return n > 0.8 ? (n - 0.9) * 90 * Math.max(hit, 0.35) : 0; } : null });
      // 맞힐수록 갑옷 틈으로 빛이 샌다
      for (let i = 0; i < this.frags * 3; i++) { const p = (this.t * 0.8 + ME.hash(i + 2)) % 1; fb.px(x / 2 + (ME.hash(i) - 0.5) * 26 - p * 22, y / 2 - 36 - ME.hash(i + 7) * 24 - p * 10, i % 3 ? 0xfff1c9 : 0x78e6ff, 1 - p); }
      this.txtMark.setText(kd.phase === 'tell' && !F ? kd.mark : '').setPosition(x, y - 150);
    }
    drawPlayer(fb) {
      const p = this.player, hurt = p.stun > 0;
      fb.ell(p.x / 2, GROUND / 2 + 1, Math.max(4, 11 - (GROUND - p.y) * 0.04), 2, 0x12061a, 0.5);
      ME.drawUndertaker(fb, p.x, p.y, { run: 1, ph: this.runPh, vy: p.onGround ? null : p.vy, t: this.t, flash: hurt && Math.floor(p.stun * 16) % 2 === 0 ? [0xff6a5a, 0.55] : null });
    }
    drawOrb(fb) {
      const o = this.orb;
      this.txtMash.setText('');
      if (!['offer', 'absorb', 'fade', 'charged'].includes(o.state)) return;
      const gp = this.gunPos(); let x = o.x, y = o.y, rad = 40, a = 1;
      if (o.state === 'fade') a = Math.max(0, o.timer / 0.4);
      if (o.state === 'absorb') rad = 40 - 22 * o.prog + o.kick * 10;
      if (o.state === 'charged') { x = gp.x; y = gp.y; rad = 22 + Math.sin(this.t * 10) * 3; }
      const X = x / 2, Y = y / 2, r = rad / 2;
      fb.glow(X, Y, r * 2, 0xffa850, 0.55 * a, 6);
      // 기억 구슬: 안에서 필름 조각이 돈다
      if (a > 0.3) { fb.ell(X, Y, r * 0.62, r * 0.62, 0xffc870, a); fb.ell(X, Y, r * 0.5, r * 0.5, 0xffe9b0, a); fb.ell(X - r * 0.12, Y - r * 0.12, r * 0.3, r * 0.3, 0xffffff, a); }
      for (let i = 0; i < 6; i++) { const q = this.t * 2.6 + i * Math.PI / 3, k = r * (0.85 + Math.sin(this.t * 4 + i) * 0.12); fb.rect(X + Math.cos(q) * k - 1, Y + Math.sin(q) * k * 0.6 - 1, 3, 2, i % 2 ? 0xfff6da : 0xe8785a, a); }
      if (o.state === 'offer') {
        const R = (24 + 66 * Math.max(0, o.life / C.captureRing)) / 2, near = Math.abs(o.life) <= C.judge;
        fb.ring(X, Y, 13, 1.2, 0x2a0e1c, 0.8); fb.ring(X, Y, 12, 1.2, 0xffffff);
        fb.ring(X, Y, R + 1.4, near ? 4 : 2.6, 0x1a0b1c, 0.55); fb.ring(X, Y, R, near ? 2.6 : 1.4, near ? 0x78e6ff : 0xffffff);
      }
      if (o.state === 'absorb') {
        const S = -Math.PI / 2, T2 = Math.PI * 2, tr = Math.max(0, o.mashT / C.mashTime);
        fb.ring(X, Y, 17, 4, 0x14081c, 0.6); if (o.prog > 0) fb.ring(X, Y, 17, 2.6, 0x78e6ff, 1, S, S + T2 * o.prog);
        if (tr > 0) fb.ring(X, Y, 22, 1.2, tr < 0.3 ? 0xff6a4a : 0xffffff, 0.9, S, S + T2 * tr);
        this.txtMash.setText('연타!').setPosition(x, y + 62).setScale(1);
      }
    }
    // 조등에서 뻗는 전파 줄기
    drawTether(fb, tx, ty, amp) {
      const g = this.gunPos(), dx = tx - g.x, dy = ty - g.y, len = Math.hypot(dx, dy), c = dx / len, s = dy / len;
      for (let k = 0; k < 3; k++) {
        let px = null, py = null;
        for (let i = 0; i <= len; i += 6) {
          const env = Math.sin(Math.PI * i / len), yy = (Math.sin(i * 0.06 + this.t * (20 + k * 7) + k * 2) * amp + (Math.random() - 0.5) * amp * 0.7) * env * (k ? 1.5 : 1);
          const x = (g.x + c * i - s * yy) / 2, y = (g.y + s * i + c * yy) / 2;
          if (px != null) { if (!k) fb.cap(px, py, 2.4, x, y, 2.4, 0x2a8ac0, 0.35); fb.line(px, py, x, y, k ? 0x4ac0ec : 0xe8fcff, k ? 0.75 : 1); }
          px = x; py = y;
        }
      }
      for (let i = 0; i < 8; i++) { const p = 1 - (this.t * 1.6 + i / 8) % 1; fb.rect((g.x + dx * p) / 2 - 1, (g.y + dy * p) / 2 - 1, 2, 2, i % 2 ? 0xfff1c9 : 0xffffff); }
    }
    drawWaves(fb) {
      const o = this.orb, F = this.finale;
      if (o.state === 'absorb') this.drawTether(fb, o.x, o.y, 9);
      if (F && F.pull && !F.done) this.drawTether(fb, this.knightX(), this.knightY() - 60, 13);
      for (const w of this.waves) { const a = Math.max(0, w.life / 0.45); if (w.full) fb.ring(w.x / 2, w.y / 2, w.r / 2, 2, 0x9ceeff, a); else fb.ring(w.x / 2, w.y / 2, w.r / 2, 1.6, 0x78e6ff, a, w.ang - 0.45, w.ang + 0.45); }
      for (const sh of this.shots) {
        const a = Math.atan2(sh.vy, sh.vx), X = sh.x / 2, Y = sh.y / 2;
        for (let i = 10; i >= 1; i--) fb.ell(X - Math.cos(a) * i * 5, Y - Math.sin(a) * i * 5, 5 - i * 0.42, 5 - i * 0.42, i > 5 ? 0x2a8ac0 : 0x78e6ff, 0.75 - i * 0.06);
        fb.glow(X, Y, 20, 0x6ad8ff, 0.7, 5); fb.ell(X, Y, 5.5, 5.5, 0xbff3ff); fb.ell(X, Y, 3.6, 3.6, 0xffffff);
        fb.ring(X, Y, 9, 1.6, 0xbff3ff, 0.9, a - 0.9, a + 0.9);
      }
    }
    drawHud(fb) {
      // 거리: 장의사(왼쪽)와 망자(오른쪽) 사이의 간격
      ME.frame(fb, 10, 7, 108, 27, 0x8a5a4a); const gr = Math.min(100, this.gap) / 100, bad = gr > 0.8;
      fb.rect(17, 22, 94, 5, 0x3a2236).rect(17, 22, 94 * gr, 5, bad ? 0xff5a48 : 0xe9a85a).rect(17, 22, 94 * gr, 1, bad ? 0xffb0a0 : 0xffe0a0).rect(17 + 94 * 0.8, 21, 1, 7, 0xff5a48, 0.8);
      const mx = 17 + 94 * gr; fb.rect(mx - 1, 20, 3, 9, 0xfff6da).rect(mx, 21, 1, 7, 0x7a1c34);
      // 주마등: 모은 만큼 필름 칸이 켜진다
      ME.frame(fb, ME.PW - 84, 7, 74, 27, 0x8a5a4a);
      for (let i = 0; i < C.fragMax; i++) { const x = ME.PW - 78 + i * 13, on = i < this.frags; fb.rect(x, 20, 11, 10, on ? 0xffe6b0 : 0x3a2236).rect(x + 1, 22, 9, 6, on ? 0xe8785a : 0x1c0e1c); if (on) fb.rect(x + 2, 25, 7, 3, 0x7a1c34).px(x + 7, 23, 0xffffff); for (let k = 0; k < 3; k++) fb.px(x + 2 + k * 3, 20, 0x14080f).px(x + 2 + k * 3, 29, 0x14080f); }
      // 주마등 공개: 망자가 맞은 순간부터 2.6초, 그 기억의 필름 한 칸과 문장
      let a = 0, n = 0; if (this.reveal) { a = Math.min(1, this.reveal.t / 0.5); n = this.reveal.n; }
      if (n) {
        const inn = Math.min(1, (2.6 - this.reveal.t) / 0.16), oy = Math.round((1 - inn) * -70 - (1 - a) * 70);
        ME.frame(fb, 134, 7 + oy, 228, 60, 0xffd28a); ME.drawFragment(fb, 143, 15 + oy, n, this.t);
        this.txtRevealT.setText('주마등 ' + n + ' / ' + C.fragMax).setY(28 + oy * 2); this.txtRevealS.setText(ME.FRAGMENTS[n - 1] || '').setY(48 + oy * 2);
      } else { this.txtRevealT.setText(''); this.txtRevealS.setText(''); }
      const F = this.finale; this.txtCenter.setText('');
      if (F && F.t > 0.5) {
        this.txtCenter.setAlpha(Math.min(1, (F.t - 0.5) * 1.5)).setText(F.done > 0 ? '망자를 붙잡았다' : (F.pull ? '끌어당기는 중, 놓지 마세요' : ''));
        if (!F.done) { const kx = this.knightX() / 2, ky = this.knightY() / 2 - 30, c = F.pull ? 0x78e6ff : 0xffffff; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const X = kx + sx * 38, Y = ky + sy * 42; fb.rect(sx < 0 ? X : X - 8, Y, 9, 1, c).rect(X, sy < 0 ? Y : Y - 8, 1, 9, c); }); }
      }
      if (this.overlay) { fb.rect(0, 0, ME.PW, ME.PH, 0x0c0612, 0.66); ME.frame(fb, 110, 78, 260, 104, 0xffd28a); }
      else this.updateCoach();
      if (!this.overlay) this.updateBubble();
      const m = this.mouse, on = this.orb.state === 'absorb' || this.orb.state === 'charged' || (F && F.pull); this.cursor.set(m.x, m.y, on, !ME.TOUCH || m.down);
    }
  }
  ME.ChaseScene = ChaseScene;
})();
