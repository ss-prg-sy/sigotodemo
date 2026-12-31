// 社長が始める新しい事業（アプリ・お店・まちづくり）と、子会社
// S.biz.ven = [{ c: 種類, t: 中身, name, st: 'dev'（準備中）か 'on', end: できあがる日（町の暦）, base: はじめに出したお金, put: いままでに出したお金, fit: 町の声に合っているか, up: 準備のよさ, re: 見なおした回数, res: 結果0〜3（まだなら-1）, day: 前に新しくした日, lv: 広げた回数, who: まかせた人, kid: 教え子の名札, lot: のどか野の土地 }]
// min=はじめるのにいるお金（万円） / rate=結果ごとの、1か月の利益（出したお金に対して） / fade=1か月ごとに、どれだけあきられるか
const VEN = {
  app: { name: 'アプリ・ゲーム', about: '当たると大きい。でも、人気はだんだん落ちつく', min: 100, days: 28, rate: [-0.01, 0.03, 0.1, 0.26], fade: 0.94, fix: '大きくアップデートする', grow: 'サーバーと宣伝をふやす', on: '公開' },
  food: { name: 'お店・飲食', about: FIELD_NAME + 'の空き地に、会社のお店が建つ。長く安定', min: 500, days: 14, rate: [0, 0.035, 0.065, 0.1], fade: 1, fix: 'メニューを見なおす', grow: 'お店を大きくする', on: '開店' },
  build: { name: 'まちづくり', about: '工事の仕事を受ける。自分が建物を動かす・建てるお金も安くなる', min: 1000, days: 21, rate: [0.005, 0.035, 0.055, 0.085], fade: 1, fix: 'やり方を見なおす', grow: '職人さんと機械をふやす', on: '開業' },
};
const VEN_ITEM = {
  book: ['app', '家計簿アプリ', '毎月つかう', ['おサイフノート', 'ちょきんばこ', 'レシートさん']], study: ['app', '勉強アプリ', '学生に人気', ['まいにち5問', 'ノートのとなり', 'おぼえる森']], play: ['app', 'スマホゲーム', '遊びたい人は多い', ['ころころ商店街', 'ねこの配達便', 'ほしぞらパズル']],
  bread: ['food', 'パン屋さん', '朝からにぎわう', ['パンのみちくさ', 'こむぎ座', 'まるやけ堂']], diner: ['food', '食堂', 'おなかいっぱい', ['のどか食堂', 'ひだまり亭', 'よりみちごはん']], sweet: ['food', 'アイスのお店', '休日に人が来る', ['ひんやり屋', 'ミルク雲', 'アイスの小道']],
  haul: ['build', '引っこし工事', '建物を動かすお金が半額', ['そろり運び', 'まるごと引っこし社', 'ジャッキ組']], house: ['build', 'お店と家の工事', FIELD_NAME + 'に建てるお金が2割引き', ['こつこつ工務店', 'はしら屋', 'ひのき組']], high: ['build', 'ビルの工事', '自社ビルのお金が2割引き', ['そらまで建設', 'てっぺん組', 'あおぞら建築']],
};
const VEN_CARE = { easy: ['かんたんさ', 'だれでも、迷わず使える'], cheap: ['安さ', '気軽に手が出る値段にする'], fun: ['楽しさ', '人に話したくなるものにする'] };
// 町の声。どれも「何がほしい」とは、はっきり言わない
const VEN_VOICE = {
  app: { easy: ['説明書を読むところで、いつも止まるんだよね。', '母に教えるのに、1時間かかったよ。', '設定の画面が3つもあって、閉じちゃった。'], cheap: ['今月、毎月ひかれるものを数えたら6つもあって。', '無料の期間がおわる前に、いつも消してる。', 'スマホ代を見なおしてるところなんだ。'], fun: ['電車の中、みんな同じ画面をながめてるよ。', '入れたけど、3日で開かなくなっちゃった。', '友だちに見せたくなるの、最近ないなあ。'] },
  food: { easy: ['子どもをだっこしてると、片手しか空かなくて。', 'お昼休み、ならぶだけで終わっちゃった。', 'メニューが多いと、いつも同じものにしちゃう。'], cheap: ['家族4人だと、外で食べるのは月に1回かな。', '最近は、水とうとおにぎりを持って出るよ。', '給料日の前は、まっすぐ帰るね。'], fun: ['休みの日、どこも行った所ばかりでね。', '写真をとろうと思って、やめちゃった。', 'おみやげ、いつも同じおまんじゅうなの。'] },
  build: { easy: ['見積もりの紙、漢字ばかりで読めなくて。', '電話をかけたら、5回まわされたよ。', 'どこにたのめばいいのか、わからなくてね。'], cheap: ['屋根の修理、来年まで待とうかって話してるの。', '3社に聞いたら、けた違いでびっくりした。', '店を広げたいけど、銀行さんが首をふってね。'], fun: ['新しい建物、どれも灰色の箱みたいだね。', '駅前で待ちあわせても、目印がないんだ。', '孫が「この町、絵にかく所がない」って。'] },
};
const VEN_RES = ['はずれ', 'まあまあ', 'ヒット', '大ヒット'], VEN_FIX_DAYS = 14, VEN_TRY_DAYS = 7, VEN_LV = 4;
const venOf = b => b.ven || (b.ven = []), venMax = b => Math.max(1e7, (b.n + 1) * 5e5), venSlots = b => Math.min(5, 1 + Math.floor((b.n + 1) / 10)), venKind = v => VEN[v.c];
const venHeat = v => Math.max(0.15, Math.pow(venKind(v).fade, (townDay() - v.day) / 28)), venMonth = v => v.st === 'on' ? v.put * venKind(v).rate[v.res] * (v.res ? venHeat(v) : 1) : 0;
const venDay = v => Math.round(venMonth(v) / SHARE_DAYS / 100) * 100, venIn = b => (b.ven || []).reduce((a, v) => a + venDay(v), 0);
const plusYen = n => (n < 0 ? '-' : '+') + bigYen(Math.abs(n));
// まちづくりの事業があると、自分が動かす・建てるお金も安くなる
const venCut = (t, k) => S.biz && (S.biz.ven || []).some(v => v.st === 'on' && v.t === t) ? k : 1;
const venOpt = b => ({ label: '新しい事業', note: venOf(b).length ? venOf(b).length + 'つ' + (venIn(b) ? '・1日 ' + plusYen(venIn(b)) : '') : 'アプリ・お店・まちづくり', on: () => venHome() });
const venLeft = v => 'あと' + Math.max(1, v.end - townDay()) + '日';

// あといくつ始められるか。本業のある会社は、ほかの会社より2つ多い（ふえたぶんは本業だけ）
const venRoom = (b, c) => { const l = venOf(b), all = venSlots(b) + (MAIN_VEN[b.kind] ? 2 : 0) - l.length, n = isMain(b, c) ? all : Math.min(all, venSlots(b) - l.filter(v => !isMain(b, v.c)).length); return 'あと' + (c === 'food' ? n + 'けん出せる' : n + 'つ始められる'); };
function venHome() {
  const b = S.biz; if (!b) return careerNote(); const l = venOf(b), opts = firstOpt(b);
  if (l.length) opts.push({ head: 'いまの事業' }, ...l.map(v => ({ label: v.name, note: v.st === 'dev' ? VEN_ITEM[v.t][1] + '\n準備中 ' + venLeft(v) : VEN_RES[v.res] + '\n1日 ' + plusYen(venDay(v)), on: () => venCard(v) })));
  opts.push({ head: '新しく始める' }, ...Object.keys(VEN).map(c => { const k = VEN[c], no = l.length >= venSlots(b) + (MAIN_VEN[b.kind] ? 2 : 0) || !isMain(b, c) && l.filter(v => !isMain(b, v.c)).length >= venSlots(b) ? (venSlots(b) < 5 ? '社員が' + venSlots(b) * 10 + '人になったら' : 'これ以上は手がまわらない') : c === 'food' && !freeLots().length ? FIELD_NAME + 'に空き地がない' : b.cash < venMin(b, c) * 1e4 ? '会社のお金が ' + bigYen(venMin(b, c) * 1e4) + 'から' : ''; return { label: k.name, note: no || (isMain(b, c) ? '本業で、当たりやすい' : k.about) + '\n' + venRoom(b, c), off: !!no, on: () => venPick(c) }; }), { label: '経営にもどる', on: () => bizHome() });
  sheet('新しい事業', '会社のお金で、別の仕事を始めます。町の声をよく聞くほど、当たりやすくなります。\n会社のお金：' + bigYen(b.cash), opts); setFree('経営', () => bizHome());
}
function venPick(c) {
  sheet('何を作る？（1/3）', VEN[c].about + '。', Object.keys(VEN_ITEM).filter(t => VEN_ITEM[t][0] === c).map(t => ({ label: VEN_ITEM[t][1], note: VEN_ITEM[t][2], on: () => venPoint({ c, t }) })).concat({ label: 'もどる', on: venHome })); setFree('新しい事業', venHome);
}
// 町の声は、月と作るものごとに決まっている（開きなおしても変わらない）。3人のうち2人が、同じことで困っている
function venVoices(t, re) {
  const c = VEN_ITEM[t][0], m = grpMonth(), i = Object.keys(VEN_ITEM).indexOf(t), keys = Object.keys(VEN_CARE), r = n => Math.floor(rnd(m * 7 + i * 13 + (re || 0) * 31, n) * 1e4), care = keys[r(1) % 3], off = keys.filter(k => k !== care)[r(2) % 2], a = VEN_VOICE[c][care], s = r(3) % 3, l = [a[s], a[(s + 1) % 3]];
  l.splice(r(4) % 3, 0, VEN_VOICE[c][off][r(5) % 3]); return { care, l };
}
// d = { c, t }（新しく始める）か、{ c, t, v }（いまの事業を見なおす）
function venPoint(d) {
  const o = venVoices(d.t, d.v && d.v.re + 1), body = el('div'); o.l.forEach(t => body.append(el('p', 'say', '「' + t + '」')));
  sheet('何をいちばん大事にする？' + (d.v ? '' : '（2/3）'), '「' + VEN_ITEM[d.t][1] + '」のことを、町の3人に聞いてみた。いちばん多い困りごとは、なんだろう。', Object.keys(VEN_CARE).map(k => ({ label: VEN_CARE[k][0], note: VEN_CARE[k][1], on: () => { const n = Object.assign({}, d, { fit: k === o.care ? 1 : 0, care: k }); d.v ? venFixAsk(n) : venPlan(n); } })).concat({ label: 'もどる', on: () => d.v ? venCard(d.v) : venPick(d.c) }), body); setFree('新しい事業', venHome);
}
// まかせる人。教え子は、教室で集めた星が多いほど頼れる
function venTeam(b) {
  const busy = venOf(b).map(v => v.kid).filter(Boolean), self = working() ? '仕事のあとで' : S.sta < 30 ? '体力が足りない' : S.t > 20 * 60 ? 'もうおそい' : '';
  return [b.n ? { n: '社員にまかせる', who: '社員のチーム', up: 0, say: 'ふつうに進む' } : { n: '友だちに手つだってもらう', who: '手つだいの友だち', up: 0, say: 'ふつうに進む' }, { n: '自分でひっぱる', who: heroOf(), up: 0.08, me: 1, no: self, say: self || '体力-30、3時間かかる。当たりやすくなる' }].concat(kidHere().filter(k => kidStage(k) === 4 && !busy.includes(k.key)).sort((x, y) => y.les - x.les).slice(0, 2).map(k => ({ n: '教え子の' + k.n + 'さん', who: k.n + 'さん', kid: k.key, up: Math.min(0.1, 0.03 + k.les * 0.005), say: '教室の星' + k.les + 'こ分、当たりやすくなる' })));
}
function chipRow(list, now, go) { const c = el('div', 'chips'), draw = i => [...c.children].forEach((x, k) => { x.className = k === i ? 'on' : ''; x.setAttribute('aria-pressed', k === i); }); list.forEach((t, i) => { const x = el('button', '', t); x.onclick = () => { draw(i); go(i); }; c.append(x); }); draw(now); return c; }
function venPlan(d) {
  const b = S.biz, k = Object.assign({}, VEN[d.c], { min: venMin(b, d.c), days: venDays(b, d.c) }), names = VEN_ITEM[d.t][3], team = venTeam(b), top = Math.floor(Math.min(b.cash, venMax(b)) / 1e4), body = el('div'), inp = nameBox({ name: pick(names) }), say = el('p', 'hint'), sum = el('div'); let n = clamp(Math.floor(top / 2), k.min, k.min * 2) * 1e4, who = 0, test = 0;
  const all = () => Math.round(n * (test ? 1.1 : 1)), draw = () => { say.textContent = team[who].say; sum.replaceChildren(listBox([['大事にすること', VEN_CARE[d.care][0]], ['会社のお金', bigYen(b.cash) + ' → ' + bigYen(b.cash - all())], ['会社から1日に出るお金', bigYen(bizDayCost(b)) + (b.cash - all() < bizDayCost(b) * 15 ? '\nのこりが少なめ。気をつけて' : '')], [k.on + 'まで', k.days + (test ? VEN_TRY_DAYS : 0) + '日']])); };
  body.append(el('h3', 'part', '名前'), inp, el('h3', 'part', 'いくらかける？'), cashDial(k.min, top, n / 1e4, x => { n = x; draw(); }), el('p', 'hint', 'いまの社員の数だと、' + bigYen(venMax(b)) + 'まで。たくさんかけるほど、当たったときも、はずれたときも大きくなります。'), el('h3', 'part', 'だれにまかせる？'), chipRow(team.map(x => x.n), 0, i => { who = i; draw(); }), say, el('h3', 'part', '先に、少しの人にためしてもらう？'), chipRow(['すぐに始める', 'ためす（お金+10%・' + VEN_TRY_DAYS + '日）'], 0, i => { test = i; draw(); }), sum); draw();
  sheet('計画を決める（3/3）', '', [{ label: 'この計画で始める', main: 1, on: () => {
    const w = team[who], name = inp.value.trim(); if (!name) return toast('名前を入れてください'); if (w.no) return toast(w.no); if (all() > b.cash) return toast('会社のお金がたりません'); if (venOf(b).some(v => v.name === name)) return toast('その名前は、もう使っています');
    const go = lot => sure('「' + name + '」を始める？', '会社のお金から ' + bigYen(all()) + ' を使います。' + (lot ? '\n場所は、' + FIELD_NAME + 'の「' + byId(lot).spotName + '」です。' : '') + '\n' + (k.days + (test ? VEN_TRY_DAYS : 0)) + '日後に、' + k.on + 'します。', '始める', () => venStart(Object.assign({ name, n, cost: all(), test, w, lot }, d)));
    if (d.c !== 'food') return go(); const pickLot = x => go(x.id); sheet('どこに建てる？', '青い土地が、空いています。', freeLots().map(x => ({ label: x.spotName, note: '空いている', on: () => pickLot(x) })), fieldMap({ pick: freeLots(), on: pickLot })); setFree('新しい事業', venHome);
  } }, { label: 'もどる', on: () => venPoint({ c: d.c, t: d.t }) }], body); setFree('新しい事業', venHome);
}
function venStart(p) {
  const b = S.biz, k = VEN[p.c], days = venDays(b, p.c) + (p.test ? VEN_TRY_DAYS : 0); if (b.cash < p.cost || p.lot && !freeLots().some(x => x.id === p.lot)) return venHome();
  b.cash -= p.cost; b.cur.o += p.cost; if (p.w.me) { addSta(-30); S.t += 180; }
  venOf(b).push({ c: p.c, t: p.t, name: p.name, st: 'dev', end: townDay() + days, base: p.n, put: p.n, fit: p.fit, up: p.w.up + (p.test ? 0.08 : 0), re: 0, res: -1, day: townDay(), lv: 0, who: p.w.who, kid: p.w.kid || '', lot: p.lot || '' });
  if (p.lot) { S.field.build[p.lot] = { k: p.t, t: 0, d: S.day + days, name: p.name }; showField(); }
  addMood(12); S.log.push('新しい事業「' + p.name + '」を始めた'); updateHud();
  sheet('「' + p.name + '」が動きだした！', '「' + (p.w.me ? '社長といっしょなら、心づよいです！' : p.w.kid ? '先生、ぼくたちの出番ですね。まかせてください！' : 'みんなで、いいものにします！') + '」\n' + days + '日後に、' + k.on + 'します。', [{ label: '新しい事業を見る', main: 1, on: venHome }, { label: 'とじる', on: closeSheet }]); passBy();
}
function venCard(v) {
  const b = S.biz; if (!b || !venOf(b).includes(v)) return venHome(); const k = venKind(v), back = { label: '新しい事業にもどる', on: venHome }, cut = v.c === 'build' ? [['会社の役に立つこと', VEN_ITEM[v.t][2] + (v.st === 'on' ? '' : '\n（' + k.on + 'したら）')]] : [], spot = v.lot ? [['場所', FIELD_NAME + '\n' + byId(v.lot).spotName]] : [];
  if (v.st === 'dev') { sheet(v.name, VEN_ITEM[v.t][1] + 'の準備をしています。', [Object.assign(back, { main: 1 })], listBox([[k.on + 'まで', venLeft(v)], ['まかせた人', v.who], ['かけたお金', bigYen(v.put)], ...spot, ...cut])); return setFree('新しい事業', venHome); }
  const fix = venFixCost(v), heat = venHeat(v), most = v.lv >= VEN_LV, over = v.put + v.base > venMax(b) * 2, no = v.res < 2 ? 'ヒットしたら' : most ? 'いちばん大きい' : over ? '社員がふえたら' : b.cash < v.base ? 'お金がたりない' : '';
  sheet(v.name, '「' + ['お客さんが、なかなか来てくれません…。', '常連さんが、少しずつついてきました。', 'うれしい悲鳴です。毎日いそがしいですよ！', '取材の電話が鳴りやみません！'][v.res] + '」' + (v.res > 1 && heat < 0.7 ? '\n「ただ、このごろ少し、あきられてきたみたいです」' : ''), [
    { label: k.fix, note: b.cash < fix ? 'お金がたりない' : bigYen(fix) + '・' + VEN_FIX_DAYS + '日\n前より悪くはならない', main: v.res < 2 || heat < 0.7, off: b.cash < fix, on: () => venPoint({ c: v.c, t: v.t, v }) },
    { label: k.grow, note: no || bigYen(v.base) + '\n1日 ' + plusYen(venDay(v)) + ' → ' + plusYen(venDay(Object.assign({}, v, { put: v.put + v.base }))), off: !!no, on: () => sure(k.grow + '？', '会社のお金 ' + bigYen(b.cash) + ' から、' + bigYen(v.base) + ' を使います。', '広げる', () => { b.cash -= v.base; b.cur.o += v.base; v.put += v.base; v.lv++; if (v.lot && S.field.lots[v.lot]) { S.field.lots[v.lot].t = Math.min(UP_MAX, v.lv); showField(); } addMood(8); S.log.push('「' + v.name + '」を大きくした'); updateHud(); toast('「' + v.name + '」が大きくなった！'); venCard(v); }) }]
    .concat(v.lot ? moveOpt(v.lot, 'お店の場所を動かす') : [], { label: '名前を変える', on: () => venName(v) }, { label: 'この事業をやめる', note: v.lot && lotIn() || '+' + bigYen(v.put * 0.2), off: !!(v.lot && lotIn()), on: () => sure('「' + v.name + '」をやめる？', '売れる物を売って、会社に ' + bigYen(v.put * 0.2) + ' もどります。' + (v.lot ? '\nお店はなくなり、空き地にもどります。' : '') + '\nもとにはもどせません。', 'やめる', () => { b.cash += Math.round(v.put * 0.2); venClose(v); b.ven = b.ven.filter(x => x !== v); showField(); S.log.push('「' + v.name + '」をやめた'); updateHud(); toast('「' + v.name + '」を、たたんだ'); venHome(); }) }, back),
    listBox([['いまの調子', VEN_RES[v.res] + (k.fade < 1 && v.res ? '\n人気 ' + Math.round(heat * 100) + '%' : '')], ['1日に入るお金', plusYen(venDay(v))], ['1か月だと', '約 ' + plusYen(venMonth(v))], ['かけたお金', bigYen(v.put)], ['まかせた人', v.who], ...spot, ...cut])); setFree('新しい事業', venHome);
}
const venFixCost = v => Math.round(v.put * 0.3 / 1e4) * 1e4;
function venFixAsk(d) {
  const b = S.biz, v = d.v, k = venKind(v), c = venFixCost(v); if (b.cash < c) return venCard(v);
  sure(k.fix + '？', '「' + VEN_CARE[d.care][0] + '」を大事にして、作りなおします。\n会社のお金から ' + bigYen(c) + ' を使い、' + VEN_FIX_DAYS + '日かかります。そのあいだは、お休みです。', '始める', () => { b.cash -= c; b.cur.o += c; v.st = 'dev'; v.end = townDay() + VEN_FIX_DAYS; v.fit = d.fit; v.re++; S.log.push('「' + v.name + '」の見なおしを始めた'); updateHud(); toast(VEN_FIX_DAYS + '日後に、生まれかわります'); venHome(); });
}
function venName(v) {
  const inp = nameBox(v); sheet('事業の名前', '12文字まで。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); v.name = n; if (v.lot && S.field.lots[v.lot]) { S.field.lots[v.lot].name = n; showField(); } venCard(v); } }, { label: 'もどる', on: () => venCard(v) }], inp); setFree(v.name, () => venCard(v));
}
function venClose(v) { if (v.lot) { delete S.field.lots[v.lot]; delete S.field.build[v.lot]; } }
// 朝：準備ができた事業を始めて、当たりはずれが決まる
function venMorning() {
  const b = S.biz; venOf(b).filter(v => v.st === 'dev' && townDay() >= v.end).forEach(v => {
    const k = venKind(v), s = 0.1 + Math.random() * 0.55 + (v.fit ? 0.22 : 0) + v.up + (isMain(b, v.c) ? 0.06 : 0) + Math.min(0.06, b.f / 1000) + Math.min(2, v.re) * 0.06, r = Math.random() < 0.03 || s > 0.88 ? 3 : s > 0.58 ? 2 : s > 0.36 ? 1 : 0, first = v.res < 0;
    v.res = Math.max(v.res, r); v.st = 'on'; v.day = townDay(); b.f += [0, 1, 3, 6][v.res]; addMood([-6, 4, 14, 26][v.res]); S.log.push('「' + v.name + '」が' + (first ? k.on : '新しく') + 'した。' + VEN_RES[v.res]); if (first ? v.res > 1 : v.res > 2) remember('「' + v.name + '」が' + VEN_RES[v.res] + 'した', 'work');
    b.say.push(['「' + v.name + '」は、' + VEN_RES[v.res] + (v.res > 1 ? '！' : ''), (first ? k.on + 'しました。' : '新しくなりました。') + ['思ったより、人が集まりませんでした。「経営」の「会社」にある「新しい事業」で、もう一度町の声を聞いて、見なおせます。', '少しずつ、使ってくれる人がふえています。', '行列ができています。「経営」の「会社」にある「新しい事業」から、もっと広げられます。', '町じゅうが、この話でもちきりです！'][v.res] + '\n1日 ' + plusYen(venDay(v))]);
  });
}

// ---- 子会社 ----
const SUB_MAN = 6e5, SUB_MIN = 5, subMen = b => clamp(b.n, 10, FLOOR_CAP[4]), subMine = b => S.firms.filter(f => f.sub && f.grp === b.gid && b.gid).length, subSlots = b => Math.min(8, 1 + Math.floor((b.n + 1) / 20));
const subNo = b => b.n + 1 < SUB_MIN ? '社員が' + SUB_MIN + '人になったら' : subMine(b) >= subSlots(b) ? (subSlots(b) < 8 ? 'つぎは、社員が' + subSlots(b) * 20 + '人になったら' : 'これ以上は作れない') : b.cash < 5e6 ? '会社のお金が ' + bigYen(5e6) + 'から' : '';
const subOpt = b => ({ label: '新しい会社を作る（子会社）', note: subNo(b) || 'いまの社長のまま', off: !!subNo(b), on: subHome });
function subHome() {
  sheet('どんな会社を作る？', 'いまの会社の社長のまま、もう1つ会社を作ります。はじめからグループの会社になり、利益の3割が毎日入ります。', Object.keys(BIZ_KIND).map(k => ({ label: BIZ_KIND[k].name, note: BIZ_KIND[k].about, on: () => subPlan(k) })).concat({ label: 'もどる', on: groupHome })); setFree('グループ', groupHome);
}
function subPlan(k) {
  const b = S.biz, used = COMPANIES.concat(OWN).map(c => c.name), names = BIZ_KIND[k].names.filter(n => !used.includes(n)), inp = nameBox({ name: names.length ? pick(names) : '' }), top = Math.floor(Math.min(b.cash, subMen(b) * SUB_MAN) / 1e4), sites = Object.keys(SITES), body = el('div'), sum = el('div'); let n = Math.min(top, 600) * 1e4, at = 0;
  const men = () => Math.floor(n / SUB_MAN), off = () => FLOOR_CAP.findIndex(x => x >= men()), draw = () => sum.replaceChildren(listBox([['はじめの社員', menText(men())], ['オフィス', byId(sites[at]).name + '\n' + (SITES[sites[at]].max < off() ? 'この人数は入りきらない' : FLOOR_NAMES[off()])], ['会社のお金', bigYen(b.cash) + ' → ' + bigYen(b.cash - n)]]));
  body.append(el('h3', 'part', '名前'), inp, el('h3', 'part', 'いくら出す？'), cashDial(500, top, n / 1e4, x => { n = x; draw(); }), el('p', 'hint', bigYen(SUB_MAN) + 'につき、社員が1人入ります。いまは' + menText(Math.floor(top * 1e4 / SUB_MAN)) + 'まで。'), el('h3', 'part', 'どのビルに入る？'), chipRow(sites.map(id => byId(id).name), 0, i => { at = i; draw(); }), el('p', 'hint', '自社ビルは、会社ができてから建てられます。'), sum); draw();
  sheet('子会社の計画', BIZ_KIND[k].name + 'の会社です。', [{ label: 'この計画で作る', main: 1, on: () => { const name = newName(null, inp); if (!name) return; if (SITES[sites[at]].max < off()) return toast('このビルには、入りきらない人数です'); sure('「' + name + '」を作る？', '会社のお金から ' + bigYen(n) + ' を使います。\nいまの会社の社長は、つづけられます。', '作る', () => subFound(k, name, n, sites[at], off())); } }, { label: 'もどる', on: subHome }], body); setFree('グループ', groupHome);
}
function subFound(k, name, n, bld, off) {
  const b = S.biz, r = rulesOf(b), men = Math.floor(n / SUB_MAN); if (subNo(b) || b.cash < n) return groupHome();
  b.cash -= n; b.cur.o += n; b.f += 2; S.firms.push(Object.assign(toFirm({ name, kind: k, n: men - 1, days: r.days, flex: r.flex, wage: baseWage(k), own: 0, off, bld, born: townDay(), cash: 0, f: 3, sal: 500, pays: {}, auto: 1, ipo: 0 }, heroName()), { grp: newGid(b), sub: 1 }));
  syncBiz(); showField(); addMood(22); S.log.push('子会社「' + name + '」を作った'); remember('「' + b.name + '」が、新しい会社「' + name + '」を作った', 'work'); updateHud();
  sheet('「' + name + '」が生まれた！', '「社長、こっちはまかせてください！」\n新しい看板の前で、みんなで写真をとった。', [{ label: 'オフィスを建てる・移る', note: '自社ビルも建てられる', on: () => coOffice(COMPANIES[BASE_CO + S.firms.length - 1]) }, { label: 'グループを見る', main: 1, on: groupHome }, { label: 'とじる', on: closeSheet }], listBox([['社員', menText(men)], ['場所', byId(bld).name], ['グループから（1日）', '+' + bigYen(grpIn(b))], ['評判', '+2']])); setFree(); passBy();
}
Object.assign(LAND, {
  bread: { name: 'パン屋さん', kind: 'shop', tall: 2, cost: 600, pop: 45, roof: '#c98a3f', co: 1, say: '', lead: '会社のパン屋さん。焼きたてのかおり。', items: [li('焼きたてパン', 380, 15, 8, 12, '会社のパン屋さんで焼きたてパンを食べた'), li('サンドイッチと牛乳', 720, 25, 10, 20, '会社のパン屋さんでサンドイッチを食べた')] },
  diner: { name: '食堂', kind: 'shop', tall: 2.1, cost: 600, pop: 55, roof: '#b0503a', co: 1, say: '', lead: '会社の食堂。大きなおなべから湯気が上がる。', items: [li('日がわり定食', 850, 35, 10, 28, '会社の食堂で日がわり定食を食べた'), li('カレーライス', 700, 25, 9, 22, '会社の食堂でカレーを食べた')] },
  sweet: { name: 'アイスのお店', kind: 'shop', tall: 1.9, cost: 600, pop: 40, roof: '#7fb8c9', co: 1, say: '', lead: '会社のアイスのお店。ガラスのケースに12色。', items: [li('ダブルアイス', 520, 15, 14, 4, '会社のお店でダブルアイスを食べた'), li('いちごパフェ', 980, 30, 20, 8, '会社のお店でパフェを食べた')] },
});
