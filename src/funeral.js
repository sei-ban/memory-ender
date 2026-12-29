// 장례 구간 — 기사의 갑옷을 정해진 순서대로 뜯어내며(기억 장면 전환) 망자를 벗기고,
// 시네마틱으로 망자와 갈대밭이 사라진 뒤 현실의 방으로 돌아온다.
// 수치·문구는 config.js의 ME.FUNERAL / FUNERAL_PARTS / FUNERAL_CINEMA / FUNERAL_ROOM / FUNERAL_TEXT
(function () {
  const { W, H, GROUND } = ME;
  const KX = W * 0.62, KY = GROUND;          // 기사 기준점 (말 발밑)
  const UX = W * 0.18;                         // 장의사 위치
  const S = 1.5;                               // 기사 확대 배율

  class FuneralScene extends Phaser.Scene {
    constructor() { super('Funeral'); }

    create() {
      ME.sfx.bgmStart('funeral');
      this.events.once('shutdown', () => { ME.sfx.humOff(); ME.sfx.bgmStop(); });
      this.F = ME.FUNERAL;
      this.phase = 'armor';      // armor → ripping → memory → (반복) → cinema → dissolve → white → room
      this.t = 0;
      this.parts = ME.FUNERAL_PARTS.map(p => ({ ...p, ...this.partGeom(p.id), ox: 0, oy: 0, state: 'on', vx: 0, vy: 0, life: 1 }));
      this.grab = null;
      this.sparks = [];
      this.mem = null;
      this.drop = 0;            // 말이 사라지면 기사가 내려선다
      this.spiritA = 0;
      this.cine = null;         // { t }
      this.room = null;         // { t, look, tv }
      this.dt = 0; this.memAcc = 1;
      this.stage = new ME.Stage(this);
      const txt = (x, y, kind, color, depth) => ME.text(this, x, y, '', kind, color, { align: 'center', wordWrap: { width: W - 30 }, lineSpacing: 4 }).setOrigin(0.5).setDepth(depth).setAlpha(0);
      this.memText = txt(W / 2, H - 62, 'line', '#fff6e4', 21).setStroke('#0a0610', 6);
      this.cineText = txt(W / 2, 96, 'line', '#ffffff', 21).setStroke('#0a0c1c', 8);
      this.roomText = txt(W / 2, H - 58, 'line', '#eef2fa', 21).setStroke('#08060f', 6);
      this.memSkip = ME.text(this, W - 24, H - 14, ME.FUNERAL_TEXT.memSkip, 'small', '#b8a8a0').setOrigin(1, 1).setDepth(21).setAlpha(0);
      this.endText = ME.text(this, W / 2, H - 22, ME.FUNERAL_TEXT.end, 'small', '#9fb3c8').setOrigin(0.5).setAlpha(0).setDepth(21);
      this.cursor = new ME.Cursor(this); this.input.setDefaultCursor('none');

      this.pad = new ME.Pad(this); this.ptr = null;
      this.input.on('pointerdown', p => { if (this.pad.down(p)) return; this.ptr = p; this.onDown(this.at(p)); });
      this.input.on('pointerup', p => { if (!this.pad.up(p) && (!this.ptr || p === this.ptr)) this.onUp(); });
      this.coach = new ME.Coach(this, H - 30);
      this.cameras.main.fadeIn(900, 255, 255, 255);
    }

    at(p) { return { x: p.x / ME.Z, y: p.y / ME.Z, isDown: p.isDown }; }
    partGeom(id) {
      const g = ME.KNIGHT_PARTS[id];
      return { ax: KX + g.x * S, ay: KY + g.y * S, r: g.r * S };
    }
    // 기사 몸에 붙은 파츠는 말에서 내려서면 함께 내려간다
    partPos(q) { const dy = q.id === 'horse' ? 0 : this.drop * 40 * S; return { x: q.ax, y: q.ay + dy }; }
    nextPart() { return this.parts.find(q => q.state === 'on' || q.state === 'grab'); }

    onDown(p) {
      if (this.phase === 'memory') { if (this.mem && this.mem.t > 0.8) this.endMemory(); return; }
      if (this.phase !== 'armor') return;
      const q = this.nextPart(); if (!q) return;
      const pp = this.partPos(q);
      if (Math.hypot(p.x - pp.x, p.y - pp.y) < q.r * (ME.TOUCH ? 1.8 : 1.3)) { this.grab = { part: q, sx: p.x, sy: p.y }; q.state = 'grab'; ME.sfx.play('grab'); }
    }

    onUp() {
      if (!this.grab) return;
      const q = this.grab.part;
      if (q.state === 'grab') { q.state = 'on'; this.tweens.add({ targets: q, ox: 0, oy: 0, duration: 220, ease: 'Back.Out' }); }
      this.grab = null;
    }

    rip(q, dx, dy) {
      const d = Math.hypot(dx, dy) || 1, pp = this.partPos(q);
      q.state = 'off'; ME.sfx.play(q.id === 'horse' ? 'ripBig' : 'rip');
      if (q.id === 'horse') { q.vx = 0; q.vy = 0; this.burst(pp.x, pp.y, 60, true); this.tweens.add({ targets: this, drop: 1, duration: 500, ease: 'Bounce.Out' }); }
      else { q.vx = dx / d * 520; q.vy = dy / d * 520 - 200; this.burst(pp.x, pp.y, 26, true); }
      this.grab = null;
      this.phase = 'ripping';
      this.cameras.main.shake(180, 0.012);
      this.time.delayedCall(650, () => {
        this.cameras.main.flash(450, 255, 248, 230);
        this.mem = { part: q, t: 0 };
        this.phase = 'memory'; this.memAcc = 1; ME.sfx.play('memory');
        this.memText.setText(q.line).setAlpha(0);
        this.tweens.add({ targets: this.memText, alpha: 1, delay: 500, duration: 700 });
        this.tweens.add({ targets: this.memSkip, alpha: 0.8, delay: 1200, duration: 400 });
      });
    }

    endMemory() {
      this.mem = null;
      this.tweens.killTweensOf(this.memText); this.tweens.killTweensOf(this.memSkip);
      this.memText.setAlpha(0); this.memSkip.setAlpha(0);
      this.cameras.main.flash(350, 255, 248, 230);
      if (this.parts.every(p => p.state === 'off')) { this.phase = 'cinema'; this.cine = { t: 0, prog: 0, line: -1 }; }
      else this.phase = 'armor';
    }

    burst(x, y, n, data) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220;
        this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5 + Math.random() * 0.5, c: data && Math.random() < 0.5 ? 0x78e6ff : 0xffffff, g: 200 });
      }
    }

    update(time, deltaMs) {
      const dt = Math.min(deltaMs / 1000, 0.05);
      this.t += dt; this.dt = dt;
      const F = this.F, p = this.at(this.ptr || this.input.activePointer);
      this.pad.tick(); if (this.grab && !p.isDown) this.onUp();

      if (this.phase === 'armor' && this.grab) {
        const q = this.grab.part, dx = p.x - this.grab.sx, dy = p.y - this.grab.sy, d = Math.hypot(dx, dy);
        const k = q.id === 'horse' ? 0.2 : F.follow; // 말은 더 무겁다
        q.ox = dx * k + (Math.random() - 0.5) * d * 0.04;
        q.oy = dy * k + (Math.random() - 0.5) * d * 0.04;
        const pp = this.partPos(q);
        if (Math.random() < d / F.ripDist * 0.8) this.burst(pp.x + q.ox, pp.y + q.oy, 1, true);
        if (d > F.ripDist) this.rip(q, dx, dy);
      }

      if (this.phase === 'memory' && this.mem) { this.mem.t += dt; if (this.mem.t > F.memoryTime) this.endMemory(); }

      for (const q of this.parts) if (q.state === 'off') {
        if (q.id === 'horse') q.life -= dt * 1.6;          // 말은 빛으로 흩어진다
        else { q.ox += q.vx * dt; q.oy += q.vy * dt; q.vy += 900 * dt; q.life -= dt * 0.7; }
      }

      // 시네마틱: 데이터 망자 등장 → 조등을 대고 누르는 동안 마지막 독백이 진행 → 다 누르면 소멸
      if (this.phase === 'cinema') {
        const c = this.cine; c.t += dt;
        this.spiritA = Math.min(1, c.t / 1.2);
        const sx = KX, sy = KY - (110 - this.drop * 40) * S;
        const holding = c.t > 1.2 && p.isDown && Math.hypot(p.x - sx, p.y - sy) < F.spiritRadius;
        c.holding = holding;
        if (holding) ME.sfx.humOn(c.prog); else ME.sfx.humOff();
        if (holding) {
          c.prog = Math.min(1, c.prog + dt / F.spiritHold);
          if (Math.random() < 0.6) this.burst(sx + (Math.random() - 0.5) * 80, sy + (Math.random() - 0.5) * 140, 1, true);
          this.cameras.main.shake(60, 0.002 + c.prog * 0.005);
        }
        const lines = ME.FUNERAL_CINEMA;
        const idx = Math.min(lines.length - 1, Math.floor(c.prog * lines.length));
        if (c.prog > 0.01 && idx !== c.line) {
          c.line = idx; this.tweens.killTweensOf(this.cineText);
          this.cineText.setText(lines[idx]).setAlpha(0);
          this.tweens.add({ targets: this.cineText, alpha: 1, duration: 600 });
        }
        if (c.prog >= 1) {
          this.phase = 'dissolve'; this.diss = 0; ME.sfx.humOff(); ME.sfx.bgmStop(1.5); ME.sfx.play('dissolve');
          this.tweens.add({ targets: this.cineText, alpha: 0, delay: 1200, duration: 1200 });
        }
      }
      if (this.phase === 'dissolve') {
        this.diss = Math.min(1, this.diss + dt / F.dissolve);
        // 망자가 빛 조각으로 위로 흩어진다
        if (Math.random() < 0.9 * (1 - this.diss)) {
          const sx = KX + (Math.random() - 0.5) * 80, sy = KY - 110 * S + (Math.random() - 0.5) * 140;
          this.sparks.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 30, vy: -60 - Math.random() * 80, life: 1.5, c: Math.random() < 0.5 ? 0x78e6ff : 0xffffff, g: -10 });
        }
        if (this.diss >= 1) {
          this.phase = 'white';
          this.cameras.main.fadeOut(1400, 255, 255, 255);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.time.delayedCall(F.roomDelay * 1000, () => {
              this.phase = 'room'; this.room = { t: 0, beat: -1, look: 0, tv: 0 };
              this.cameras.main.fadeIn(1600, 255, 255, 255);
            });
          });
        }
      }

      // 현실의 방: 연인의 짧은 장면들
      if (this.phase === 'room' && this.room) {
        const r = this.room; r.t += dt;
        const beats = ME.FUNERAL_ROOM;
        for (let i = r.beat + 1; i < beats.length; i++) {
          if (r.t >= beats[i].at) {
            r.beat = i;
            this.tweens.killTweensOf(this.roomText);
            this.roomText.setText(beats[i].text).setAlpha(0); ME.sfx.play('line');
            this.tweens.add({ targets: this.roomText, alpha: 1, duration: 900 });
            const act = beats[i].act;
            if (act === 'look') this.tweens.add({ targets: r, look: 0.5, duration: 1200 });
            if (act === 'tv') this.tweens.add({ targets: r, tv: 1, duration: 600 });
            if (act === 'lookLeft') this.tweens.add({ targets: r, look: -1, duration: 1400 });
          } else break;
        }
        const last = beats[beats.length - 1].at;
        if (r.t > last + 3.5 && this.endText.alpha === 0) {
          ME.sfx.play('end');
          this.tweens.add({ targets: this.endText, alpha: 1, duration: 800, onComplete: () => this.input.once('pointerup', () => this.scene.start('Title')) });
        }
      }

      for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += s.g * dt; s.life -= dt; }
      this.sparks = this.sparks.filter(s => s.life > 0);
      this.draw();
    }

    // ---------- 그리기 (도트 화면) ----------
    draw() {
      const fb = this.stage.fb, m = this.at(this.ptr && ME.TOUCH ? this.ptr : this.input.activePointer), see = !ME.TOUCH || m.isDown;
      if (this.phase === 'room') { this.coach.set(null); this.cursor.set(m.x, m.y, false, see && this.endText.alpha > 0); ME.drawEnding(fb, this.room, this.room.t); this.stage.present(this.dt); return; }
      if (this.phase === 'memory' && this.mem) { // 옛 필름처럼 초당 24장으로 그린다
        this.memAcc += this.dt; this.coach.set(null); this.cursor.set(m.x, m.y, false, see);
        if (this.memAcc >= 1 / 24) { this.memAcc = Math.min(this.memAcc - 1 / 24, 1 / 24); ME.drawMemory(fb, this.mem.part.scene, this.mem.t); this.stage.present(this.dt); }
        return;
      }
      const removed = this.parts.filter(q => q.state === 'off').length, t = this.t;
      const diss = this.phase === 'dissolve' || this.phase === 'white' ? this.diss : 0;
      // 갑옷을 하나 벗길 때마다 영화 속 색이 빠지고 밤이 온다
      this.cold = (this.cold || 0) + ((removed / this.parts.length) - (this.cold || 0)) * Math.min(1, this.dt * 2); const c = this.cold;
      const gone = diss > 0 ? (i) => Math.max(0, Math.min(1, (diss * 1.25 - ME.hash(i * 3.3)) * 5)) : null;
      ME.drawSunset(fb, { scroll: 620, t, wind: 1 - c * 0.7, gone });
      fb.ell(KX / 2, GROUND / 2 + 2, removed >= 3 ? 14 : 38, 3, 0x12061a, 0.5 * (1 - diss));
      ME.drawUndertaker(fb, UX, GROUND, { t, a: 1, dis: diss * 1.1, rim: ME.mix(0xffb066, 0x9ab8ff, c) });
      this.drawKnight(fb, c);
      ME.drawFrontReeds(fb, 620, t, 1, gone);
      const l = (a, b) => a + (b - a) * c;
      fb.grade({ sat: l(1, 0.22), mul: [l(1, 0.36), l(1, 0.44), l(1, 0.7)], vig: 0.55 + c * 0.35, white: 0 });
      // 색이 빠진 뒤에도 조등만은 켜져 있다
      const gx = (UX + 39) / 2, gy = (GROUND - 39) / 2; if (diss < 1) { fb.glow(gx, gy, 34, 0x4ac8f0, (0.25 + c * 0.35) * (1 - diss), 5); fb.rect(gx - 2, gy - 3, 5, 7, 0xe8fcff, 1 - diss); }
      if (this.spiritA > 0) ME.drawSpirit(fb, KX, KY - (110 - this.drop * 40) * S, 1, { a: this.spiritA, prog: this.cine ? this.cine.prog : 0, diss, t });
      const sx = KX / 2, sy = (KY - (110 - this.drop * 40) * S) / 2;
      if (this.phase === 'cinema' && this.cine.holding) for (let i = 0; i < 9; i++) { const k = (t * 1.3 + i / 9) % 1, a = Math.atan2(sy - gy, sx - gx); fb.ring(gx + (sx - gx) * k, gy + (sy - gy) * k, 4 + k * 20, 1.8, 0x8feaff, 0.9 * (1 - k), a - 1, a + 1); }
      for (const s of this.sparks) { const z = s.life > 0.4 ? 2 : 1; fb.rect(s.x / 2, s.y / 2, z, z, s.c, Math.min(1, s.life * 2)); }
      if (diss > 0) fb.grade({ white: diss * diss * 0.85 });
      if (this.phase === 'cinema' && this.cine.prog > 0) fb.rect(W / 4 - 81, H / 2 - 41, 162, 4, 0x080a18).rect(W / 4 - 80, H / 2 - 40, 160 * this.cine.prog, 2, 0xe8fcff);

      // 다음에 뜯어낼 갑옷, 마지막에 누를 곳
      const pulse = Math.sin(t * 5), target = (x, y, r) => { fb.ring(x, y, r + 1, 3.4, 0x0a0612, 0.5); for (let i = 0; i < 4; i++) { const q = t * 0.9 + i * Math.PI / 2; fb.ring(x, y, r + pulse, 2, 0xffffff, 1, q, q + 1); } fb.ring(x, y, r + 4 + pulse, 1, 0x78e6ff, 0.8); };
      const nq = this.phase === 'armor' && !this.grab ? this.nextPart() : null;
      if (nq) { const pp = this.partPos(nq); target(pp.x / 2, pp.y / 2, nq.r / 2 + 2); }
      if (this.phase === 'cinema' && this.cine.t > 1.2 && !this.cine.holding && this.cine.prog < 1) target(sx, sy, 20);
      if (this.grab) { // 붙잡은 곳과 손 사이의 팽팽한 줄. 뜯어지기 직전일수록 붉다
        const q = this.grab.part, pp = this.partPos(q), d = Math.min(1, Math.hypot(m.x - this.grab.sx, m.y - this.grab.sy) / this.F.ripDist), x = (pp.x + q.ox) / 2, y = (pp.y + q.oy) / 2, col = ME.mix(0x78e6ff, 0xff5a48, d);
        fb.cap(x, y, 2, m.x / 2, m.y / 2, 2, 0x0a0612, 0.4); fb.line(x + (Math.random() - 0.5) * d * 3, y, m.x / 2, m.y / 2, col); fb.ring(x, y, q.r / 2, 1.4, col, 0.9); fb.ring(m.x / 2, m.y / 2, 11, 3, col, 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * d);
      }
      let step = null;
      if (this.phase === 'armor' && nq) step = { icon: 'drag', text: removed ? '다음 빛나는 갑옷도 눌러서 끌어당기세요' : '빛나는 갑옷을 마우스로 꾹 누른 채 바깥쪽으로 끌어당기세요' };
      else if (this.phase === 'armor' && this.grab) step = { icon: 'drag', text: '놓지 말고 더 멀리 끌어당기세요' };
      else if (this.phase === 'cinema' && this.cine.t > 1.2 && this.cine.prog < 1) step = { icon: 'hold', text: this.cine.holding ? '그대로 누르고 있으세요' : '빛나는 망자를 겨누고 마우스를 꾹 누르고 있으세요' };
      this.coach.set(step); this.coach.draw(fb, this.dt);
      this.cursor.set(m.x, m.y, !!this.grab || (this.phase === 'cinema' && this.cine.holding), see && !(this.phase === 'dissolve' || this.phase === 'white'));
      this.stage.present(this.dt);
    }
    drawKnight(fb, cold) {
      const body = 1 - this.spiritA; if (body <= 0) return;
      const parts = {}, nq = this.phase === 'armor' ? this.nextPart() : null;
      for (const q of this.parts) parts[q.id] = { a: q.state === 'off' ? Math.max(0, q.life) : body, ox: q.ox, oy: q.oy, lit: q === nq ? 0.18 + Math.sin(this.t * 5) * 0.14 : 0 };
      ME.drawKnight(fb, KX + (this.grab ? (Math.random() - 0.5) * 3 : 0), KY, S, { body, parts, drop: this.drop, cold, t: this.t });
    }
  }

  ME.FuneralScene = FuneralScene;
})();
