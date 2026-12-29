// 메모리 엔더 — 씬 구성 (개발 빌드)
// Title → Investigate(추리) → Chase(추격) → Funeral(장례)
(function () {
  const { W, H } = ME;

  class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
      this.leaving = false; this.t = 0; this.btns = []; this.layers = { base: [], set: [] }; this.settings = false;
      this.stage = new ME.Stage(this);
      this.input.setDefaultCursor('default');   // 추격, 추리에서 숨긴 커서를 되돌림
      const go = (key) => {
        if (this.leaving) return; this.leaving = true; ME.goFull();
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
      };
      // 버튼과 글자는 타이틀(base)과 설정 창(set) 가운데 한쪽에 속한다. 한 번에 한쪽만 보인다
      let layer = 'base';
      const text = (...a) => { const t = ME.text(this, ...a); this.layers[layer].push(t); return t; };
      const button = (x, y, w, label, kind, fn, sel) => {
        const b = { x, y, w, h: 32, on: false, layer, sel }; this.btns.push(b);
        const t = text(x, y, label, kind, '#ffe9cf').setOrigin(0.5);
        const z = this.add.zone(x, y, w, ME.TOUCH ? 44 : 32).setInteractive({ useHandCursor: true }).on('pointerover', () => { b.on = true; t.setColor('#ffffff'); }).on('pointerout', () => { b.on = false; t.setColor('#ffe9cf'); }).on('pointerup', () => { b.on = false; fn(); });
        this.layers[layer].push(z);
      };
      const click = () => { ME.sfx.unlock(); ME.sfx.play('ui'); };
      text(W / 2, 128, '메모리 엔더', 'logo', '#fff4dc').setOrigin(0.5).setStroke('#3a1030', 12).setShadow(0, 6, '#1a0820', 0, true, true);
      text(W / 2, 174, 'MEMORY ENDER', 'head', '#ffc89a').setOrigin(0.5).setStroke('#3a1030', 6);
      // 처음부터 시작
      button(W / 2, 252, 190, '처음부터 시작', 'body', () => { click(); go('Investigate'); });
      // 챕터 선택: 배포 빌드에서도 표시 (면접관이 원하는 구간을 바로 볼 수 있게, 11/23)
      text(W / 2, 468, '챕터 선택', 'small', '#e8b090').setOrigin(0.5);
      [['1. 추리', 'Investigate'], ['2. 추격', 'Chase'], ['3. 장례', 'Funeral']].forEach(([label, key], i) => button(W / 2 + (i - 1) * 118, 494, 106, label, 'small', () => { click(); go(key); }));
      // 설정 버튼에는 두 언어를 함께 적는다 (한국어를 모르는 사람도 언어를 바꿀 수 있게)
      button(W - 84, 32, 128, '설정 / 設定', 'small', () => { click(); this.openSettings(true); });
      // 포트폴리오 사이트로 돌아가는 버튼은 포트폴리오용 주소에만 둔다. 공개용(play/)에는 없다
      if (!window.ME_PUBLIC) button(96, 32, 160, '포트폴리오 사이트로', 'small', () => { window.location.href = 'https://kim-junhyeon.github.io/'; });
      if (!ME.TOUCH) text(W - 20, H - 16, 'Esc: 설정', 'small', '#c08a88').setOrigin(1, 1);

      // ---------- 설정 창 ----------
      layer = 'set';
      const P = this.panel = { x: 190, y: 56, w: 580, h: 428 }, LX = P.x + 40, CX = P.x + 150; let y = P.y + 36;
      text(W / 2, y, '설정', 'title', '#fff0cf').setOrigin(0.5); y += 50;
      const label = (s) => text(LX, y, s, 'body', '#ffd9b0').setOrigin(0, 0.5);
      label('언어');
      [['한국어', 'ko'], ['日本語', 'ja']].forEach(([s, lang], i) => button(CX + 60 + i * 132, y, 120, s, 'small', () => { if (ME.LANG === lang) return; click(); ME.setLang(lang); ME.checkTurn(); this.reopen = true; this.scene.restart(); }, () => ME.LANG === lang));
      y += 44; label('소리');
      [['켜기', false], ['끄기', true]].forEach(([s, m], i) => button(CX + 60 + i * 132, y, 120, s, 'small', () => { if (ME.sfx.isMuted() !== m) ME.sfx.toggleMute(); click(); }, () => ME.sfx.isMuted() === m));
      y += 44; label('음량');
      const bar = this.bar = { x: CX, y, w: 252 }, setVol = (p) => { const v = Math.max(0, Math.min(10, Math.ceil((p.x / ME.Z - bar.x) / bar.w * 10))); if (v === ME.sfx.volume()) return; ME.sfx.setVolume(v); if (v && ME.sfx.isMuted()) ME.sfx.toggleMute(); click(); };
      this.layers.set.push(this.add.zone(bar.x + bar.w / 2, y, bar.w + 24, 32).setInteractive({ useHandCursor: true }).on('pointerdown', setVol).on('pointermove', (p) => { if (p.isDown) setVol(p); }));
      this.volText = text(bar.x + bar.w + 24, y, '', 'body', '#ffe9cf').setOrigin(0, 0.5);
      if (document.fullscreenEnabled) {   // 전체 화면이 막힌 곳에서는 줄을 빼 둔다
        y += 44; label('화면');
        [['창 모드', false], ['전체 화면', true]].forEach(([s, f], i) => button(CX + 60 + i * 132, y, 120, s, 'small', () => { if (!!document.fullscreenElement === f) return; click(); const r = f ? document.documentElement.requestFullscreen() : document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); }, () => !!document.fullscreenElement === f));
      }
      y += 34; this.lineY = y; y += 14;
      text(LX, y, '추리\n추격\n장례\n공통', 'small', '#ffc89a', { lineSpacing: 7 });
      text(CX, y, 'WASD나 방향키로 이동, 마우스를 누르고 있으면 탐색\n스페이스로 점프, 마우스로 포착, 연타, 발사\n마우스로 갑옷을 붙잡고 끌어당기기\nM으로 소리 켜고 끄기, 게임 중 Esc로 타이틀', 'small', '#f0dcc8', { lineSpacing: 7 });
      button(W / 2, P.y + P.h - 32, 140, '닫기', 'small', () => { click(); this.openSettings(false); });
      const back = !!this.reopen; this.reopen = false;   // 언어를 바꾸면 설정 창이 열린 채로 다시 그린다
      this.openSettings(back);
      if (!back) this.cameras.main.fadeIn(600, 0, 0, 0);
    }
    openSettings(on) {
      if (this.leaving) return;
      this.settings = on; this.btns.forEach(b => { b.on = false; });
      for (const k of ['base', 'set']) this.layers[k].forEach(o => { const show = (k === 'set') === on; o.setVisible(show); if (o.input) o.input.enabled = show; });
      this.input.setDefaultCursor('default');
    }
    update(time, dms) {
      const dt = Math.min(0.05, dms / 1000), fb = this.stage.fb; this.t += dt; const t = this.t;
      ME.drawSunset(fb, { scroll: 520 + t * 14, t, wind: 1.2 + Math.sin(t * 0.5) * 0.8 });
      // 갈대밭 끝에 멈춰 선 망자와, 뒤를 밟는 장의사
      fb.ell(392, GY + 1, 26, 3, 0x12061a, 0.5); fb.ell(86, GY + 1, 10, 2, 0x12061a, 0.5);
      ME.drawKnight(fb, 784, ME.GROUND, 1.15, { t }); ME.drawUndertaker(fb, 172, ME.GROUND, { t });
      for (let i = 0; i < 40; i++) { const x = ((ME.hash(i) * 520 + t * (6 + ME.hash(i + 2) * 14)) % 520) - 20, y = 90 + ME.hash(i + 5) * 130 + Math.sin(t + i) * 5; fb.px(x, y, 0xffe6b0, 0.4 + 0.4 * Math.sin(t * 2 + i)); }
      ME.drawFrontReeds(fb, 520 + t * 14, t, 1.2);
      fb.grade({ vig: 0.6 });
      if (this.settings) {
        const P = this.panel, B = this.bar, v = ME.sfx.isMuted() ? 0 : ME.sfx.volume();
        fb.rect(0, 0, ME.PW, ME.PH, 0x0c0612, 0.6); ME.frame(fb, P.x / 2, P.y / 2, P.w / 2, P.h / 2, 0xffd28a); fb.rect(P.x / 2 + 2, P.y / 2 + 2, P.w / 2 - 4, P.h / 2 - 4, 0x24101e, 0.7);
        fb.rect(P.x / 2 + 18, this.lineY / 2, P.w / 2 - 36, 1, 0x8a5a4a);
        for (let i = 0; i < 10; i++) { const x = B.x / 2 + i * B.w / 20, on = i < v; fb.rect(x, B.y / 2 - 5, B.w / 20 - 2, 10, on ? 0xe9a85a : 0x3a2236); if (on) fb.rect(x, B.y / 2 - 5, B.w / 20 - 2, 1, 0xffe0a0); }
        this.volText.setText(String(v));
      }
      for (const b of this.btns) { if ((b.layer === 'set') !== this.settings) continue; const x = (b.x - b.w / 2) / 2, y = (b.y - b.h / 2) / 2, hi = b.on || (b.sel && b.sel()); ME.frame(fb, x, y, b.w / 2, b.h / 2, hi ? 0xffe6b0 : 0xc07a5a); if (hi) fb.rect(x + 1, y + 1, b.w / 2 - 2, b.h / 2 - 2, 0x8a2f48, 0.8); }
      this.stage.present(dt);
    }
  }
  const GY = ME.GROUND / 2;

  // 타이틀에서 Esc는 설정 창을 열고 닫는다. 다른 장면에서는 Esc를 누르면 타이틀로 (챕터 선택과 함께 배포 빌드에도 유지)
  // (11/24: Esc를 연달아 누르거나 장면 전환 중에 누르면 화면이 검게 멈추던 문제 → 반복 입력 무시, 0.6초 간격, 전환 중인 장면까지 정리)
  let escAt = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat || !window.__meGame) return;
    const now = performance.now(); if (now - escAt < 600) return;
    const g = window.__meGame, title = g.scene.getScene('Title');
    if (title.sys.isActive() && !title.leaving) { ME.sfx.unlock(); ME.sfx.play('ui'); title.openSettings(!title.settings); return; }
    escAt = now; ME.toTitle();
  });
  ME.toTitle = () => {
    const g = window.__meGame, title = g.scene.getScene('Title');
    ME.sfx.bgmStop(); ME.sfx.humOff(); if (ME.sfx.pullOff) ME.sfx.pullOff();
    g.scene.scenes.forEach(sc => { if (sc.scene.key !== 'Title' && (sc.sys.isActive() || sc.sys.isPaused() || sc.sys.isVisible())) sc.scene.stop(); });
    if (title.sys.isActive()) title.scene.restart(); else g.scene.start('Title');
  };

  // 화면이 출력 크기보다 작으면 부드럽게 줄이고, 크면 도트를 또렷하게 키운다
  const crisp = () => { const c = document.querySelector('#game canvas'); if (c) c.style.imageRendering = c.clientWidth * (window.devicePixelRatio || 1) >= W * ME.Z - 1 ? 'pixelated' : 'auto'; };
  const boot = () => {
    window.__meGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      width: W * ME.Z, height: H * ME.Z,
      backgroundColor: '#0a0610',
      input: { activePointers: 3, touch: { target: document.getElementById('game') } },   // 화면 양옆의 빈 곳을 눌러도 조작된다
      pixelArt: true, roundPixels: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [TitleScene, ME.InvestigateScene, ME.ChaseScene, ME.FuneralScene],
    });
    window.__meGame.events.once('ready', () => { crisp(); ME.checkTurn(); });
    // 터치 뒤에 따라오는 가짜 마우스 입력과 화면 밀림을 막는다
    ['touchstart', 'touchmove', 'touchend'].forEach(k => document.addEventListener(k, e => { if (e.cancelable && document.getElementById('game').contains(e.target)) e.preventDefault(); }, { passive: false })); window.addEventListener('resize', () => setTimeout(crisp, 50));
  };
  // 글꼴을 먼저 받아야 첫 화면부터 도트 글자로 나온다. 늦어지면 기본 글꼴로 시작한다
  const fonts = ['12px Galmuri11', '15px Galmuri14', '18px Galmuri11Bold'].map(f => document.fonts ? document.fonts.load(f, '가Aあ') : null);
  Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 4000))]).then(boot, boot);
})();
