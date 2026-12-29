// 언어: 타이틀의 버튼으로 한국어와 일본어를 바꾼다. 주소 뒤에 ?lang=ja 를 붙이면 처음부터 일본어로 나온다
// 수치와 규칙은 config.js 하나만 쓰고, 여기서는 화면에 나오는 글자만 바꾼다
(function () {
  // ---------- 이야기 (config.js의 문구) ----------
  function toJa() {
    Object.assign(ME.FRAGMENTS, [
      '…あの場面で、決まって笑うんだよな。',
      'ソファーの左側は、いつも君の席だった。',
      '続きは明日、一緒に見よう。',
      '「通知書、来たよ」\n「…破って捨てろよ」\n「それで済むなら、とっくにしてる」',
      'あの日、どうして何も言えなかったんだろう。',
    ]);
    const CLUES = {
      lover: ['ソファーの恋人', '記憶信号の過負荷。最近の記憶のほとんどが、ひとつの場面に上書きされている。ソファー、テレビ、隣の席。\n意識はある。反応はない。同じ言葉だけを繰り返している。「…次の話、見る？」'],
      movie: ['消えないテレビ', '再生4,182回目。同じ映画だけが流れ続けている。\n最後の場面：葦原へ駆けていく騎士。'],
      why: ['葬儀執行のお知らせ', '「定期葬儀執行のお知らせ。あなたに関する記憶は、対象者の葬儀により消去されました。\n対象者保護のため、接触はお控えください。対象者：［非公開］」'],
    };
    ME.CLUES.forEach(c => { [c.name, c.desc] = CLUES[c.id]; });
    Object.assign(ME.DEDUCTION, {
      question: '亡者はどこに隠れた？',
      choices: ['テレビ', '恋人の記憶の中', '寝室のクローゼット', '玄関の外'],
      wrongHint: '亡者は、記憶が最も多く積もった場所に隠れる。',
    });
    Object.assign(ME.INVESTIGATE_TEXT, {
      intro: 'オーバーフロー発生。葬儀を拒んだ亡者が、身近な人の記憶を上書きしている。\n亡者の家に着いた。痕跡を探し、亡者の隠れ場所を突き止めろ。\n\nWASDか矢印キーで移動、マウスを押し続けると弔いの灯の電波で探索',
      objective1: '亡者の痕跡を探せ',
      objective2: '手がかりを組み合わせ、亡者の居場所を突き止めろ',
      objective3: 'テレビに弔いの灯の電波を当てて、入口を開け',
      hints: {
        lover: 'ソファーのあの人、さっきから身じろぎひとつしない。',
        movie: 'この家で、亡者がいちばん長く見つめていたものは…何だろう。',
        why: '亡者はなぜ葬儀を拒んだのか。書類でも残っていないだろうか。',
      },
    });
    const LINES = {
      lance: '毎晩、僕らは同じソファーで、同じ騎士を応援した。',
      shield: 'あの夜、初めてテレビを消して喧嘩した。見送ろうと言う彼女に、僕は最後まで首を横に振った。',
      horse: '別れの言葉も言えないまま、彼女の記憶から僕は消えた。',
      chest: '僕は消さなかった。消せなかった。テレビはあの日から、一度も消えていない。',
      helm: '街で彼女を見かけた。その瞬間、すべての夜がいちどきに重なって見えた。',
    };
    ME.FUNERAL_PARTS.forEach(p => { p.line = LINES[p.id]; });
    Object.assign(ME.FUNERAL_CINEMA, [
      '彼女はもう、僕を知らない。',
      'それでも毎晩、あのソファーに座る。僕がそうさせた。',
      '続きは…ひとりで見ることになりそうだ。',
    ]);
    ['…私、どうしてここに座ってたんだっけ？', '初めて来た家なのに…このソファー、見覚えがある。', '初めて見る映画なのに、次の場面がわかる気がする。', '…どうして、隣がこんなに寂しいんだろう？']
      .forEach((text, i) => { ME.FUNERAL_ROOM[i].text = text; });
    Object.assign(ME.FUNERAL_TEXT, { memSkip: 'クリックで次へ', end: 'クリックでタイトルへ' });
  }

  // ---------- 버튼과 안내 (각 장면 코드에 있는 문구) ----------
  const DICT = {
    '한국어': '한국어',
    '메모리 엔더': 'メモリーエンダー',
    '처음부터 시작': 'はじめから',
    '챕터 선택': 'チャプター選択',
    '1. 추리': '1. 推理', '2. 추격': '2. 追跡', '3. 장례': '3. 葬儀',
    'M: 소리 켜기, 끄기    Esc: 타이틀로': 'M: サウンド オン/オフ    Esc: タイトルへ',
    '포트폴리오 사이트로': 'ポートフォリオサイトへ',
    '신호': '信号',
    '클릭해서 계속': 'クリックで次へ',
    '다시 생각해 보자': 'もう一度考えよう',
    'WASD 또는 방향키로 방 안을 걸어 보세요': 'WASDか矢印キーで部屋の中を歩いてみましょう',
    '마우스로 조등을 겨눠 보세요. 신호 막대가 차오르는 쪽에 흔적이 있습니다': 'マウスで弔いの灯を向けてみましょう。信号バーが伸びる方向に痕跡があります',
    '그대로 누르고 있으세요. 흔적에 빛이 닿으면 원이 채워집니다': 'そのまま押し続けてください。痕跡に光が届くと円がたまります',
    '신호가 강한 쪽을 겨누고 마우스 왼쪽 버튼을 꾹 누르고 있으세요': '信号が強い方向に向けて、マウスの左ボタンを押し続けてください',
    'TV 가까이 가서 TV를 겨누고 마우스를 꾹 눌러 출입구를 여세요': 'テレビに近づいて狙いを定め、マウスを押し続けて入口を開きましょう',
    '망자와의 거리': '亡者との距離', '주마등': '走馬灯', '연타!': '連打！',
    '망자의 세계': '亡者の世界',
    '스페이스로 점프, 링이 겹치는 순간 클릭하면 포착\n연타로 흡수하고, 망자를 조준해 클릭하면 발사\n\n클릭해서 추격 시작': 'スペースでジャンプ、リングが重なる瞬間にクリックで捕捉\n連打で吸収し、亡者を狙ってクリックで発射\n\nクリックで追跡開始',
    '망자를 겨누고 마우스를 꾹 누른 채 버티세요': '亡者を狙い、マウスを押し続けて耐えてください',
    '앞에 함정! 스페이스로 뛰어넘으세요': '前に罠！ スペースで飛び越えてください',
    '빛 구슬의 바깥 링이 줄어들어 겹치는 순간 클릭': '光の玉の外側のリングが縮み、重なる瞬間にクリック',
    '마우스를 빠르게 연타해서 기억을 빨아들이세요': 'マウスを素早く連打して、記憶を吸い込んでください',
    '망자를 겨누고 클릭해서 기억을 쏘세요': '亡者を狙ってクリックし、記憶を撃ってください',
    '망자를 놓쳤다': '亡者を見失った',
    '모은 주마등은 유지됩니다\n클릭해서 다시 추격': '集めた走馬灯はそのまま残ります\nクリックで追跡を再開',
    '망자를 붙잡았다': '亡者を捕まえた',
    '끌어당기는 중, 놓지 마세요': '引き寄せています。離さないで！',
    '다음 빛나는 갑옷도 눌러서 끌어당기세요': '次に光る鎧も、押したまま引っ張ってください',
    '빛나는 갑옷을 마우스로 꾹 누른 채 바깥쪽으로 끌어당기세요': '光る鎧をマウスで押したまま、外側へ引っ張ってください',
    '놓지 말고 더 멀리 끌어당기세요': '離さずに、もっと遠くまで引っ張ってください',
    '그대로 누르고 있으세요': 'そのまま押し続けてください',
    '빛나는 망자를 겨누고 마우스를 꾹 누르고 있으세요': '光る亡者を狙い、マウスを押し続けてください',
  };
  // 값이 뒤에 이어지는 문구
  const PARTS = [['목표: ', '目標：'], ['단서 ', '手がかり '], ['주마등 ', '走馬灯 '], ['장의사의 수칙: ', '葬儀屋の心得：']];
  ME.t = (s) => {
    if (ME.LANG !== 'ja') return s;
    if (DICT[s]) return DICT[s];
    for (const [ko, ja] of PARTS) s = s.replace(ko, ja);
    if (/[가-힣]/.test(s)) console.warn('번역 없음:', s);
    return s;
  };

  // ---------- 줄바꿈: 일본어는 띄어쓰기가 없어 글자 단위로 자르되, 문장부호가 줄 앞에 오지 않게 한다 ----------
  const ctx = document.createElement('canvas').getContext('2d');
  const NOHEAD = '、。，．！？…」』）］：ーぁぃぅぇぉっゃゅょァィゥェォッャュョ', NOTAIL = '「『（［';
  ME.wrapJa = (text, width, font) => {
    ctx.font = font; const out = [];
    for (let line of text.split('\n')) {
      while (ctx.measureText(line).width > width) {
        let n = line.length; while (n > 1 && ctx.measureText(line.slice(0, n)).width > width) n--;
        let cut = 0; for (let i = n; i > n * 0.5; i--) if ('、。」'.includes(line[i - 1]) && !NOHEAD.includes(line[i])) { cut = i; break; }
        if (!cut) { cut = n; while (cut > 1 && (NOHEAD.includes(line[cut]) || NOTAIL.includes(line[cut - 1]))) cut--; }
        out.push(line.slice(0, cut)); line = line.slice(cut);
      }
      out.push(line);
    }
    return out.join('\n');
  };

  // ---------- 언어 바꾸기: 한국어 원문을 간직해 두고 문구만 갈아 끼운다 ----------
  const KEYS = ['FRAGMENTS', 'CLUES', 'DEDUCTION', 'INVESTIGATE_TEXT', 'FUNERAL_PARTS', 'FUNERAL_CINEMA', 'FUNERAL_ROOM', 'FUNERAL_TEXT'];
  const KO = JSON.stringify(KEYS.map(k => ME[k]));
  const restore = (to, from) => { for (const k in from) { if (from[k] && typeof from[k] === 'object') restore(to[k], from[k]); else to[k] = from[k]; } };
  ME.setLang = (lang) => {
    ME.LANG = lang === 'ja' ? 'ja' : 'ko';
    JSON.parse(KO).forEach((v, i) => restore(ME[KEYS[i]], v));
    if (ME.LANG === 'ja') toJa();
    document.documentElement.lang = ME.LANG;
    document.title = ME.LANG === 'ja' ? 'メモリーエンダー (Memory Ender)' : '메모리 엔더 (Memory Ender)';
    try { localStorage.setItem('memory-ender-lang', ME.LANG); } catch (e) { /* 저장이 막힌 곳에서도 전환은 된다 */ }
  };
  let saved = null; try { saved = localStorage.getItem('memory-ender-lang'); } catch (e) { /* 위와 같음 */ }
  ME.setLang(new URLSearchParams(window.location.search).get('lang') || saved || 'ko');
})();
