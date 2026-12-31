// 家の中：部屋を自由に歩く。お店とちがって「用件」はなく、さわった家具でできることが変わる。何もしないで、すわっていてもいい
// 部屋の重ね方はお店と同じしくみ（world/shop.js の shopIn・shopMap）で、shopMap.home が目印
const inHome = () => !!shopIn && !!shopMap.home;
const homeKind = () => homeNow().like || S.home;
const HOME_LOOK = { apart: ['#f2ead9', WOOD], mansion: ['#eef0f4', ['#d3b78f', '#cdb088', 1]], house: ['#f5eedd', ['#c3945f', '#bb8b56', 1]], tower: ['#e8ecf2', ['#b3a99f', '#aca297', 1]] };
const FUN_NAME = { lounge: ['ラウンジへのドア', 'ラウンジへ'], nap: ['ハンモック', 'ハンモックへ'], tea: ['縁側', '縁側に出る'], art: ['アトリエ', 'アトリエへ'], garden: ['庭への窓', '庭のほうへ'], tower: ['大きな窓', '窓のそばへ'] };
const funKind = () => S.home === 'tower' ? 'tower' : S.home === 'house' ? 'garden' : homeNow().fun || '';
// 家具の置き場所：[左, 上, はば, おく行き, 立つ所x, 立つ所y, 向き]。big=広い家
const HOME_PLAN = {
  small: { w: 8, h: 7, bed: [0, 1, 2, 2, 2, 2, 'left'], desk: [3, 0, 2, 1, 3, 1, 'up'], cook: [6, 0, 2, 1, 6, 1, 'up'], bath: [6, 3, 2, 2, 5, 4, 'right'], table: [3, 4, 2, 1, 4, 3, 'down'], sit: [2, 4, 1, 1, 2, 4, 'right'], box: [0, 6, 2, 1, 1, 5, 'down'], leaf: [7, 6, 1, 1, 6, 6, 'right'] },
  big: { w: 11, h: 8, bed: [0, 1, 2, 2, 2, 2, 'left'], fun: [3, 0, 2, 1, 3, 1, 'up'], desk: [5, 0, 2, 1, 5, 1, 'up'], cook: [8, 0, 3, 1, 9, 1, 'up'], bath: [9, 3, 2, 2, 8, 4, 'right'], tv: [0, 4, 1, 2, 1, 4, 'left'], table: [2, 4, 1, 2, 1, 4, 'right'], sit: [3, 4, 1, 2, 3, 5, 'left'], box: [0, 7, 2, 1, 1, 6, 'down'], leaf: [10, 7, 1, 1, 9, 7, 'right'] },
};
function homeRoom(b) {
  const big = !!homeNow().big, P = HOME_PLAN[big ? 'big' : 'small'], [wall, rug] = HOME_LOOK[homeKind()] || HOME_LOOK.apart, mid = Math.floor(P.w / 2), fun = funKind(), tv = hasBig('tv'), at = [];
  const add = (k, name, verb, tall, more, from) => { const [x, y, w, h, dx, dy, face] = P[from || k]; at.push(Object.assign({ id: 'h_' + k, name, verb, x, y, w, h, tall, door: { x: dx, y: dy }, face, lv: 1, spot: 1 }, more)); };
  add('bed', has('bed') ? 'ベッド' : 'ふとん', has('bed') ? 'ベッドで休む' : 'ふとんで休む', 0.6);
  add('desk', 'つくえ', 'つくえに向かう', 1, { sit: 1 }); add('cook', '台所', '台所に立つ', 0.9); add('bath', 'お風呂', 'お風呂をわかす', 0.5);
  if (P.fun && FUN_NAME[fun]) add('fun', ...FUN_NAME[fun], 1.9);
  add('rest', tv ? 'テレビ' : 'テーブル', tv ? 'テレビの前へ' : 'くつろぐ', tv ? 1.2 : 0.4, null, tv ? 'tv' : 'table');
  add('sit', hasBig('sofa') ? 'ソファ' : 'クッション', 'すわる', 0.4, { sit: 1 }); add('box', '物入れ', '物入れをあける', 0.7); if (has('plant')) add('leaf', '観葉植物', '水をあげる', 0.9);
  const crib = !!cribBaby(); if (crib) at.push({ id: 'h_crib', name: cribBaby().n, verb: '顔を見る', x: 1, y: 3, w: 1, h: 1, tall: 0.6, door: { x: 2, y: 3 }, face: 'left', lv: 1, spot: 1 });
  at.push({ id: 'out', name: '玄関', x: mid - 1, y: P.h, w: 3, h: 0.7, tall: 0.05, door: { x: mid, y: P.h - 1 }, verb: '外へ出る', lv: 1, spot: 1 });
  const wins = fun === 'tower' ? [[0.2, 0.35, 2.4, 1.8], [2.75, 0.35, 2.1, 1.8]] : P.fun ? [[0.4, 0.95, 1.6, 1.05]].concat(fun && fun !== 'lounge' ? [[3, 0.1, 2, 2]] : [[3.1, 0.95, 1.7, 1.05]]) : [[0.4, 0.95, 1.5, 1.05]];
  return { home: 1, b, fl: { name: '' }, w: P.w, w0: P.w, h: P.h, rug, wall, big, plan: P, fun, out: '外へ出る', at, put: [], seats: [], run: [], walk: [], say: [], n: 0, crib, line: petHello() || homeLine(), pic: wins.map(a => ['win', ...a]),
    block: ['bed', 'desk', 'cook', 'bath', 'table', 'box'].concat(tv ? 'tv' : [], has('plant') ? 'leaf' : []).map(k => P[k].slice(0, 4)).concat(crib ? [[1, 3, 1, 1]] : []) };
}
// 帰ってきたときの、ひとこと。することを決めつけない
function homeLine() {
  const h = S.t / 60, l = S.rain ? ['雨の音が、窓のむこうから聞こえる。', '外は雨。家にいるのも、わるくない。'] : h < 10 ? ['朝の光が、床にのびている。', '静かな朝。まだ少し、ねむい。'] : h < 17 ? ['窓から、いい風が入ってくる。', '部屋の時計が、こちこち鳴っている。', '今日は、何をしてもいい。何もしなくてもいい。'] : h < 21 ? ['ただいま。やっぱり、家は落ち着く。', 'どこかの家から、夕ごはんのにおいがする。'] : ['町が、だんだん静かになっていく。', '夜の部屋は、少しだけ広く感じる。'];
  return pick(l.concat(has('plant') ? '観葉植物の葉が、少しのびた気がする。' : [], has('coffee') ? 'コーヒーのにおいが、まだ残っている。' : []));
}
const goHome = () => { S.stay = null; S.homeDay = S.day; openRoom(homeB(), 0); };
const homeMust = () => !S.biz && !hunting() && !isHoliday() && !S.worked && S.t < 16 * 60, homeFar = () => isRemote() && !S.worked;       // これから仕事の日 / 在宅勤務のとちゅう
function homeGoal() {
  const spot = id => shopMap.at.find(t => t.id === 'h_' + id), left = Math.ceil(startAt() - S.t);
  if (homeFar()) return [lunchTime() ? 'お昼休み。家で食べても、町へ出てもいい。' : '在宅勤務中。つくえで、仕事のつづきをしよう。', spot('desk')];
  if (homeMust()) return [canRemote() ? '家で働くなら、つくえへ。会社へ行くなら「外へ出る」。' : left > 0 ? '仕事の日。始業まであと' + left + '分。' : '遅刻です！ いそいで会社へ。', null];
  return [S.t >= 22 * 60 ? 'もうおそい時間。' + spot('bed').name + 'で寝ると、明日の朝になる。' : shopMap.line, S.t >= 22 * 60 ? spot('bed') : null];
}
// ---- 家具ごとのカード ----
function homeDesk() {
  if (homeFar()) { sheet('つくえ', '在宅勤務中。' + clockText(endAt()) + 'まで。', remoteOption('home').concat({ label: 'もどる', on: closeSheet })); return setFree(); }
  homeCard('つくえ', has('pc') ? '自分用のパソコンがある。' : '古いノートパソコンと、本が少し。', remoteOption('home').concat(pcRows(), homeDo('study'), canRehearse() ? talkRow() : []));
}
// パソコンやノートを閉じたら、開いた所（つくえ か、できることの一覧）へもどる
function pcClose() { const t = inHome() && me.sit && nearDoor(); return t && t.id === 'h_desk' ? homeDesk() : enterHome(); }
const homeDo = (...ks) => HOME_DO.filter(h => ks.includes(h.k)).map(h => homeRow(h, closeSheet));
function homeCard(title, lead, rows) { sheet(title, homeFar() ? '在宅勤務のとちゅう。仕事のあとにしよう。' : lead, (homeFar() ? [] : rows).concat({ label: 'もどる', on: closeSheet })); setFree(); }
Object.assign(ACTS, {
  h_bed: b => homeCard(b.name, 'いま ' + clockText(S.t) + '。', (homeMust() ? restOptions() : [sleepRow()]).concat(homeDo('nap'), hunting() ? [] : wakeRow(closeSheet))),
  h_desk: () => homeDesk(),
  h_cook: () => homeCard('台所', S.food ? '冷蔵庫に、材料がある。' : '冷蔵庫は、ほとんどからっぽ。', homeDo('cook')),
  h_bath: () => homeCard('お風呂', 'ゆっくりつかろうか。', homeDo('bath')),
  h_rest: b => homeCard(b.name, 'すきなことをして、すごそう。', homeDo('movie', 'call', 'train')),
  h_box: () => homeCard('物入れ', 'そうじ道具と、使わなくなった物。', homeDo('clean', 'sell')),
  h_leaf: () => homeCard('観葉植物', '元気に育っている。', homeDo('plant')),
  h_fun: b => homeCard(b.name, S.rain ? '外は雨がふっている。' : skyTint(S.t).dark > 0.4 ? '外は、もう暗い。' : '外の光が、気持ちいい。', homeFun(closeSheet)),
  // すわって、ぼんやりする。カードは出ない。立つときは歩くだけ
  h_sit(b) { if (S.visited.h_sit) return; S.visited.h_sit = 1; addMood(3); updateHud(); toast(b.name + 'にすわって、ひと息ついた。気分+3'); },
});

// ---- 見た目 ----
function homeRug(c) { const [x, y, w, h] = shopMap.plan.table, k = { house: '#d9c79a', tower: '#8f9bb0' }[homeKind()] || '#9fb7cf'; rr(c, x - 1.1, y - 0.7, w + 2, h + 1.3, 0.2, k); rr(c, x - 0.98, y - 0.58, w + 1.76, h + 1.06, 0.14, shade(k, 1.08)); const b = shopMap.plan.bath; c.fillStyle = '#d5e4ea'; c.fillRect(b[0] - 0.1, b[1] - 0.6, b[2] + 0.1, b[3] + 0.8); }
function homeMesh(m, B) {
  const p = shopMap, P = p.plan, oak = { tower: [0.45, 0.42, 0.42], mansion: [0.72, 0.58, 0.42] }[homeKind()] || [0.7, 0.5, 0.31], top = oak.map(v => Math.min(1, v * 1.2)), white = [0.96, 0.97, 0.97], ink = [0.17, 0.2, 0.27], navy = [0.26, 0.4, 0.62], pale = [0.89, 0.93, 0.98], steel = [0.72, 0.76, 0.8], glow = [0.4, 0.74, 0.92];
  let [x, y, w, h] = P.bed;
  if (has('bed')) { B(x + 0.1, 0, y - 0.02, 1.75, 0.26, 1.95, oak); B(x + 0.1, 0, y - 0.08, 1.75, 0.78, 0.12, oak); B(x + 0.16, 0.26, y + 0.06, 1.63, 0.17, 1.84, white); B(x + 0.13, 0.32, y + 0.7, 1.69, 0.17, 1.24, navy); B(x + 0.13, 0.49, y + 0.7, 1.69, 0.015, 0.3, [0.62, 0.76, 0.92]); [0.28, 1.02].forEach(a => B(x + a, 0.43, y + 0.14, 0.64, 0.1, 0.38, pale)); }
  else { B(x + 0.3, 0, y, 1.3, 0.1, 1.95, white); B(x + 0.24, 0.09, y + 0.62, 1.42, 0.1, 1.38, [0.52, 0.68, 0.86]); B(x + 0.62, 0.1, y + 0.08, 0.66, 0.1, 0.4, pale); }
  // つくえ
  [x, y, w] = P.desk; const wide = hasBig('desk'), d1 = wide ? w - 0.05 : 1.4, dc = wide ? [0.88, 0.8, 0.68] : top; B(x, 0.5, 0.05, d1, 0.06, 0.8, dc); [x + 0.03, x + d1 - 0.1].forEach(a => [0.1, 0.74].forEach(b => B(a, 0, b, 0.07, 0.5, 0.07, wide ? ink : oak)));
  if (has('pc')) { B(x + 0.45, 0.56, 0.24, 0.1, 0.14, 0.08, ink); B(x + 0.12, 0.68, 0.2, 0.78, 0.46, 0.05, ink); B(x + 0.16, 0.72, 0.25, 0.7, 0.38, 0.01, glow, true); B(x + 0.22, 0.56, 0.5, 0.5, 0.025, 0.17, white); }
  else { B(x + 0.28, 0.56, 0.4, 0.46, 0.025, 0.32, steel); B(x + 0.28, 0.58, 0.36, 0.46, 0.3, 0.03, steel); B(x + 0.31, 0.61, 0.39, 0.4, 0.24, 0.005, glow, true); }
  [[0.42, 0.42, 0.36], [0.34, 0.5, 0.66], [0.85, 0.7, 0.4]].forEach((c, i) => B(x + d1 - 0.4 + i * 0.09, 0.56, 0.15, 0.08, 0.26 - i * 0.03, 0.2, c));
  const [, , , , cx, cy] = P.desk, seat = wide ? navy : [0.52, 0.58, 0.66]; m.tube(cx + 0.5, 0, cy + 0.6, 0.18, 0.05, 0.05, ink, 6); B(cx + 0.26, 0.15, cy + 0.36, 0.48, 0.06, 0.46, seat); B(cx + 0.26, 0.2, cy + 0.82, 0.48, 0.44, 0.06, seat);
  // 台所：流し・コンロ・冷蔵庫
  [x, y, w] = P.cook; B(x, 0, 0.05, w - 0.72, 0.66, 0.78, white); B(x - 0.02, 0.66, 0.03, w - 0.68, 0.06, 0.82, [0.56, 0.61, 0.68]); B(x + 0.1, 0.725, 0.25, 0.5, 0.005, 0.4, steel); m.tube(x + 0.35, 0.72, 0.16, 0.98, 0.02, 0.02, steel, 6); const sx = x + w - 1.05; m.tube(sx, 0.72, 0.45, 0.74, 0.17, 0.17, ink, 12); m.tube(sx, 0.74, 0.45, 0.92, 0.15, 0.16, S.food ? [0.86, 0.45, 0.3] : steel, 12); B(x, 1.35, 0.03, w - 0.72, 0.42, 0.36, top);
  B(x + w - 0.68, 0, 0.05, 0.66, 1.5, 0.72, [0.86, 0.89, 0.92]); B(x + w - 0.67, 0.95, 0.775, 0.64, 0.015, 0.005, ink); B(x + w - 0.6, 1.02, 0.78, 0.04, 0.3, 0.03, steel);
  if (has('coffee')) { const a = p.big ? x + 1 : x + 0.62; B(a, 0.72, 0.12, 0.22, 0.3, 0.24, ink); B(a + 0.05, 0.75, 0.36, 0.12, 0.1, 0.06, [0.62, 0.38, 0.22]); }
  // お風呂
  [x, y, w, h] = P.bath; B(x - 0.12, 0, y - 0.62, w + 0.12, 1.15, 0.07, white); B(x - 0.12, 0, y - 0.55, 0.07, 1.15, 0.85, white); B(x - 0.13, 1.15, y - 0.63, w + 0.13, 0.05, 0.09, oak); B(x - 0.13, 1.15, y - 0.55, 0.09, 0.05, 0.86, oak); B(x + 0.15, 0, y + 0.1, w - 0.2, 0.46, h - 0.2, white); B(x + 0.28, 0.46, y + 0.22, w - 0.46, 0.005, h - 0.44, [0.45, 0.76, 0.86]); [0.5, 1.1].forEach((a, i) => m.ball(x + 0.5 + a * 0.6, 0.62 + i * 0.16, y + 0.7 + i * 0.3, 0.16, 0.07, 0.1, white, 6, 4)); m.tube(x + w - 0.14, 0.4, y + 0.3, 0.72, 0.03, 0.03, steel, 6); m.ball(x + 0.9, 0.5, y + 1.3, 0.07, 0.06, 0.07, [0.98, 0.8, 0.3], 7, 5);
  // くつろぐ所
  [x, y, w, h] = P.table; B(x + 0.12, 0.24, y + 0.12, w - 0.24, 0.05, h - 0.24, top); [0.16, w - 0.24].forEach(a => [0.16, h - 0.24].forEach(b => B(x + a, 0, y + b, 0.08, 0.24, 0.08, oak))); m.tube(x + w * 0.5, 0.29, y + h * 0.5, 0.39, 0.05, 0.06, navy, 9); B(x + w * 0.5 + 0.1, 0.29, y + h * 0.5 - 0.2, 0.14, 0.02, 0.2, [0.85, 0.5, 0.4]);
  [x, y, w, h] = P.sit; if (hasBig('sofa')) { B(x + 0.1, 0.03, y + 0.05, 0.85, 0.17, h - 0.1, navy); B(x + 0.78, 0.1, y + 0.05, 0.2, 0.5, h - 0.1, navy); [y - 0.04, y + h - 0.13].forEach(b => B(x + 0.08, 0.03, b, 0.9, 0.34, 0.17, [0.2, 0.32, 0.52])); B(x + 0.72, 0.22, y + 0.25, 0.1, 0.26, 0.4, [0.95, 0.8, 0.5]); } else m.tube(x + 0.5, 0, y + h * 0.5 + (h > 1 ? 0.5 : 0.05), 0.1, 0.36, 0.33, [0.88, 0.58, 0.42], 12);
  if (hasBig('tv')) { [x, y, w, h] = P.tv; B(x + 0.05, 0, y + 0.05, 0.5, 0.34, h - 0.1, oak); B(x + 0.2, 0.38, y + 0.2, 0.07, 0.86, h - 0.4, ink); B(x + 0.27, 0.43, y + 0.25, 0.01, 0.76, h - 0.5, glow, true); }
  // 物入れ（手前にあるので、低い）
  [x, y, w] = P.box; B(x + 0.05, 0, y + 0.3, w - 0.1, 0.55, 0.62, oak); B(x + 0.02, 0.55, y + 0.27, w - 0.04, 0.05, 0.68, top); [0.12, w / 2 + 0.03].forEach(a => { B(x + a, 0.08, y + 0.28, w / 2 - 0.16, 0.4, 0.02, top); }); B(x + 0.3, 0.6, y + 0.45, 0.4, 0.2, 0.3, [0.85, 0.75, 0.55]);
  if (has('plant')) { [x, y] = P.leaf; plantMesh(m, x, y, white, [0.38, 0.7, 0.2]); }
  if (p.fun && P.fun) homeFunMesh(m, B, P.fun[0], oak, top);
  if (p.crib) cribMesh(m, B, 1, 3);
}
// 家ごとの楽しみが見えるように
function homeFunMesh(m, B, x, oak, top) {
  const k = shopMap.fun, cloth = [0.95, 0.72, 0.42], leaf = [0.42, 0.72, 0.28];
  if (k === 'lounge') { B(x + 0.3, 0, 0.02, 1.1, 1.85, 0.06, oak); B(x + 0.4, 0.1, 0.08, 0.9, 1.65, 0.02, top); m.ball(x + 1.18, 0.9, 0.13, 0.05, 0.05, 0.05, [0.95, 0.8, 0.4], 7, 5); }
  if (k === 'nap') { [x, x + 1.9].forEach(a => B(a, 0, 0.35, 0.08, 1.25, 0.08, oak)); for (let i = 0; i < 9; i++) B(x + 0.08 + i * 0.203, 0.42 + Math.pow((i - 4) / 4, 2) * 0.6, 0.2, 0.21, 0.05, 0.42, i % 2 ? cloth : [0.98, 0.94, 0.86]); }
  if (k === 'tea') { B(x - 0.05, 0, 0.05, 2.1, 0.16, 0.7, top); m.tube(x + 0.7, 0.16, 0.4, 0.18, 0.16, 0.16, [0.4, 0.26, 0.18], 12); [0.62, 0.8].forEach(a => m.tube(x + a, 0.18, 0.4, 0.27, 0.04, 0.05, [0.45, 0.62, 0.45], 8)); m.tube(x + 1.4, 0.16, 0.4, 0.22, 0.26, 0.26, [0.55, 0.36, 0.45], 12); }
  if (k === 'art') { [0.6, 1.3].forEach(a => B(x + a, 0, 0.45, 0.05, 1.3, 0.05, oak)); B(x + 0.45, 0.42, 0.5, 1.1, 0.05, 0.12, oak); B(x + 0.52, 0.47, 0.5, 0.96, 0.7, 0.04, [0.98, 0.97, 0.93]); B(x + 0.6, 0.55, 0.545, 0.8, 0.22, 0.005, leaf); B(x + 0.6, 0.77, 0.545, 0.8, 0.32, 0.005, [0.6, 0.82, 0.95]); m.ball(x + 1.2, 0.98, 0.55, 0.08, 0.08, 0.01, [0.98, 0.8, 0.35], 9, 6); }
  if (k === 'garden') [0.15, 1.6].forEach((a, i) => { m.tube(x + a + 0.12, 0, 0.35, 0.2, 0.12, 0.15, [0.8, 0.5, 0.35], 9); m.ball(x + a + 0.12, 0.34, 0.35, 0.17, 0.17, 0.17, leaf, 8, 6); m.ball(x + a + 0.15, 0.48, 0.42, 0.06, 0.06, 0.06, i ? [0.98, 0.82, 0.4] : [0.95, 0.5, 0.6], 6, 4); });
}
