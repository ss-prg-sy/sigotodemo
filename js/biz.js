// 起業：自分の会社を作って、人をふやし、オフィスを広げていく
// S.biz = { name, kind, n: 社員の数（自分をのぞく）, cash: 会社のお金, f: 評判, work: たまっている仕事（人日）, off: オフィスの広さ, sal: 社長の年収（万円）, day: 作った日,
//   last: 最後に会社を動かした日, red: 赤字がつづいた日数, mile: 達成した節目, cur/prev: 4週ごとの出入り, hired: { w, n }, ad: 広告を出した週, auto: スキップ中に人をふやすか, ipo, say: 朝に出す知らせ, back: 前の会社 }
// 会社としての姿は COMPANIES[-1]。番号が -1 なので、名簿（一覧や応募先）には出てこない
const OWN = COMPANIES[-1] = { id: -1, name: '自分の会社', type: 'sier', people: 1, pay: 450, busy: 3, grow: 5, stable: 1, need: 0, catchy: 'ここから、はじめる。', flow: 'own', phase: 'all', wage: 'annual', mix: { order: 1, talk: 1, bug: 1, server: 1 }, style: 'flex3', home: 0, bonus: 0, floor: 2 };
Object.defineProperty(ROLES, 'ceo', { enumerable: false, value: { name: '社長', names: Array(5).fill('社長'), pay: 1, ot: DESK_OT, about: '会社の行き先を決める人。',
  get jobs() { const j = { pitch: 4, price: 2, estimate: 2, order: 1, talk: 1, check: 1 }; if (S.biz && S.biz.n >= 4) Object.assign(j, { assign: 3, steer: 2, pick: 3 }); return j; } } });
ROLE_WORD.ceo = '会社はね、人がそろって、やっと会社になるんだ。';
// unit=1人が1日働いた売上 / wage=1人1日のお金 / wave=仕事の波 / fame=評判ののびやすさ
const BIZ_KIND = {
  sier: { name: '受託開発', unit: 30000, wage: 21000, wave: 0.3, fame: 1, flow: 'second', about: 'お客さまのシステムを作る。仕事が安定して入ってくる。', names: ['ナミオト開発', 'こつこつシステムズ', 'アサガオ情報'] },
  web: { name: '自社アプリ', unit: 28500, wage: 21000, wave: 0.6, fame: 1.25, flow: 'own', about: '自分たちのアプリを育てる。評判が広まりやすい。', names: ['ポケットの星', 'マドベ', 'トナリノアプリ'] },
  consul: { name: 'ITコンサル', unit: 42000, wage: 30000, wave: 0.4, fame: 0.85, flow: 'prime', about: '相談にのって提案する。1件が高いかわりに、人にもお金がかかる。', names: ['ミチシルベ相談室', 'ヒラメキ総研', 'カケハシ企画'] },
  game: { name: 'ゲーム制作', unit: 28500, wage: 20000, wave: 1.1, fame: 1.05, flow: 'own', about: '仕事の波が大きい。ときどき大ヒットが出る。', names: ['まんまるゲームズ', 'ヒルネ工房', 'ドキドキ製作所'] },
};
const OFFICE_RENT = [80000, 500000, 2500000, 15000000, 80000000], OFFICE_BLD = ['c6', 'c5', 'c2', 'c1', 'c3'], HIRE_COST = 100000;
const SAL_STEPS = [240, 360, 500, 800, 1200, 2000, 3500, 6000];
const MILES = [[10, '全員の名前と顔が、まだわかる人数。'], [30, '「部署」ができて、会社らしくなってきた。'], [100, '知らない社員に、あいさつされるようになった。'], [300, '株式を上場できる大きさになった。'], [1000, 'テレビで、会社の名前を聞くようになった。'], [3000, '町のみんなが知っている大企業。ここまで来た。']];
const bigYen = n => { const a = Math.abs(n), t = a >= 1e8 ? (Math.floor(a / 1e6) / 100).toLocaleString('ja-JP') + '億円' : a >= 1e6 ? Math.floor(a / 1e4).toLocaleString('ja-JP') + '万円' : yen(Math.round(a)); return (n < 0 ? '-' : '') + t; };
const bizKind = () => BIZ_KIND[S.biz.kind], bizDemand = b => 1.6 * Math.pow(1 + b.f / 10, 2), bizLoad = b => b.work / (b.n + 1);
const bizUnit = b => BIZ_KIND[b.kind].unit * (1 + Math.min(0.4, b.f / 500)), bizDayCost = (b, n) => (n == null ? b.n : n) * BIZ_KIND[b.kind].wage + OFFICE_RENT[b.off] / 20;
// セーブの中身（S.biz）から、会社の姿を作りなおす
function syncBiz() {
  const b = S.biz; CITY.forEach(x => { if (x.co) x.co = x.co.filter(c => c !== OWN); });
  if (!b) { if (S.company === -1) Object.assign(S, { company: MY_FIRST, role: 'dev' }); return; }
  const k = BIZ_KIND[b.kind], bld = byId(OFFICE_BLD[b.off]);
  Object.assign(OWN, { name: b.name, type: b.kind, people: b.n + 1, pay: Math.round(k.wage * 260 / 1.15 / 10000), flow: k.flow, stable: b.n < 30 ? 1 : b.n < 100 ? 2 : b.n < 1000 ? 3 : b.n < 3000 ? 4 : 5, bld, floor: bld.rooms + 2 }); bld.co.push(OWN);
}

// ---- 会社を作る ----
const bizCond = () => [['SEと同じ等級（経験' + Math.min(S.exp, RANKS[2].exp) + '/' + RANKS[2].exp + '）', rankIdx() >= 2], ['もとになるお金 50万円（いま ' + bigYen(S.money) + '）', S.money >= 500000]];
const bizBusy = () => working() ? '仕事のあとで' : scene === 'office' ? '会社を出てから' : S.ch.plan ? '転職が決まっている' : '';
function foundHome() {
  const c = bizCond(), ok = c.every(x => x[1]), busy = bizBusy(), body = el('div');
  body.append(el('p', 'say', '自分の会社を作って、社長になります。\n\n・仕事をとって、人をふやし、オフィスを広げる\n・会社のお金と、自分のお金は別\n・会社のお金が足りない日が15日つづくと、倒産\n・うまくいかなくても、前の会社にもどれます'), el('p', 'gift', c.map(x => (x[1] ? '○ ' : '・ ') + x[0]).join('\n')));
  sheet('起業する', busy || (ok ? 'どんな会社にする？' : 'まだ準備中。条件がそろうと、会社を作れます。'), Object.keys(BIZ_KIND).map(k => ({ label: BIZ_KIND[k].name, note: BIZ_KIND[k].about, off: !ok || !!busy, on: () => foundName(k) })).concat({ label: 'キャリアノートにもどる', on: careerNote }), body);
}
function foundName(k) {
  const body = el('div'), box = el('div', 'chips'), inp = el('input', 'name'); inp.maxLength = 12; inp.value = pick(BIZ_KIND[k].names); inp.setAttribute('aria-label', '会社の名前'); inp.autocomplete = 'off';
  BIZ_KIND[k].names.forEach(n => { const b = el('button', '', n); b.onclick = () => { inp.value = n; }; box.append(b); }); body.append(inp, box);
  sheet('会社の名前', '12文字まで。すきな名前をつけてください（あとから変えられます）。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); foundMoney(k, n); } }, { label: 'もどる', on: foundHome }], body); setFree('起業する', foundHome);
}
function foundMoney(k, name) {
  sheet('はじめのお金', '「' + name + '」に、自分のお金をいくら入れる？\n多いほど、早く人をやとえます。いまの所持金は ' + bigYen(S.money) + '。', [500000, 1000000, 3000000, 10000000].map((n, i) => ({ label: bigYen(n), note: S.money < n ? 'お金がたりない' : ['ひとりで小さく', '1〜2人やとえる', 'しっかり準備', 'はじめから全力'][i], main: i === 0, off: S.money < n, on: () => sure('「' + name + '」を作る？', myCo().name + 'をやめて、社長になります。\n自分のお金から ' + bigYen(n) + ' を会社に入れます。', '会社を作る', () => found(k, name, n)) })).concat({ label: 'もどる', on: foundHome })); setFree('起業する', foundHome);
}
function found(k, name, capital) {
  const old = myCo(), friends = teamBond(); pay(capital); S.hist.push({ c: old.id, n: old.name, d: tenure(), role: S.role });
  S.biz = { name, kind: k, n: 0, cash: capital, f: 3 + Math.min(9, Math.round(S.exp / 300) + S.rec.clean), work: 3, off: 0, sal: 240, day: S.day, last: S.worked || S.off ? S.day : S.day - 1, red: 0, mile: 0, cur: { m: otMonth(), i: 0, o: 0 }, prev: null, hired: null, ad: -1, auto: 1, ipo: 0, say: [], back: { c: old.id, role: S.role, sal: S.sal } };
  Object.assign(S, { company: -1, role: 'ceo', roleDay: S.day, sal: 1, coDay: S.day, proj: null, move: null, ot: null, rem: null, duty: null, solo: 0, kept: 0, carAt: 'home' }); S.ch = { apps: {}, scouts: [], plan: null };
  syncBiz(); addMood(25); S.log.push('「' + name + '」を作った！'); updateHud();
  sheet('会社ができました！', old.name + 'のみんなが「応援してるよ」と送り出してくれた。' + (friends >= 5 ? '\n仲良しの同僚から、小さな植木をもらった。' : '') + '\n\n出社して仕事をすると、会社の評判が上がって、仕事がふえていきます。画面の下の「経営」から、人をふやしたり、オフィスを移ったりできます。', [{ label: '経営を見る', main: 1, on: () => bizHome() }, { label: 'とじる', on: closeSheet }], listBox([['会社', name], ['しごと', BIZ_KIND[k].name], ['社員', '自分ひとり'], ['会社のお金', bigYen(capital)], ['オフィス', OWN.bld.name + ' ' + OWN.floor + '階（' + FLOOR_NAMES[0] + '）']])); setFree();
}

// ---- 会社の1日 ----
// 働いた日の終わり（stars=自分が集めた星）と、自分が休んだ平日（0）に動く。{ rows, text } を返す
function bizDay(stars) {
  const b = S.biz, k = bizKind(), men = b.n + 1; let text = '', out = bizDayCost(b); b.last = S.day;
  if (!b.cur || b.cur.m !== otMonth()) { b.prev = b.cur; b.cur = { m: otMonth(), i: 0, o: 0 }; }
  if (stars) out += dayPay(rankIdx()) + skillPay(dayPay(rankIdx()), stars);              // 社長の給料も、会社のお金から
  b.work += bizDemand(b) * (1 - k.wave / 2 + Math.random() * k.wave) * (0.8 + stars * 0.04);
  const cap = (b.n + (stars ? 1 : 0)) * (0.82 + stars * 0.032), done = Math.min(b.work, cap); b.work -= done; let inn = done * bizUnit(b);
  b.f += stars * 0.1 * k.fame; const busy = bizLoad(b);
  if (busy > 15) { b.f = Math.max(1, b.f - 0.25); b.work = Math.min(b.work, men * 20); if (Math.random() < 0.15) text = '\n仕事が多すぎて、納期におくれが出た。評判が少し下がった。'; }
  if (!text && Math.random() < 0.09) {
    const r = Math.random();
    if (b.kind === 'game' && r < 0.3) { const hit = men * 90000; inn += hit; b.f += 3; text = '\n新作が大ヒット！ 売上 +' + bigYen(hit); }
    else if (r < 0.45) { b.work += men * 3; text = '\n大きな契約が決まった！ 仕事がどっとふえた。'; }
    else if (r < 0.7) { b.f += 2; text = '\nお客さまが、知り合いの会社に紹介してくれた。評判アップ。'; }
    else if (r < 0.88 || b.n < 6) { const c = men * 14000; out += c; text = '\nパソコンやサーバーの入れかえで、' + bigYen(c) + 'の出費。'; }
    else { b.n--; text = '\n社員が1人、夢をかなえるために会社を旅立った。'; }
  }
  b.cash += Math.round(inn - out); b.cur.i += Math.round(inn); b.cur.o += Math.round(out);
  if (b.cash < 0) { if (++b.red === 1) b.say.push(['会社のお金が足りません', '「経営」から、自分のお金を入れるか、社長の給料を下げて立てなおそう。\nこのまま15日（平日）つづくと、倒産してしまいます。', 1]); } else b.red = 0;
  OWN.people = b.n + 1;
  return { rows: [['会社の売上', '+' + bigYen(inn)], ['会社から出たお金', '-' + bigYen(out)], ['会社のお金', bigYen(b.cash)]], text };
}
// 節目の人数になったら、朝に知らせる
function bizMile() { const b = S.biz; while (MILES[b.mile] && b.n + 1 >= MILES[b.mile][0]) { const [n, t] = MILES[b.mile++]; b.say.push(['社員が' + n.toLocaleString('ja-JP') + '人になった！', t]); addMood(15); S.town += Math.min(60, n / 5); } }
// 朝：たまった知らせを出す。倒産もここで
function bizMorning() {
  const b = S.biz; if (!b) return null;
  if (b.red >= 15) { const name = b.name; endBiz(); addMood(-30); return Object.assign(() => sheet('「' + name + '」は、店じまい', '会社のお金がつづかず、倒産しました。\n社員たちは「楽しかったです」と言って、つぎの場所へ。\n\n' + myCo().name + 'が「もどっておいで」と声をかけてくれました。身についた経験は、なくなりません。', [{ label: 'また、がんばろう', main: 1, on: closeSheet }]), { t: '「' + name + '」が倒産して、' + myCo().name + 'にもどった', stop: 1 }); }
  if (!b.say.length) return null; const say = b.say; b.say = [];
  return Object.assign(() => sheet(say.length > 1 ? '会社の知らせ' : say[0][0], say.length > 1 ? '' : say[0][1], [{ label: '経営を見る', main: 1, on: () => bizHome() }, { label: 'とじる', on: closeSheet }], say.length > 1 ? (() => { const d = el('div'); say.forEach(x => { const p = el('p', 'say'); p.append(el('b', '', x[0]), el('br'), x[1]); d.append(p); }); return d; })() : null), { t: say.map(x => x[0]).join('。'), stop: say.some(x => x[2]) });
}
// 会社をはなれて、前の会社にもどる
function endBiz() { const w = S.biz.back; S.hist.push({ c: -1, n: S.biz.name, d: tenure(), role: 'ceo' }); S.biz = null; Object.assign(S, { company: w.c, role: w.role, sal: w.sal, roleDay: S.day, coDay: S.day, proj: null, ot: null, rem: null, duty: null, solo: 0, carAt: 'home' }); syncBiz(); updateHud(); }

// ---- 人・オフィス・お金 ----
const hireMax = b => Math.max(2, Math.ceil(b.n * 0.2)), hireLeft = b => Math.max(0, Math.min(hireMax(b) - (b.hired && b.hired.w === weekNo() ? b.hired.n : 0), FLOOR_CAP[b.off] - b.n - 1));
function hire(n) { const b = S.biz; b.hired = { w: weekNo(), n: (b.hired && b.hired.w === weekNo() ? b.hired.n : 0) + n }; b.n += n; b.cash -= n * HIRE_COST; b.cur.o += n * HIRE_COST; bizMile(); syncBiz(); }
const adCost = b => (b.n + 3) * 50000, moveCost = i => OFFICE_RENT[i] * 3;
function runAd() { const b = S.biz, c = adCost(b); b.cash -= c; b.cur.o += c; b.ad = weekNo(); b.f += 3; }
function moveOffice(i) { const b = S.biz, c = moveCost(i); b.cash -= c; b.cur.o += c; b.off = i; syncBiz(); }
// スキップ中のおまかせ：仕事の量にあわせて人をふやし、いっぱいになったら広いところへ
function bizAuto(note) {
  const b = S.biz; if (!b || !b.auto || b.red) return; const w = bizKind().wage, load = bizLoad(b);
  if (load > 3) { const n = Math.min(hireLeft(b), Math.max(1, Math.ceil(b.n * 0.05)), Math.floor((b.cash - bizDayCost(b) * 12) / (HIRE_COST + w * 12))); if (n > 0) hire(n); }
  if (b.off < 4 && b.n + 1 >= FLOOR_CAP[b.off] * 0.96 && b.cash > moveCost(b.off + 1) + (bizDayCost(b) + OFFICE_RENT[b.off + 1] / 20) * 15) { moveOffice(b.off + 1); note('オフィスを「' + FLOOR_NAMES[b.off] + '」に引っこした', 1); }
  if (load < 5 && b.ad !== weekNo() && b.cash > adCost(b) * 3 + bizDayCost(b) * 15) runAd();
}
function bizTip() {
  const b = S.biz, l = bizLoad(b);
  if (b.cash < 0) return '会社のお金が足りません。自分のお金を入れるか、社長の給料を下げよう。';
  if (hireLeft(b) === 0 && b.n + 1 >= FLOOR_CAP[b.off] && b.off < 4) return 'オフィスがいっぱい。広いところへ移ると、もっと人をふやせます。';
  return l > 12 ? '仕事が山もり。人をふやさないと、納期におくれて評判が下がります。' : l > 4 ? '仕事は十分。人をふやすチャンスです。' : l > 1.5 ? 'ちょうどいい忙しさです。' : '仕事が少なめ。出社して星を集めるか、広告で評判を上げよう。';
}
const loadWord = b => { const l = bizLoad(b); return (l > 12 ? '多すぎる' : l > 4 ? '多め' : l > 1.5 ? 'ちょうどいい' : '少ない') + '（' + (l < 1 ? '1日ぶんより少し' : 'あと' + Math.round(l) + '日ぶん') + '）'; };
function bizHome() {
  const b = S.biz; if (!b) return careerNote(); const left = hireLeft(b), body = el('div'), flow = (m, d) => m ? '+' + bigYen(m.i) + '\n-' + bigYen(m.o) : d;
  body.append(el('p', 'say', bizTip()), listBox([['社員', (b.n + 1).toLocaleString('ja-JP') + '人（自分をふくむ）'], ['たまっている仕事', loadWord(b)], ['評判', String(Math.floor(b.f))], ['会社のお金', bigYen(b.cash)], ['この4週の出入り', flow(b.cur)], ['前の4週', flow(b.prev, '—')], ['オフィス', FLOOR_NAMES[b.off] + '\n' + (b.n + 1).toLocaleString('ja-JP') + '/' + FLOOR_CAP[b.off].toLocaleString('ja-JP') + '人'], ['社長の年収', b.sal + '万円']]));
  sheet(b.name, bizKind().name + '・' + (S.day - b.day + 1) + '日目', [
    { label: '人をふやす', note: left ? '今週あと' + left + '人' : b.n + 1 >= FLOOR_CAP[b.off] ? 'オフィスがいっぱい' : '今週はここまで', main: 1, off: !left, on: () => bizHire() },
    { label: '広告を出す', note: b.ad === weekNo() ? '今週はもう出した' : '評判+3\n' + bigYen(adCost(b)), off: b.ad === weekNo() || b.cash < adCost(b), on: () => sure('広告を出す？', '会社のお金から ' + bigYen(adCost(b)) + ' を使って、評判を上げます。', '広告を出す', () => { runAd(); toast('広告を出した。評判+3'); bizHome(); }) },
    { label: 'オフィスを移る', note: b.off < 4 ? 'つぎは「' + FLOOR_NAMES[b.off + 1] + '」' : 'いちばん広い', on: () => bizOffice() },
    { label: '組織図を見る', note: '部署と人数', on: () => bizOrg() }, { label: 'お金と給料', note: '社長の給料・お金を入れる', on: () => bizMoney() },
    { label: 'スキップ中の採用', note: b.auto ? 'おまかせで人をふやす' : '人をふやさない', on: () => { b.auto = b.auto ? 0 : 1; toast(b.auto ? 'スキップ中も、仕事にあわせて人をふやします' : 'スキップ中は、人をふやしません'); bizHome(); } },
    { label: '会社の名前を変える', on: () => bizRename() }, { label: '会社をゆずる', note: '社長をやめる', on: () => bizSell() }, { label: '自分のキャリアノート', note: '転職・バトンなど', on: careerNote }, { label: 'とじる', on: closeSheet }], body); $('sheet').classList.add('co');
}
function bizHire() {
  const b = S.biz, left = hireLeft(b), can = Math.min(left, Math.floor(b.cash / HIRE_COST)), k = bizKind(), list = [...new Set([1, Math.ceil(can / 2), can])].filter(n => n > 0 && n <= can);
  sheet('人をふやす', '求人を出す費用は、1人' + bigYen(HIRE_COST) + '。やとったあとは、1人につき1日 ' + yen(k.wage) + ' かかります。\nいまの仕事の量：' + loadWord(b), list.map((n, i) => ({ label: n.toLocaleString('ja-JP') + '人やとう', note: bigYen(n * HIRE_COST), main: i === 0, on: () => { hire(n); addMood(4); S.log.push('新しい社員が' + n + '人入った'); updateHud(); toast(n + '人、入社しました！'); bizHome(); } })).concat({ label: '経営にもどる', on: () => bizHome() }), can ? null : el('p', 'gift', left ? '会社のお金が足りません。' : '今週は、ここまでです。')); setFree('経営', bizHome);
}
function bizOffice() {
  const b = S.biz;
  sheet('オフィスを移る', '広いオフィスほど、たくさんの人が働けます。引っこし代は、会社のお金から。', FLOOR_NAMES.map((n, i) => { const c = moveCost(i), few = FLOOR_CAP[i] < b.n + 1, inOffice = scene === 'office'; return { label: n, note: i === b.off ? 'いまのオフィス' : FLOOR_CAP[i].toLocaleString('ja-JP') + '人まで\n' + (few ? '人が入りきらない' : inOffice ? '会社を出てから' : '引っこし ' + bigYen(c) + '\n家賃 4週 ' + bigYen(OFFICE_RENT[i])), main: i === b.off + 1, off: i === b.off || few || inOffice || b.cash < c, on: () => sure(n + 'に引っこす？', byId(OFFICE_BLD[i]).name + 'へ。\n引っこし代 ' + bigYen(c) + '、家賃は4週ごと ' + bigYen(OFFICE_RENT[i]) + ' になります。', '引っこす', () => { moveOffice(i); S.carAt = 'home'; addMood(12); S.log.push('オフィスを「' + n + '」に移した'); updateHud(); toast(OWN.bld.name + ' ' + OWN.floor + '階に引っこした！'); bizHome(); }) }; }).concat({ label: '経営にもどる', on: () => bizHome() })); setFree('経営', bizHome);
}
function bizMoney() {
  const b = S.biz, opts = SAL_STEPS.map(n => ({ label: '年収 ' + n.toLocaleString('ja-JP') + '万円', note: n === b.sal ? 'いまの給料' : n > 360 && n > 240 + (b.n + 1) * 40 ? '社員' + Math.ceil((n - 240) / 40) + '人から' : '1日 約' + yen(Math.round(n * 1e4 / 260 / 100) * 100), off: n === b.sal || n > 360 && n > 240 + (b.n + 1) * 40, on: () => { b.sal = n; toast('社長の年収を' + n.toLocaleString('ja-JP') + '万円にした'); updateHud(); bizMoney(); } }));
  [100000, 1000000, 10000000].filter(n => S.money >= n).forEach(n => opts.push({ label: '会社に' + bigYen(n) + '入れる', note: '自分のお金から', on: () => sure('会社にお金を入れる？', '自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(n) + ' を会社に入れます。', '入れる', () => { pay(n); b.cash += n; if (b.cash >= 0) b.red = 0; updateHud(); toast('会社に' + bigYen(n) + '入れた'); bizMoney(); }) }));
  if (!b.ipo && b.n + 1 >= 300) opts.unshift({ label: '株式を上場する', note: 'みんなから応援のお金を集める', main: 1, on: () => sure('株式を上場する？', 'だれでも、あなたの会社の株を買えるようになります。\n会社に3億円、あなたに5,000万円が入り、評判も上がります。', '上場する', () => { b.ipo = S.day; b.cash += 3e8; b.cur.i += 3e8; earn(5e7); b.f += 15; addMood(40); S.log.push('「' + b.name + '」が上場した！'); updateHud(); sheet('上場おめでとう！', '大きな鐘を、社員のみんなと鳴らした。\nひとりではじめた会社が、ここまで来ました。', [{ label: '経営を見る', main: 1, on: () => bizHome() }], listBox([['会社に', '+3億円'], ['あなたに', '+5,000万円'], ['評判', '+15']])); }) });
  sheet('お金と給料', '社長の給料は、会社のお金から出ます。上げすぎると、会社がやせてしまいます。', opts.concat({ label: '経営にもどる', on: () => bizHome() }), listBox([['会社のお金', bigYen(b.cash)], ['自分のお金', bigYen(S.money)]])); setFree('経営', bizHome);
}
// 部署：人がふえると、少しずつ分かれていく
const DEPTS = [['開発', 0.55, 2, '#3f6f9e'], ['営業', 0.16, 6, '#d0743c'], ['企画・デザイン', 0.1, 10, '#c9506a'], ['総務・人事・経理', 0.09, 20, '#7a7f52'], ['品質（QA）', 0.07, 50, '#7f5fa0'], ['インフラ', 0.06, 80, '#4f8f7a'], ['研究所', 0.04, 300, '#5d5a94'], ['地方の支社', 0.12, 1000, '#a0528f']];
function bizOrg() {
  const b = S.biz, list = DEPTS.filter(d => b.n >= d[2]), sum = list.reduce((a, d) => a + d[1], 0), body = el('div', 'org'); let rest = b.n; body.append(el('div', 'ceo', '社長　' + heroOf()));
  if (!list.length) body.append(el('p', 'say', b.n ? '社員は1人。なんでも、ふたりで相談。' : 'まだ、ひとり。なんでも自分でやります。'));
  const num = list.map((d, i) => { const n = i ? Math.round(b.n * d[1] / sum) : 0; rest -= n; return n; }); if (list.length) num[0] = rest;
  list.forEach((d, i) => { const r = el('div', 'dept'), bar = el('i'); bar.style.cssText = 'background:' + d[3] + ';width:' + Math.max(4, num[i] / b.n * 100) + '%'; r.append(el('span', '', d[0]), el('b', '', num[i].toLocaleString('ja-JP') + '人'), bar); body.append(r); });
  const nx = DEPTS.find(d => b.n < d[2]); sheet('組織図', b.name + '　全部で' + (b.n + 1).toLocaleString('ja-JP') + '人' + (nx ? '\n社員が' + (nx[2] + 1).toLocaleString('ja-JP') + '人になると「' + nx[0] + '」ができます。' : ''), [{ label: '経営にもどる', main: 1, on: () => bizHome() }], body); setFree('経営', bizHome);
}
const heroOf = () => S.hero.name === 'あなた' ? 'あなた' : S.hero.name;
function bizRename() {
  const inp = el('input', 'name'); inp.maxLength = 12; inp.value = S.biz.name; inp.setAttribute('aria-label', '会社の名前'); inp.autocomplete = 'off';
  sheet('会社の名前', '12文字まで。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); S.biz.name = n; syncBiz(); toast('「' + n + '」になりました'); bizHome(); } }, { label: '経営にもどる', on: () => bizHome() }], inp); setFree('経営', bizHome);
}
const bizValue = b => Math.max(0, Math.round((Math.max(0, b.cash) * 0.4 + b.n * 200000) / 10000) * 10000);
function bizSell() {
  const b = S.biz, v = bizValue(b), to = COMPANIES[b.back.c].name, busy = working() ? '仕事のあとで' : scene === 'office' ? '会社を出てから' : S.ch.plan ? '転職が決まっている' : '';
  sheet('会社をゆずる', '信頼できる社員に、会社をまかせます。あなたは' + to + 'にもどって、また働きます。\n\nつぎの主人公に会社をつがせたいときは、キャリアノートの「バトンをわたす」へ。', [{ label: '会社をゆずる', note: busy || '+' + bigYen(v), off: !!busy, on: () => sure('ほんとうに、ゆずる？', '「' + b.name + '」の社長をやめます。もとにはもどせません。', 'ゆずる', () => { endBiz(); earn(v); S.log.push('「' + b.name + '」を社員にゆずった'); updateHud(); sheet('ありがとう、社長', '「いつでも遊びに来てくださいね」と、花束をもらった。\n明日からは、また' + to + 'です。', [{ label: 'また、一歩から', main: 1, on: closeSheet }], listBox([['受けとったお金', '+' + bigYen(v)]])); }) }, { label: '経営にもどる', main: 1, on: () => bizHome() }]); setFree('経営', bizHome);
}
