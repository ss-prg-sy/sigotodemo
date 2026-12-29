// 会社の周年パーティー：創業100日・1周年・2周年…に、社員と歴代の主人公が集まる
// b.born = 会社ができた日（町の日にち） / b.fete = まだひらいていない記念日の名前
const feteName = b => { const age = townDay() - b.born, y = age / YEAR; return age === 100 ? '創業100日' : age > 0 && age % YEAR === 0 && (y <= 3 || y % 5 === 0) ? '創業' + y + '周年' : ''; };
const FETES = [{ l: 'みんなでケーキを食べる', per: 0, f: 1, m: 10, t: '大きなケーキを、みんなで切り分けた。' }, { l: '会社でごちそうパーティー', per: 8000, f: 2.5, m: 18, t: 'すしにピザにからあげ。笑い声がとぎれない。' }, { l: '会場を借りて、はなやかに', per: 30000, f: 5, m: 28, t: 'きらきらの会場に、大きな拍手がひびいた。' }];
const feteCost = (b, x) => x.per * (b.n + 1), elderFolk = () => townFolk().filter(p => p.elder);
const feteOpt = b => ({ label: '記念パーティーをひらく', note: b.fete, main: 1, on: () => feteHome() });
function feteMorning() {
  const out = [], b = S.biz, name = b && feteName(b);
  if (name) { b.fete = name; const big = /周年/.test(name); if (skipping && !big) feteDone(FETES[0]); out.push(Object.assign(() => feteHome(), { t: '「' + b.name + '」が' + name + 'をむかえた', stop: big })); }
  S.firms.forEach(x => { const n = feteName(x); if (/周年/.test(n)) out.push(Object.assign(() => feteGuest(x, n), { t: '「' + x.name + '」が' + n + 'をむかえた' })); });
  return out;
}
function feteHome() {
  const b = S.biz; if (!b || !b.fete) return closeSheet();
  sheet('「' + b.name + '」' + b.fete + '！', (S.elders.length ? '社員のみんなと、歴代の主人公が' : '社員のみんなが') + '、お祝いしたいそうです。どんなパーティーにする？', FETES.map((x, i) => ({ label: x.l, note: (x.per ? '会社のお金 ' + bigYen(feteCost(b, x)) : '無料') + '\n評判+' + x.f + '・気分+' + x.m, main: i === 1, off: b.cash < feteCost(b, x), on: () => feteShow(x) })).concat({ label: 'あとでひらく', note: '「経営」から、いつでも', on: closeSheet }), listBox([['社員', menText(b.n + 1)], ['会社のお金', bigYen(b.cash)]]));
}
function feteDone(x) {
  const b = S.biz, name = b.fete; b.cash -= feteCost(b, x); b.f += x.f; b.fete = ''; addMood(x.m); hereNow().slice(0, 12).forEach(s => { const k = fkey(s.p), f = (S.friends[k] || 0) + 1; if (![3, 6, 10].includes(f)) S.friends[k] = f; }); S.log.push('「' + b.name + '」の' + name + 'をお祝いした'); remember('「' + b.name + '」の' + name + 'を、みんなでお祝いした', 'work'); return name;
}
const FETE_SAY = ['「この会社に来て、よかったです」', '「つぎの記念日も、いっしょにお祝いしましょう」', '「はじめのころの話、また聞かせてください」', '「おかわりしてもいいですか？」'];
function feteShow(x) {
  const b = S.biz, old = elderFolk(), crew = hereNow().filter(s => !old.some(p => p.name === s.p.name)).map(s => s.p), name = feteDone(x), body = el('div'), guests = old.slice(-4).concat(shuffle(crew).slice(0, 7 - Math.min(4, old.length))); updateHud();
  body.append(fetePicture(name, guests, FETES.indexOf(x))); old.slice(-2).forEach(p => body.append(el('p', 'say', p.name + '（' + p.job.split('・')[0] + '）「あのころの町に、この会社を見せてやりたいよ。おめでとう」'))); guests.filter(p => !p.elder).slice(0, 2).forEach((p, i) => body.append(el('p', 'say', p.name + FETE_SAY[(i * 2 + Math.floor(Math.random() * 2)) % 4])));
  sheet(name + 'パーティー', x.t, [{ label: 'かんぱい！', main: 1, on: closeSheet }], body);
}
// 手放した会社からの招待
function feteGuest(b, name) {
  const mine = b.gen === S.gen, go = (m, t, pic) => () => { addMood(m); S.log.push('「' + b.name + '」の' + name + t); remember('「' + b.name + '」の' + name + t, 'work'); updateHud(); if (!pic) { closeSheet(); return toast('お花がとどいたと、お礼の電話があった'); } const body = el('div'); body.append(fetePicture(name, elderFolk().slice(-4).concat(NEW_GUESTS), 1), el('p', 'say', mine ? '「社長！ 来てくれたんですね。会社、ちゃんと大きくしてますよ」' : '「' + b.by + 'が作った会社、いまも元気ですよ」')); sheet(name + 'パーティー', '社員は' + menText(b.n + 1) + 'になっていた。', [{ label: 'かんぱい！', main: 1, on: closeSheet }], body); };
  sheet('招待状がとどいた', '「' + b.name + '」が' + name + 'をむかえます。\n' + (mine ? 'あなたが作った会社です。' : (b.gen || 1) + '代目の' + b.by + 'が作った会社です。') + '今夜、お祝いのパーティーがあります。', [{ label: 'お祝いに行く', note: '気分+18', main: 1, on: go(18, 'のお祝いに行った', 1) }, { label: 'お花をおくる', note: '5,000円・気分+6', off: S.money < 5000, on: () => { pay(5000); go(6, 'にお花をおくった')(); } }, { label: '心の中でお祝いする', on: closeSheet }]);
}
const NEW_GUESTS = [['#5f7f9a', '#2b2623'], ['#a0705a', '#4a3026'], ['#4f8f6d', '#33272a'], ['#6a5a80', '#7a4a34']].map(([c, hair]) => ({ c, hair, mob: 1 }));
function fetePicture(text, guests, lv) {
  const m = new Mesh(), warm = [[0.96, 0.94, 0.89], [0.93, 0.95, 0.98], [0.2, 0.24, 0.42]][lv], C = ['#e2513a', '#f0c04a', '#4f9a72', '#3f7fb5', '#e88aa6'].map(c => rgb(c));
  m.box(-9, -0.1, -2.4, 9, 0, 5, lv === 2 ? [0.62, 0.2, 0.22] : [0.82, 0.68, 0.5]); m.box(-9, 0, -2.4, 9, 5, -2.2, warm); m.box(-2, 1.72, -2.2, 2, 2.28, -2.14, [1, 0.99, 0.95]); m.box(-2.06, 1.66, -2.2, 2.06, 1.72, -2.12, C[1]); m.box(-2.06, 2.28, -2.2, 2.06, 2.34, -2.12, C[1]);
  for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, k = i % 6, x = s * (2.35 + (k % 3) * 0.3), y = 1.35 + Math.floor(k / 3) * 0.5 + (k % 2) * 0.14; m.ball(x, y, -1.9, 0.17, 0.21, 0.17, C[i % 5], 9, 6); m.box(x - 0.006, 0, -1.9, x + 0.006, y - 0.2, -1.89, [0.8, 0.8, 0.8]); }
  if (lv === 2) for (let i = 0; i < 26; i++) { const x = -3 + i * 0.24; m.box(x, 2.5 + Math.sin(i * 0.8) * 0.07, -2.1, x + 0.07, 2.57 + Math.sin(i * 0.8) * 0.07, -2.05, [1, 0.88, 0.5], true); }
  m.box(-1.5, 0, 1.15, 1.5, 0.42, 1.75, [0.98, 0.98, 1]); m.tube(0, 0.42, 1.45, 0.58, 0.26, 0.26, [1, 0.97, 0.92], 14); m.tube(0, 0.58, 1.45, 0.7, 0.17, 0.17, [1, 0.9, 0.93], 12); [-0.08, 0, 0.08].forEach(x => { m.box(x - 0.01, 0.7, 1.44, x + 0.01, 0.8, 1.46, C[3]); m.box(x - 0.012, 0.8, 1.438, x + 0.012, 0.835, 1.462, [1, 0.75, 0.3], true); });
  for (let i = 0; i < 4 + lv * 4; i++) { const x = (i % 2 ? 1 : -1) * (0.45 + Math.floor(i / 2) * (lv === 2 ? 0.19 : 0.26)); m.tube(x, 0.42, 1.4 + (i % 4 > 1 ? 0.15 : 0), 0.44, 0.09, 0.09, [1, 1, 1], 9); m.ball(x, 0.47, 1.4 + (i % 4 > 1 ? 0.15 : 0), 0.06, 0.045, 0.06, C[i % 5], 6, 4); }
  const parts = [{ o: m }].concat(bodyParts(LOOKS.suit || ME, 0, 0, 0.55, 0, 1.2)); guests.slice(0, 7).forEach((p, i) => { const back = i > 3, s = i % 2 ? 1 : -1, x = back ? [-1.15, 1.15, -0.4][i - 4] : s * (0.72 + Math.floor(i / 2) * 0.78); parts.push(...bodyParts(p, x, 0, back ? -0.75 : 0.35, -x * 0.12, 1.2)); });
  const cvs = drawStill(document.createElement('canvas'), 720, 380, parts, { x: 0, y: 1.05, z: 0.3, yaw: 0, pitch: 0.12, dist: 5.4, tan: 0.25 }, { R: 7, amb: [0.8, 0.82, 0.86], sunc: [0.34, 0.31, 0.26], sh: [-0.3, -0.6], bg: warm }), c = cvs.getContext('2d'), p = cvs.at([0, 2, -2.14]);
  c.fillStyle = '#c9402c'; c.font = 'bold 34px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祝 ' + text, p[0] / 100 * 720, p[1] / 100 * 380, 330); return cvs;
}
