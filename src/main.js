// 메모리 엔더 — 씬 구성 (개발 빌드)
// Title → Investigate(추리) → Chase(추격) → Funeral(장례)
(function () {
  const { W, H } = ME;

  class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
      this.leaving = false; this.t = 0; this.btns = [];
      this.stage = new ME.Stage(this);
      this.input.setDefaultCursor('default');   // 추격, 추리에서 숨긴 커서를 되돌림
      const go = (key) => {
        if (this.leaving) return; this.leaving = true;
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
      };
      const button = (x, y, w, label, kind, fn) => {
        const b = { x, y, w, h: 32, on: false }; this.btns.push(b);
        const t = ME.text(this, x, y, label, kind, '#ffe9cf').setOrigin(0.5);
        this.add.zone(x, y, w, 32).setInteractive({ useHandCursor: true }).on('pointerover', () => { b.on = true; t.setColor('#ffffff'); }).on('pointerout', () => { b.on = false; t.setColor('#ffe9cf'); }).on('pointerdown', fn);
      };
      ME.text(this, W / 2, 128, '메모리 엔더', 'logo', '#fff4dc').setOrigin(0.5).setStroke('#3a1030', 12).setShadow(0, 6, '#1a0820', 0, true, true);
      ME.text(this, W / 2, 174, 'MEMORY ENDER', 'head', '#ffc89a').setOrigin(0.5).setStroke('#3a1030', 6);
      // 처음부터 시작
      button(W / 2, 252, 190, '처음부터 시작', 'body', () => { ME.sfx.unlock(); ME.sfx.play('ui'); go('Investigate'); });
      // 챕터 선택: 배포 빌드에서도 표시 (면접관이 원하는 구간을 바로 볼 수 있게, 11/23)
      ME.text(this, W / 2, 468, '챕터 선택', 'small', '#e8b090').setOrigin(0.5);
      [['1. 추리', 'Investigate'], ['2. 추격', 'Chase'], ['3. 장례', 'Funeral']].forEach(([label, key], i) => button(W / 2 + (i - 1) * 118, 494, 106, label, 'small', () => { ME.sfx.unlock(); ME.sfx.play('ui'); go(key); }));
      ME.text(this, W - 20, H - 16, 'M: 소리 켜기, 끄기    Esc: 타이틀로', 'small', '#c08a88').setOrigin(1, 1);
      // 포트폴리오 사이트로 돌아가기 (같은 탭에서 열었을 때를 위해)
      button(96, 32, 160, '포트폴리오 사이트로', 'small', () => { window.location.href = 'https://kim-junhyeon.github.io/'; });
      // 언어 전환: 지금 언어는 밝게 표시된다
      [['한국어', 'ko'], ['日本語', 'ja']].forEach(([label, lang], i) => {
        button(W - 134 + i * 82, 32, 76, label, 'small', () => { if (this.leaving || ME.LANG === lang) return; ME.sfx.unlock(); ME.sfx.play('ui'); ME.setLang(lang); this.scene.restart(); });
        this.btns[this.btns.length - 1].sel = ME.LANG === lang;
      });
      this.cameras.main.fadeIn(600, 0, 0, 0);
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
      for (const b of this.btns) { const x = (b.x - b.w / 2) / 2, y = (b.y - b.h / 2) / 2; ME.frame(fb, x, y, b.w / 2, b.h / 2, b.on || b.sel ? 0xffe6b0 : 0xc07a5a); if (b.on || b.sel) fb.rect(x + 1, y + 1, b.w / 2 - 2, b.h / 2 - 2, 0x8a2f48, 0.8); }
      this.stage.present(dt);
    }
  }
  const GY = ME.GROUND / 2;

  // 어느 장면에서든 Esc를 누르면 타이틀로 (챕터 선택과 함께 배포 빌드에도 유지)
  // (11/24: Esc를 연달아 누르거나 장면 전환 중에 누르면 화면이 검게 멈추던 문제 → 반복 입력 무시, 0.6초 간격, 전환 중인 장면까지 정리)
  let escAt = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat || !window.__meGame) return;
    const now = performance.now(); if (now - escAt < 600) return; escAt = now;
    const g = window.__meGame;
    ME.sfx.bgmStop(); ME.sfx.humOff(); if (ME.sfx.pullOff) ME.sfx.pullOff();
    g.scene.scenes.forEach(sc => { if (sc.scene.key !== 'Title' && (sc.sys.isActive() || sc.sys.isPaused() || sc.sys.isVisible())) sc.scene.stop(); });
    const t = g.scene.getScene('Title');
    if (t.sys.isActive()) t.scene.restart(); else g.scene.start('Title');
  });

  // 화면이 출력 크기보다 작으면 부드럽게 줄이고, 크면 도트를 또렷하게 키운다
  const crisp = () => { const c = document.querySelector('#game canvas'); if (c) c.style.imageRendering = c.clientWidth * (window.devicePixelRatio || 1) >= W * ME.Z - 1 ? 'pixelated' : 'auto'; };
  const boot = () => {
    window.__meGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      width: W * ME.Z, height: H * ME.Z,
      backgroundColor: '#0a0610',
      pixelArt: true, roundPixels: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [TitleScene, ME.InvestigateScene, ME.ChaseScene, ME.FuneralScene],
    });
    window.__meGame.events.once('ready', crisp); window.addEventListener('resize', () => setTimeout(crisp, 50));
  };
  // 글꼴을 먼저 받아야 첫 화면부터 도트 글자로 나온다. 늦어지면 기본 글꼴로 시작한다
  const fonts = ['12px Galmuri11', '15px Galmuri14', '18px Galmuri11Bold'].map(f => document.fonts ? document.fonts.load(f, '가Aあ') : null);
  Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 4000))]).then(boot, boot);
})();
