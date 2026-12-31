// 季節の行事：その日だけ、町の見た目がかわって、公園に会場ができる
// m=月 / d=[はじまり, おわり]（1か月は28日） / tree=木の色 / lamp=街灯のちょうちんの色 / items: p 値段・min かかる分・m 気分・s 体力・from 何時から
const FESTS = [
  { id: 'hana', m: 4, d: [13, 14], name: '桜まつり', say: '町じゅうの木が、桜色にそまっています。', tree: [[0.95, 0.62, 0.74], [1, 0.78, 0.86], [1, 0.88, 0.93]], lamp: ['#f3a6bd', '#ffffff'], roof: '#e88aa6', items: [
    { l: 'お花見弁当', p: 1200, min: 40, m: 14, s: 16, t: '桜の下で、お花見弁当を食べた' }, { l: '三色だんご', p: 300, min: 10, m: 7, s: 4, t: '三色だんごを食べた' }, { l: '桜の下でひとねむり', p: 0, min: 60, m: 10, s: 14, t: '桜の下で、うとうとした' }] },
  { id: 'star', m: 7, d: [6, 7], name: '七夕まつり', say: '竹かざりが風にゆれて、さらさら鳴っています。', lamp: ['#5f8fd0', '#f0c04a'], roof: '#4f78b8', items: [
    { l: '「仕事がうまくいきますように」', p: 0, min: 10, m: 12, s: 0, wish: 1, t: '短冊に、仕事の願いを書いた' }, { l: '「みんな元気でいられますように」', p: 0, min: 10, m: 8, s: 8, wish: 1, t: '短冊に、みんなの元気を願った' }, { l: '「町がもっとにぎやかになりますように」', p: 0, min: 10, m: 8, s: 0, town: 20, wish: 1, t: '短冊に、町のことを願った' }, { l: '星のかき氷', p: 500, min: 10, m: 10, s: 5, t: '星のかき氷を食べた' }] },
  { id: 'natsu', m: 8, d: [20, 21], name: '夏祭り', night: 1, say: 'たいこの音と、ソースのにおい。夜は19時から花火があがります。', lamp: ['#e2513a', '#fff1d0'], roof: '#d9482f', items: [
    { l: '花火を見る', p: 0, min: 30, m: 26, s: 0, from: 19, fire: 1, t: '夜空いっぱいの花火を見た' }, { l: 'やきそば', p: 600, min: 15, m: 8, s: 14, t: '屋台のやきそばを食べた' }, { l: '金魚すくい', p: 300, min: 15, m: 11, s: 0, t: '金魚すくいで、2ひきすくえた' }, { l: '盆おどり', p: 0, min: 40, m: 16, s: -8, from: 17, t: '町のみんなと盆おどりをおどった' }] },
  { id: 'aki', m: 10, d: [13, 14], name: '秋の収穫祭', say: '赤や黄色の木の下に、とれたての野菜とくだものがならんでいます。', tree: [[0.82, 0.34, 0.12], [0.93, 0.55, 0.16], [0.97, 0.76, 0.26]], lamp: ['#e08a2e', '#f4d27a'], roof: '#c9702c', items: [
    { l: '焼きいも', p: 400, min: 10, m: 8, s: 9, t: 'ほくほくの焼きいもを食べた' }, { l: '新米のおにぎり', p: 300, min: 10, m: 6, s: 12, t: '新米のおにぎりを食べた' }, { l: '野菜のつめ放題', p: 800, min: 20, m: 8, s: 0, food: 1, t: 'ふくろいっぱいに野菜をつめた' }] },
  { id: 'xmas', m: 12, d: [15, 28], name: '冬のイルミネーション', night: 1, say: '町じゅうの木に、あかりがともっています。暗くなってからが本番です。', lamp: ['#f7d774', '#7fc4f2'], roof: '#2f6f55', items: [
    { l: '光の町を歩く', p: 0, min: 40, m: 22, s: 0, from: 18, t: 'イルミネーションの町を歩いた' }, { l: '大きなツリーを見上げる', p: 0, min: 10, m: 10, s: 0, from: 17, t: '公園の大きなツリーを見上げた' }, { l: 'ホットココア', p: 450, min: 10, m: 8, s: 6, t: 'ホットココアであたたまった' }] },
  { id: 'new', m: 1, d: [1, 7], name: 'お正月', say: 'お店の前に門松。公園では、もちつきをしています。', lamp: ['#d9402f', '#ffffff'], roof: '#c8372b', items: [
    { l: 'もちつきをする', p: 0, min: 30, m: 14, s: -4, t: '町のみんなと、もちつきをした' }, { l: 'おしるこ', p: 300, min: 10, m: 8, s: 10, t: 'つきたてのもちで、おしるこを食べた' }, { l: '福ぶくろを買う', p: 3000, min: 10, m: 16, s: 0, bag: 1, t: '福ぶくろを買った' }] },
  { id: 'yuki', m: 2, d: [13, 14], name: '雪あかりの夜', night: 1, say: '町はまっ白。雪で作ったあかりが、道をてらしています。', tree: [[0.84, 0.9, 0.95], [0.93, 0.96, 0.99], [1, 1, 1]], lamp: ['#bfe3fa', '#ffe6a8'], roof: '#5a86ad', items: [
    { l: '雪あかりに火をともす', p: 0, min: 20, m: 22, s: 0, from: 17, t: '雪あかりに、そっと火をともした' }, { l: '雪だるまを作る', p: 0, min: 40, m: 14, s: -6, t: '大きな雪だるまを作った' }, { l: '甘酒', p: 300, min: 10, m: 8, s: 8, t: '甘酒であたたまった' }] },
];
const festOn = day => { const d = townDay(day), m = townMonth(d), n = townDom(d); return FESTS.find(f => f.m === m && n >= f.d[0] && n <= f.d[1]) || null; };
const festNow = () => S && S.day ? festOn(S.day) : null, festKey = f => f ? f.id + townYear() : '';
let festDrawn = '';        // いま町に描いてある行事
function nextFest() { for (let n = 1; n <= YEAR; n++) { const f = festOn(S.day + n); if (f && townDom(townDay(S.day + n)) === f.d[0]) return { f, n }; } return null; }
const festSoon = () => { const f = festNow(), x = nextFest(); return f ? 'いま「' + f.name + '」' : x.f.name + '（あと' + x.n + '日）'; };
// 会場：みなと公園の中。建物の名簿には入れず、行事の間だけ町の場所に足す
const FEST_AT = { id: 'fest', x: 14, y: 28, w: 2, h: 1, kind: 'lot', tall: 1.4, lv: 1, name: '行事の会場', wall: '#ffffff', roof: '#d9482f', open: [9, 22], door: { x: 15, y: 29 }, verb: '会場に入る' }, FEST_SIDE = [[12, 25], [17, 25]];
let festList = null;
function townPlaces() { const f = festNow(); if (!f) return BUILDINGS; FEST_AT.name = f.name + 'の会場'; return festList || (festList = BUILDINGS.concat(FEST_AT)); }

function enterFest() {
  const f = festNow(); if (!f) return toast('もう片づけが終わっている');
  if (S.fest !== festKey(f)) { S.fest = festKey(f); if (!S.tl.some(x => x.g === S.gen && x.t.startsWith('「' + f.name + '」'))) remember('「' + f.name + '」に出かけた', 'life'); }
  const free = isHoliday() || S.worked || hunting() || S.biz, wished = f.items.some((it, i) => it.wish && S.visited['fest' + i]);
  sheet(f.name, f.say, f.items.map((it, i) => {
    const used = S.visited['fest' + i] || it.wish && wished, early = it.from && S.t < it.from * 60, late = S.t + it.min > 23 * 60, fx = [it.m && '気分+' + it.m, it.s && '体力' + (it.s > 0 ? '+' : '') + it.s, it.town && '町のにぎわい+' + it.town, it.food && '夜は自炊できる'].filter(Boolean).join(' ');
    return { label: it.l, note: used ? '今日はもう楽しんだ' : early ? it.from + '時から' : late ? 'もうおそい' : (it.wish ? '短冊に書く' : it.p ? yen(it.p) : '無料') + '\n' + fx, off: !!(used || early || late || S.money < it.p), main: !!it.from && !early && !used, on: () => {
      pay(it.p); S.visited['fest' + i] = 1; addMood(it.m); addSta(it.s); if (it.food) S.food = 1; S.t += it.min; S.log.push(it.t);
      let said = it.t; if (it.bag) { const n = pick([1000, 2000, 3000, 5000, 10000]); earn(n); said = '福ぶくろの中身は、' + yen(n) + '分の商品券だった！'; }
      const up = growTown((it.town || 0) + 6); updateHud(); if (up) return showTownUp(up);
      toast(it.fire ? 'ドーン！ 夜空に、大きな花がひらいた' : said); if (it.fire) closeSheet(); else enterFest();
    } };
  }).concat(S.visited.festPal ? [] : { label: '町の人とまわる', note: 'だれかと仲良くなる\n30分', off: S.t + 30 > 23 * 60, on: () => { S.visited.festPal = 1; S.t += 30; const n = festPal(); addMood(8); S.log.push(n + 'と「' + f.name + '」をまわった'); updateHud(); toast(n + 'といっしょにまわった。仲良し度+1'); enterFest(); } },
    f.night && free && S.t < 18.5 * 60 ? { label: '日がくれるまで待つ', note: '19:00へ', on: () => { S.t = 19 * 60; syncPeople(true); updateHud(); closeSheet(); toast('あたりが暗くなってきた'); } } : [], { label: '会場を出る', on: closeSheet }));
}
function festPal() {       // 節目のプレゼントは、会って話したときのお楽しみなので、とばさない
  const l = townFolk().filter(p => !p.cat && !p.elder && (p.lv || 1) <= townLv() && ![2, 5, 9].includes(S.friends[fkey(p)] || 0)); if (!l.length) return '町の人'; const p = pick(l); S.friends[fkey(p)] = (S.friends[fkey(p)] || 0) + 1; return p.name;
}
function festMorning() {
  const f = festNow(); if (!f || skipping || S.festSaid === festKey(f)) return null; S.festSaid = festKey(f);
  return () => sheet((townDom(townDay()) === f.d[0] ? '今日から「' : '今日は「') + f.name + '」', f.say, [{ label: '見にいってみよう', main: 1, on: closeSheet }], listBox([['会場', 'みなと公園'], ['いつまで', townDate(townDay() - townDom(townDay()) + f.d[1])], ['時間', '9:00〜22:00']].concat(f.night ? [['見どころ', '日がくれてから']] : [])));
}
// スキップ中：行けるときに1回だけ出かける
function festAuto(note) {
  const f = festNow(); if (!f || S.fest === festKey(f) || !(isHoliday() || S.worked)) return; S.fest = festKey(f); addMood(12); const n = festPal(); note(n + 'と「' + f.name + '」に出かけた（気分+12）', 1); if (!S.tl.some(x => x.g === S.gen && x.t.startsWith('「' + f.name + '」'))) remember('「' + f.name + '」に出かけた', 'life');
}

// ---- 見た目 ----
const festTree = () => { const f = festNow(); return f && f.tree; };
function festStall(m, x, z, w, col, goods) {
  const wood = [0.62, 0.43, 0.27], n = Math.round(w * 4); [[x + 0.06, z + 0.1], [x + w - 0.12, z + 0.1], [x + 0.06, z + 0.84], [x + w - 0.12, z + 0.84]].forEach(([a, b]) => m.box(a, 0, b, a + 0.06, 1.2, b + 0.06, wood));
  m.box(x + 0.08, 0, z + 0.5, x + w - 0.08, 0.5, z + 0.88, [0.97, 0.94, 0.86]); m.box(x + 0.08, 0.1, z + 0.885, x + w - 0.08, 0.4, z + 0.9, col);
  for (let i = 0; i < n; i++) { const a = x - 0.05 + i * (w + 0.1) / n, c = a + (w + 0.1) / n, k = i % 2 ? [1, 0.98, 0.94] : col; m.quad([a, 1.12, z + 1.12], [c, 1.12, z + 1.12], [c, 1.45, z], [a, 1.45, z], [0, 0.95, 0.3], k); m.quad([a, 0.98, z + 1.12], [c, 0.98, z + 1.12], [c, 1.12, z + 1.12], [a, 1.12, z + 1.12], [0, 0, 1], k); }
  for (let i = 0; i < w * 4; i++) m.ball(x + 0.2 + i * 0.22, 0.56, z + 0.68, 0.07, 0.07, 0.07, goods[i % goods.length], 6, 4);
}
const lantern = (m, x, y, z, c, k) => { k = k || 1; m.box(x - 0.07 * k, y - 0.1 * k, z - 0.07 * k, x + 0.07 * k, y + 0.1 * k, z + 0.07 * k, c, true); m.box(x - 0.045 * k, y + 0.1 * k, z - 0.045 * k, x + 0.045 * k, y + 0.13 * k, z + 0.045 * k, [0.2, 0.18, 0.2]); };
function festMesh(m) {
  const f = festNow(); if (!f) return; const col = rgb(f.roof), lamp = f.lamp.map(c => rgb(c)), goods = { hana: ['#f3a6bd', '#ffffff', '#8fbf5a'], star: ['#f0c04a', '#5f8fd0'], natsu: ['#e2513a', '#f0c04a', '#8a5a3c'], aki: ['#e08a2e', '#8b4f9a', '#7fa83f'], xmas: ['#d9402f', '#f7d774'], new: ['#ffffff', '#f5efe0'], yuki: ['#ffffff', '#bfe3fa'] }[f.id].map(c => rgb(c));
  festStall(m, 14, 28, 2, col, goods); festStall(m, 12, 25, 1, lamp[0], goods);
  // 公園のまわりのちょうちん
  const P = [[13.8, 24.15], [8.15, 24.15], [8.15, 29.7], [21.85, 29.7], [21.85, 24.15], [16.2, 24.15]]; P.forEach(([x, z]) => m.tube(x, 0, z, 1.95, 0.045, 0.035, [0.5, 0.36, 0.25], 6));
  P.forEach(([x, z], i) => { if (i === 5) return; const q = P[i + 1], n = Math.round(Math.hypot(q[0] - x, q[1] - z) * 1.5); for (let k = 1; k < n; k++) { const u = k / n; lantern(m, x + (q[0] - x) * u, 1.85 - Math.sin(u * Math.PI) * 0.22, z + (q[1] - z) * u, lamp[k % 2], 1.1); } });
  townLamps().forEach(([x, y]) => { m.box(x + 0.2, 1.3, y + 0.49, x + 0.8, 1.33, y + 0.52, [0.3, 0.33, 0.4]); lantern(m, x + 0.24, 1.16, y + 0.5, lamp[0], 1.25); lantern(m, x + 0.76, 1.16, y + 0.5, lamp[1], 1.25); });
  if (f.id === 'xmas') {
    const C = ['#ffdf7a', '#ff8f7a', '#8fd4ff', '#a8f08f'].map(c => rgb(c)); townTrees().forEach(([x, y], i) => { for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, h = 0.75 + (k % 3) * 0.24, r = [0.6, 0.6, 0.45][k % 3], X = x + 0.5 + Math.cos(a) * r, Z = y + 0.5 + Math.sin(a) * r; m.box(X - 0.055, h, Z - 0.055, X + 0.055, h + 0.11, Z + 0.055, C[(k + i) % 4], true); } });
    const X = 17.5, Z = 25.5; m.tube(X, 0, Z, 0.4, 0.14, 0.12, [0.45, 0.3, 0.2], 8); [[0.35, 0.85, 1], [0.95, 0.68, 0.9], [1.5, 0.48, 0.85]].forEach(([y, r, h]) => m.tube(X, y, Z, y + h, r, 0.03, [0.13, 0.42, 0.24], 12)); m.box(X - 0.11, 2.32, Z - 0.11, X + 0.11, 2.54, Z + 0.11, [1, 0.88, 0.4], true);
    for (let k = 0; k < 34; k++) { const u = k / 34, a = k * 2.1, y = 0.42 + u * 1.75, r = 0.82 * (1 - u) + 0.05; m.box(X + Math.cos(a) * r - 0.045, y, Z + Math.sin(a) * r - 0.045, X + Math.cos(a) * r + 0.045, y + 0.09, Z + Math.sin(a) * r + 0.045, C[k % 4], true); }
  } else festStall(m, 17, 25, 1, lamp[0], goods.slice().reverse());
  if (f.id === 'star') [[12.4, 28.6], [17.7, 28.6], [11.5, 25.2], [18.6, 25.2]].concat(BUILDINGS.filter(b => built(b) && b.kind === 'shop').map(b => [doorOf(b).x + 1.35, b.y + b.h + 0.25])).forEach(([x, z], i) => { m.tube(x, 0, z, 3, 0.045, 0.02, [0.4, 0.65, 0.25], 6); for (let k = 0; k < 9; k++) { const a = k * 2.3 + i, y = 1.2 + k * 0.2, X = x + Math.cos(a) * 0.34, Z = z + Math.sin(a) * 0.34; m.box(X - 0.075, y - 0.3, Z - 0.01, X + 0.075, y, Z + 0.01, rgb(['#e2513a', '#f0c04a', '#5f8fd0', '#8b6fc0', '#ffffff'][(k + i) % 5])); m.ball(X, y + 0.06, Z, 0.13, 0.05, 0.13, [0.45, 0.72, 0.28], 5, 3); } });
  if (f.id === 'new') BUILDINGS.filter(b => built(b) && (b.kind === 'shop' || b.kind === 'sento' || b.kind === 'shrine')).forEach(b => [-0.8, 0.8].forEach(o => { const x = doorOf(b).x + 0.5 + o, z = b.y + b.h + 0.2; m.tube(x, 0, z, 0.24, 0.14, 0.14, [0.78, 0.6, 0.36], 8); [[-0.06, 0.62], [0, 0.78], [0.06, 0.54]].forEach(([a, h]) => m.tube(x + a, 0.2, z, h, 0.035, 0.035, [0.45, 0.72, 0.3], 6)); m.ball(x, 0.26, z + 0.08, 0.13, 0.07, 0.08, [0.2, 0.45, 0.2], 6, 4); m.ball(x + 0.09, 0.3, z + 0.12, 0.035, 0.035, 0.035, [0.85, 0.2, 0.15], 5, 3); }));
  if (f.id === 'aki') [[16.5, 28.95], [13.5, 28.6], [13.5, 25.3]].forEach(([x, z], i) => { m.box(x - 0.28, 0, z - 0.18, x + 0.28, 0.22, z + 0.18, [0.68, 0.48, 0.3]); for (let k = 0; k < 6; k++) m.ball(x - 0.18 + (k % 3) * 0.18, 0.26, z - 0.08 + Math.floor(k / 3) * 0.16, 0.09, 0.08, 0.09, goods[(k + i) % 3], 6, 4); });
  if (f.id === 'yuki') [[12.4, 28.4], [17.6, 28.4], [11.6, 25.2], [18.5, 25.2]].concat(townLamps().map(([x, y]) => [x + 0.15, y + 0.75])).forEach(([x, z]) => { m.ball(x, 0.02, z, 0.2, 0.3, 0.2, [0.95, 0.97, 1], 8, 5); m.box(x - 0.07, 0.04, z + 0.13, x + 0.07, 0.17, z + 0.21, [1, 0.82, 0.45], true); });
}
// 地面の色：桜の花びら・落ち葉・雪
function paintFest(c) {
  const f = festNow(); if (!f) return; if (f.id === 'yuki') { c.fillStyle = 'rgba(246,250,255,.8)'; c.fillRect(0, 0, MAP_W, MAP_H); return; }
  const cols = { hana: ['#fbc4d4', '#fde0e8'], aki: ['#d9742c', '#eab54a', '#b8492c'] }[f.id]; if (!cols) return;
  for (let i = 0; i < 1500; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(rnd(i, 3) * MAP_W, rnd(i, 7) * MAP_H, 0.075, 0.045, i, 0, 7); c.fill(); }
}
// 手前の紙に、花びら・雪・花火を描く
function drawFest(now) {
  if (scene !== 'town' || shopIn || !playing) return; const f = festNow(); if (!f) return; const t = now / 1000;
  if (f.id === 'hana' || f.id === 'yuki') for (let i = 0; i < 34; i++) {
    const v = f.id === 'yuki' ? 38 + rnd(i, 4) * 30 : 26 + rnd(i, 4) * 26, y = (rnd(i, 2) * vh + t * v) % (vh + 20) - 10, x = (rnd(i, 1) * vw + Math.sin(t * 0.8 + i) * 22 + t * 9) % (vw + 20) - 10; g.fillStyle = f.id === 'yuki' ? 'rgba(255,255,255,.85)' : 'rgba(255,190,210,.85)'; g.beginPath(); if (f.id === 'yuki') g.arc(x, y, 1.6 + rnd(i, 5) * 1.8, 0, 7); else g.ellipse(x, y, 4, 2.3, t * 1.4 + i, 0, 7); g.fill();
  }
  if (f.id === 'natsu' && S.t >= 19 * 60 && S.t < 21 * 60) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const low = HEAD + (vh - HEAD) * 0.42;
    for (let s = 0; s < 5; s++) {
      const u = t / 3.2 + s * 0.27, n = Math.floor(u), k = (u - n) * 3.2, x = (0.12 + rnd(n, s + 11) * 0.76) * vw, y = HEAD + 40 + rnd(n, s + 21) * (low - HEAD - 60), hue = Math.floor(rnd(n, s + 31) * 360), R = 62 + rnd(n, s + 41) * 58;
      if (k < 0.7) { const q = k / 0.7, Y = low + 120 - (low + 120 - y) * (1 - (1 - q) * (1 - q)); g.strokeStyle = 'rgba(255,225,170,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y); g.lineTo(x, Y + 16); g.stroke(); continue; }
      const q = (k - 0.7) / 2.5, r = R * (1 - Math.pow(1 - q, 3)), a = Math.pow(1 - q, 1.3);
      for (let i = 0; i < 40; i++) { const o = i % 2 ? 1 : 0.58, b = i * Math.PI / 20, X = x + Math.cos(b) * r * o, Y = y + Math.sin(b) * r * o + q * q * 34; g.strokeStyle = 'hsla(' + (hue + (i % 2) * 45) + ',95%,' + (62 + (1 - q) * 18) + '%,' + a + ')'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - Math.cos(b) * 9 * (1 - q), Y - Math.sin(b) * 9 * (1 - q)); g.stroke(); }
    }
    g.restore();
  }
}
ACTS.fest = () => enterFest(); PLACE_INFO.fest = '季節の行事を楽しむ'; PLACE_TAG.fest = '行事';
