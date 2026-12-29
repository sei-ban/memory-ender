// 터치 조작: 휴대폰과 태블릿에서만 나온다. PC 조작은 그대로다
// 추리: 왼쪽을 밀면 이동, 오른쪽을 누른 채 밀면 그쪽으로 조등을 비춘다 / 추격: 왼쪽은 점프, 나머지는 화면을 직접 누른다 / 장례: 갑옷을 손가락으로 끌어당긴다
(function () {
  const { W, H } = ME, coarse = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;
  ME.TOUCH = !!coarse;
  // 터치가 되는 노트북: 마지막에 쓴 도구를 따라간다
  const sync = () => { document.body.classList.toggle('touch', ME.TOUCH); };
  window.addEventListener('pointerdown', (e) => { const v = e.pointerType === 'touch'; if (v !== ME.TOUCH && (v || e.pointerType === 'mouse')) { ME.TOUCH = v; sync(); } }, true);
  sync();

  // ---------- 터치용 문구: PC 문구를 바꿔 끼운다 (일본어는 lang.js에서 다시 옮긴다) ----------
  const TEXT = {
    '클릭해서 계속': '눌러서 계속', '클릭하면 처음으로': '누르면 처음으로', 'クリックで次へ': 'タップで次へ', 'クリックでタイトルへ': 'タップでタイトルへ',
    '오버플로우 발생. 장례 거부자가 주변인의 기억을 덮어쓰고 있다.\n망자의 집에 도착했다. 흔적을 찾아 망자가 숨은 곳을 밝혀라.\n\nWASD나 방향키로 이동, 마우스를 누르고 있으면 조등 전파로 탐색':
      '오버플로우 발생. 장례 거부자가 주변인의 기억을 덮어쓰고 있다.\n망자의 집에 도착했다. 흔적을 찾아 망자가 숨은 곳을 밝혀라.\n\n화면 왼쪽을 밀어 이동, 오른쪽을 누른 채 밀면 조등 전파로 탐색',
    'オーバーフロー発生。葬儀を拒んだ亡者が、身近な人の記憶を上書きしている。\n亡者の家に着いた。痕跡を探し、亡者の隠れ場所を突き止めろ。\n\nWASDか矢印キーで移動、マウスを押し続けると弔いの灯の電波で探索':
      'オーバーフロー発生。葬儀を拒んだ亡者が、身近な人の記憶を上書きしている。\n亡者の家に着いた。痕跡を探し、亡者の隠れ場所を突き止めろ。\n\n画面の左側をスライドで移動、右側を押したままスライドで弔いの灯の電波を向けて探索',
    'WASD 또는 방향키로 방 안을 걸어 보세요': '화면 왼쪽을 누른 채 밀어서 걸어 보세요',
    '마우스로 조등을 겨눠 보세요. 신호 막대가 차오르는 쪽에 흔적이 있습니다': '오른쪽을 누른 채 밀어 조등을 돌려 보세요. 신호가 차오르는 쪽에 흔적이 있습니다',
    '신호가 강한 쪽을 겨누고 마우스 왼쪽 버튼을 꾹 누르고 있으세요': '오른쪽을 누른 채 신호가 강한 쪽으로 밀고 계세요',
    'TV 가까이 가서 TV를 겨누고 마우스를 꾹 눌러 출입구를 여세요': 'TV 가까이 가서 오른쪽을 누른 채 TV 쪽으로 밀어 출입구를 여세요',
    '스페이스로 점프, 링이 겹치는 순간 클릭하면 포착\n연타로 흡수하고, 망자를 조준해 클릭하면 발사\n\n클릭해서 추격 시작': '왼쪽을 누르면 점프, 링이 겹치는 순간 구슬을 누르면 포착\n연타로 흡수하고, 망자를 누르면 발사\n\n눌러서 추격 시작',
    '망자를 겨누고 마우스를 꾹 누른 채 버티세요': '망자를 꾹 누른 채 버티세요',
    '앞에 함정! 스페이스로 뛰어넘으세요': '앞에 함정! 왼쪽을 눌러 뛰어넘으세요',
    '빛 구슬의 바깥 링이 줄어들어 겹치는 순간 클릭': '바깥 링이 줄어들어 겹치는 순간 구슬을 누르세요',
    '마우스를 빠르게 연타해서 기억을 빨아들이세요': '화면 오른쪽을 빠르게 연타해서 기억을 빨아들이세요',
    '망자를 겨누고 클릭해서 기억을 쏘세요': '망자를 눌러서 기억을 쏘세요',
    '모은 주마등은 유지됩니다\n클릭해서 다시 추격': '모은 주마등은 유지됩니다\n눌러서 다시 추격',
    '빛나는 갑옷을 마우스로 꾹 누른 채 바깥쪽으로 끌어당기세요': '빛나는 갑옷을 누른 채 바깥쪽으로 끌어당기세요',
    '빛나는 망자를 겨누고 마우스를 꾹 누르고 있으세요': '빛나는 망자를 꾹 누르고 있으세요',
    'WASD나 방향키로 이동, 마우스를 누르고 있으면 탐색\n스페이스로 점프, 마우스로 포착, 연타, 발사\n마우스로 갑옷을 붙잡고 끌어당기기\nM으로 소리 켜고 끄기, 게임 중 Esc로 타이틀': '왼쪽을 밀어 이동, 오른쪽을 누른 채 밀어 탐색\n왼쪽을 눌러 점프, 화면을 눌러 포착, 연타, 발사\n갑옷을 누른 채 끌어당기기\n게임 중 오른쪽 위 X를 두 번 누르면 타이틀',
  };
  const base = ME.t;
  ME.t = (s) => base(ME.TOUCH && TEXT[s] || s);

  // ---------- 화면 위 조작판 ----------
  const EX = W - 38, EY = 98, EDGE = W * 0.42, JUMP = 300, REACH = 44;
  // 게임 화면 밖으로 나간 손가락은 Phaser가 따라가지 않아, 위치를 직접 기록한다
  const RAW = {};
  ['touchstart', 'touchmove'].forEach(k => window.addEventListener(k, (e) => { const c = document.querySelector('#game canvas'); if (!c) return; const r = c.getBoundingClientRect(); for (const q of e.changedTouches) RAW[q.identifier] = { x: (q.clientX - r.left) / r.width * W, y: (q.clientY - r.top) / r.height * H }; }, { capture: true, passive: true }));
  const where = (p) => (p.wasTouch && RAW[p.identifier]) || { x: p.x / ME.Z, y: p.y / ME.Z };
  // o: { sticks, jump, active() } active가 아닐 때는 화면을 누르는 것이 그대로 게임에 전달된다
  ME.Pad = class {
    constructor(scene, o) { this.s = scene; this.o = o || {}; this.L = null; this.R = null; this.J = null; this.jumpQ = false; this.X = null; this.exitT = 0; scene.stage.overlay = (fb, dt) => this.draw(fb, dt);
      // 게임 화면 양옆의 빈 곳(긴 휴대폰)을 눌러도 똑같이 받는다
      [['pointerdownoutside', 'pointerdown'], ['pointerupoutside', 'pointerup']].forEach(([from, to]) => scene.input.on(from, p => { if (ME.TOUCH) scene.input.emit(to, p); }));
    }
    on() { return ME.TOUCH && (!this.o.active || this.o.active()); }
    down(p) {
      if (!ME.TOUCH) return false;
      const { x, y } = where(p);
      if (Math.hypot(x - EX, y - EY) < 32) { this.X = p; if (this.exitT > 0) ME.toTitle(); else { this.exitT = 2.2; ME.sfx.play('ui'); } return true; }
      if (!this.on()) return false;
      if (this.o.sticks) { const k = x < EDGE ? 'L' : 'R'; if (!this[k]) this[k] = { p, ox: x, oy: y, dx: 0, dy: 0 }; return true; }
      if (this.o.jump && x < JUMP) { this.J = p; this.jumpQ = true; return true; }
      return false;
    }
    move(p) {
      if (!ME.TOUCH) return false;
      for (const k of ['L', 'R']) { const s = this[k]; if (s && s.p === p) { const w = where(p); s.dx = w.x - s.ox; s.dy = w.y - s.oy; const d = Math.hypot(s.dx, s.dy); if (d > REACH) { s.ox += s.dx * (1 - REACH / d); s.oy += s.dy * (1 - REACH / d); s.dx *= REACH / d; s.dy *= REACH / d; } return true; } }
      return p === this.J || p === this.X;
    }
    up(p) {
      let hit = false; for (const k of ['L', 'R']) if (this[k] && this[k].p === p) { this[k] = null; hit = true; }
      if (this.J === p) { this.J = null; hit = true; } if (this.X === p) { this.X = null; hit = true; }
      return hit;
    }
    // 전화가 오거나 화면이 바뀌어 손을 뗀 신호를 놓쳐도 계속 눌린 채로 있지 않게 한다
    tick() { const off = !this.on(); for (const k of ['L', 'R']) { if (this[k] && (off || !this[k].p.isDown)) this[k] = null; if (this[k]) this.move(this[k].p); } if (this.J && !this.J.isDown) this.J = null; if (off) this.jumpQ = false; }
    // 민 방향과 세기(0~1). 아주 조금 민 것은 무시한다
    vec(k) { const s = this[k]; if (!s) return null; const d = Math.hypot(s.dx, s.dy); return d < 9 ? { x: 0, y: 0, m: 0 } : { x: s.dx / d, y: s.dy / d, m: Math.min(1, d / 34) }; }
    jump() { const j = this.jumpQ; this.jumpQ = false; return j; }
    draw(fb, dt) {
      if (this.exitT > 0) this.exitT -= dt || 0;
      if (!ME.TOUCH) { if (this.exitTxt) this.exitTxt.setText(''); return; }
      const C = 0xf4ead8, G = 0xffd28a, hot = this.exitT > 0, x = EX / 2, y = EY / 2;
      ME.frame(fb, x - 11, y - 11, 22, 22, hot ? G : 0x9a90a6); for (let i = -4; i <= 4; i++) fb.rect(x + i, y + i, 2, 1, hot ? G : C, 0.9).rect(x + i, y - i, 2, 1, hot ? G : C, 0.9);
      if (!this.exitTxt) this.exitTxt = ME.text(this.s, EX - 28, EY, '', 'small', '#ffd28a').setOrigin(1, 0.5).setStroke('#0a0612', 5).setDepth(45);
      this.exitTxt.setText(hot ? '한 번 더 누르면 타이틀로' : '');
      if (!this.on()) return;
      const stick = (k, hx, hy, arrow) => {
        const s = this[k], cx = (s ? Math.max(40, Math.min(W - 40, s.ox)) : hx) / 2, cy = (s ? Math.max(40, Math.min(H - 40, s.oy)) : hy) / 2, a = s ? 0.9 : 0.4;
        fb.ell(cx, cy, 24, 24, 0x0e0814, s ? 0.35 : 0.22); fb.ring(cx, cy, 24, 1.5, C, a * 0.8);
        const kx = cx + (s ? s.dx / 2 : 0), ky = cy + (s ? s.dy / 2 : 0); fb.ell(kx, ky, 10, 10, s ? G : C, a * 0.8); fb.ring(kx, ky, 10, 1.2, 0x0e0814, a);
        if (arrow) for (let i = 0; i < 4; i++) { fb.rect(cx - i, cy - 20 + i, i * 2 + 1, 1, C, a).rect(cx - i, cy + 20 - i, i * 2 + 1, 1, C, a).rect(cx - 20 + i, cy - i, 1, i * 2 + 1, C, a).rect(cx + 20 - i, cy - i, 1, i * 2 + 1, C, a); }
        else { fb.rect(kx - 3, ky - 4, 6, 8, 0x3a6a86, a).rect(kx - 2, ky - 3, 4, 6, 0xaef0ff, a); }   // 조등
      };
      if (this.o.sticks) { stick('L', 92, H - 116, true); stick('R', W - 92, H - 92, false); }
      if (this.o.jump) { const on = !!this.J, cx = 41, cy = H / 2 - 41, a = on ? 1 : 0.55; fb.ell(cx, cy, 24, 24, on ? 0x8a2f48 : 0x0e0814, on ? 0.8 : 0.4); fb.ring(cx, cy, 24, 2, on ? G : C, a); for (let i = 0; i < 8; i++) fb.rect(cx - i, cy - 9 + i, i * 2 + 1, 1, on ? G : C, a); fb.rect(cx - 3, cy - 1, 7, 9, on ? G : C, a); }
    }
  };

  // ---------- 가로 화면: 세로로 들면 안내를 띄우고 게임을 멈춘다 ----------
  const box = document.createElement('div'); box.id = 'rotate'; box.innerHTML = '<svg width="96" height="72" viewBox="0 0 32 24" shape-rendering="crispEdges"><path fill="#ffd28a" d="M3 5h26v14H3z"/><path fill="#24101e" d="M6 7h20v10H6z"/><path fill="#ffb868" d="M6 13h20v4H6z"/><path fill="#fff4dc" d="M13 9h6v4h-6z"/></svg><p></p>'; document.body.appendChild(box);
  let asleep = false;
  const turn = () => {
    const show = ME.TOUCH && window.innerHeight > window.innerWidth, g = window.__meGame;
    box.style.display = show ? 'flex' : 'none'; box.lastChild.textContent = ME.LANG === 'ja' ? '画面を横向きにしてください' : '화면을 가로로 돌려 주세요';
    if (g && g.loop && show !== asleep) { asleep = show; if (show) { g.loop.sleep(); ME.sfx.sleep(true); } else { g.loop.wake(); ME.sfx.sleep(document.hidden); g.scale.refresh(); } }
  };
  ME.checkTurn = turn; window.addEventListener('resize', () => { turn(); setTimeout(turn, 300); }); turn();
  document.addEventListener('visibilitychange', () => ME.sfx.sleep(document.hidden || asleep));

  // 시작할 때 전체 화면과 가로 고정을 요청한다. 안 되는 기기(아이폰 등)에서는 그대로 진행한다
  ME.goFull = () => {
    if (!ME.TOUCH || !document.fullscreenEnabled || document.fullscreenElement) return;
    const r = document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    if (r && r.then) r.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
  };
})();
