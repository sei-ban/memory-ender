// 조작 안내판: 화면 아래 안내판 + 목표 위치 표시 (도트 화면에 직접 그린다)
// icon: 'keys'(WASD) | 'space' | 'click' | 'hold' | 'mash' | 'drag' | 'aim'
(function () {
  const GOLD = 0xffd28a, CREAM = 0xf4ead8, INK = 0x0e0814;
  // 안내판과 정보창에 함께 쓰는 틀
  ME.frame = function (fb, x, y, w, h, edge, a) {
    a = a == null ? 1 : a; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    fb.rect(x + 1, y, w - 2, h, INK, 0.84 * a).rect(x, y + 1, 1, h - 2, INK, 0.84 * a).rect(x + w - 1, y + 1, 1, h - 2, INK, 0.84 * a);
    if (edge != null) { fb.rect(x + 2, y, w - 4, 1, edge, 0.9 * a).rect(x + 2, y + h - 1, w - 4, 1, edge, 0.55 * a).rect(x, y + 2, 1, h - 4, edge, 0.9 * a).rect(x + w - 1, y + 2, 1, h - 4, edge, 0.55 * a).px(x + 1, y + 1, edge, 0.9 * a).px(x + w - 2, y + 1, edge, 0.9 * a).px(x + 1, y + h - 2, edge, 0.55 * a).px(x + w - 2, y + h - 2, edge, 0.55 * a); }
  };
  // 조준 커서 (글자 위에 보이도록 따로 올린다)
  ME.Cursor = class {
    constructor(scene) {
      if (!scene.textures.exists('cursor')) {
        const f = new ME.FB(17, 17); f.ring(8.5, 8.5, 5, 1, 0xffffff); [[8, 0, 1, 5], [8, 12, 1, 5], [0, 8, 5, 1], [12, 8, 5, 1]].forEach(r => f.rect(r[0], r[1], r[2], r[3], 0xffffff)); f.px(8, 8, 0xffffff);
        const g = new ME.FB(17, 17); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const on = (i, j) => i >= 0 && j >= 0 && i < 17 && j < 17 && f.d[j * 17 + i]; if (on(x, y)) g.px(x, y, 0xffffff); else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) g.px(x, y, 0x120a18); }
        const t = scene.textures.createCanvas('cursor', 17, 17); t.getContext().putImageData(new ImageData(new Uint8ClampedArray(g.d.buffer), 17, 17), 0, 0); t.refresh();
      }
      this.img = scene.add.image(0, 0, 'cursor').setScale(2).setDepth(60);
    }
    set(x, y, on, vis) { this.img.setPosition(Math.round(x), Math.round(y)).setTint(on ? 0x8ff0ff : 0xffffff).setScale(on ? 2.5 : 2).setVisible(vis !== false); }
  };

  ME.Coach = class {
    constructor(scene, y) {
      this.s = scene; this.y = y || ME.H - 64; this.t = 0; this.step = null; this.key = '';
      this.txt = ME.text(scene, 0, this.y, '', 'body', '#fff6e4').setOrigin(0, 0.5).setDepth(41);
      this.keyTxt = [];
    }
    set(step) {
      const key = step ? step.icon + step.text : '';
      if (key === this.key) { if (step) this.step.target = step.target; return; }
      this.key = key; this.step = step; this.t = 0;
      this.keyTxt.forEach(t => t.destroy()); this.keyTxt = [];
      this.txt.setText(step ? step.text : '');
    }
    draw(fb, dt) {
      this.t += dt; const st = this.step; if (!st) return;
      const iconW = ME.TOUCH ? 40 : { keys: 92, space: 84, drag: 52 }[st.icon] || 28, tw = this.txt.width, w = iconW + 12 + tw + 28, x0 = Math.round(ME.W / 4 - w / 4) * 2, y = this.y, a = Math.min(1, this.t * 4);
      ME.frame(fb, x0 / 2, y / 2 - 11, w / 2, 22, GOLD, a);
      this.txt.setPosition(x0 + 14 + iconW + 12, y).setAlpha(a);
      const ix = (x0 + 14) / 2, cy = y / 2, blink = Math.sin(this.t * 8) > 0;
      const cap = (x, yy, cw, label, on) => {
        const d = on ? 1 : 0; fb.rect(x, yy + d, cw, 9 - d, on ? GOLD : 0x9a90a6, a).rect(x, yy + 8, cw, 1, 0x3a2c40, a).rect(x + 1, yy + d, cw - 2, 1, on ? 0xfff6da : 0xcfc6d8, a);
        if (!this.keyTxt.find(t => t.__l === label)) { const t = ME.text(this.s, 0, 0, label, 'small', '#1a1020').setOrigin(0.5).setDepth(42); t.__l = label; this.keyTxt.push(t); }
        this.keyTxt.find(t => t.__l === label).setPosition((x + cw / 2) * 2, (yy + 4 + d) * 2).setAlpha(a);
      };
      if (ME.TOUCH) { // 손가락 표시: 밀기, 점프, 누르기, 꾹 누르기, 끌기
        const X = ix + 10, Y = cy, k = st.icon, slide = k === 'keys' || k === 'aim' || k === 'drag', s = Math.sin(this.t * 3);
        if (k === 'space') { fb.ring(X, Y, 9, 1.4, CREAM, a); const u = blink ? 1 : 0; for (let i = 0; i < 5; i++) fb.rect(X - i, Y - 5 + i - u, i * 2 + 1, 1, GOLD, a); fb.rect(X - 1, Y - u, 3, 5, GOLD, a); }
        else if (slide) { fb.ring(X, Y, 9, 1, CREAM, 0.7 * a); fb.ell(X + s * 5, Y + (k === 'keys' ? Math.cos(this.t * 3) * 5 : 0), 4, 4, GOLD, a); }
        else { const on = k === 'click' ? blink : k === 'mash' ? Math.sin(this.t * 30) > 0 : true; fb.ell(X, Y, on ? 5 : 4, on ? 5 : 4, on ? GOLD : CREAM, a); if (k === 'hold') fb.ring(X, Y, 9, 2, GOLD, a, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, (this.t % 1.6) / 1.2)); else if (on) fb.ring(X, Y, 9, 1, CREAM, 0.8 * a); }
      }
      else if (st.icon === 'keys') { const p = Math.floor(this.t * 2.5) % 4; cap(ix + 15, cy - 9.5 | 0, 13, 'W', p === 0); cap(ix, cy + 1 | 0, 13, 'A', p === 1); cap(ix + 15, cy + 1 | 0, 13, 'S', p === 2); cap(ix + 30, cy + 1 | 0, 13, 'D', p === 3); }
      else if (st.icon === 'space') cap(ix, cy - 4 | 0, 42, 'SPACE', blink);
      else {
        const mx = Math.round(ix), my = Math.round(cy - 8), on = st.icon === 'click' ? blink : st.icon === 'mash' ? Math.sin(this.t * 30) > 0 : st.icon !== 'aim';
        fb.rect(mx + 1, my, 10, 16, CREAM, a).rect(mx, my + 2, 12, 12, CREAM, a).rect(mx + 1, my + 1, 5, 6, on ? 0xff5a48 : 0xb8aeb4, a).rect(mx, my + 2, 1, 5, on ? 0xff5a48 : 0xb8aeb4, a).rect(mx + 6, my, 1, 7, 0x6a5a6a, a).rect(mx, my + 7, 12, 1, 0x6a5a6a, a);
        if (st.icon === 'hold') fb.rect(mx - 1, my + 17, 14, 2, 0x3a2c40, a).rect(mx - 1, my + 17, 14 * Math.min(1, (this.t % 1.6) / 1.2), 2, GOLD, a);
        if (st.icon === 'drag') { const d = Math.floor((this.t * 12) % 8); for (let i = 0; i < 4; i++) fb.rect(mx + 15 + d + i, my + 4 + i, 1, 8 - i * 2, GOLD, a); }
        if (st.icon === 'aim') fb.ring(mx + 6, my + 8, 9 + Math.sin(this.t * 4), 1, GOLD, a);
      }
      const tg = st.target;
      if (tg) { const r = ((tg.r || 26) + Math.sin(this.t * 5) * 4) / 2, X = tg.x / 2, Y = tg.y / 2, by = Math.round(Math.sin(this.t * 6) * 2); for (let i = 0; i < 4; i++) { const q = this.t * 0.8 + i * Math.PI / 2; fb.ring(X, Y, r + 1, 2, GOLD, 0.95, q, q + 0.95); } for (let i = 0; i < 5; i++) fb.rect(X - 4 + i, Y - r - 12 + i + by, 9 - i * 2, 1, GOLD); }
    }
  };
})();
