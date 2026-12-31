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
const OFFICE_RENT = [80000, 500000, 2500000, 15000000, 80000000, 250000000], OFFICE_BLD = ['c6', 'c5', 'c2', 'c1', 'c3'], HIRE_COST = 100000;
// 借りられるビル。rent=家賃の倍率 / hire=人の集まりやすさ / fame=評判ののび方 / max=どの広さまで借りられるか
const SITES = {
  c6: { rent: 0.8, hire: 0.95, fame: 1, max: 2, say: '家賃が安い' }, c5: { rent: 1, hire: 1, fame: 1, max: 2, say: 'ふつうの家賃' }, c4: { rent: 1.15, hire: 1.06, fame: 1.02, max: 3, say: 'れんが造りで人気' },
  c2: { rent: 1.3, hire: 1.06, fame: 1.06, max: 3, say: 'お客さんが来やすい' }, c1: { rent: 1.6, hire: 1.14, fame: 1.08, max: 4, say: 'ガラス張りで明るい' }, c3: { rent: 2.1, hire: 1.22, fame: 1.14, max: 4, say: '町でいちばん有名' },
};
// 自社ビル。広さの段階ごとの、建てるお金と日数。家賃はなくなり、手入れのお金（家賃の1割）だけになる。高さは社員の数にあわせて、1階ずつふえていく
const OWN_BUILD = { 1: [3e7, 14], 2: [1.2e8, 20], 3: [7e8, 30], 4: [3.5e9, 45], 5: [1e10, 60] }, ownFloors = b => Math.round(between([1, 25, 99, 399, 1000, 3000, 10000, 20000, 50000], [2, 3, 5, 7, 9, 12, 16, 20, 26], b.n + 1)), OWN_SITE = { rent: 0.1, hire: 1.2, fame: 1.15 };
const siteOf = b => b.own ? OWN_SITE : SITES[b.bld] || { rent: 1, hire: 1, fame: 1 }, siteId = b => b.own ? lotOf(b) : b.bld || OFFICE_BLD[b.off];
const siteNext = (b, i) => b.bld ? SITES[b.bld].max >= i ? b.bld : 'c3' : null;      // おまかせで広げるときの行き先
const MILES = [[10, '全員の名前と顔が、まだわかる人数。'], [30, '「部署」ができて、会社らしくなってきた。'], [100, '知らない社員に、あいさつされるようになった。'], [300, '株式を上場できる大きさになった。'], [1000, 'テレビで、会社の名前を聞くようになった。'], [3000, '町のみんなが知っている大企業。ここまで来た。'], [10000, '社員の家族まであわせると、ひとつの町くらいの人数。'], [20000, 'この町で、2万人の会社はここだけ。'], [50000, '日本じゅうに名前が知られた、町いちばんの会社。ひとりではじめたころが、なつかしい。']];
// 2万人をこえられるのは、町で1社だけ。社員が1万人いて、利益が町でいちばんの会社が、先に5段階めの本社を建てたら決まる
const GIANT = 5, GIANT_FROM = 10000, BIG_MEN = 20000, BIG_COST = 0.3, bizAll = () => (S.biz ? [S.biz] : []).concat(S.firms), giantOf = () => bizAll().find(b => b.own === GIANT || b.site && b.site.i === GIANT), menCap = b => FLOOR_CAP[b.own === GIANT ? GIANT : 4];
const bizGain = b => Math.max(...[b.prev, b.cur].map(m => m ? m.i - m.o : 0)), coGain = c => Math.max(coMonth(c).gain, coMonth(c, 1).gain);
function topCo() { const l = COMPANIES.map(c => [c.firm ? firmOf(c) : c, coGain(c)]); if (S.biz) l.push([S.biz, bizGain(S.biz)]); return l.reduce((a, x) => x[1] > a[1] ? x : a)[0]; }
function giantNo(b) { const g = giantOf(); if (g) return g === b ? '' : '町で1社だけ。いまは「' + g.name + '」'; if (b.n + 1 < GIANT_FROM) return '社員が' + GIANT_FROM.toLocaleString('ja-JP') + '人になったら'; const t = topCo(); return t === b ? '' : '利益が町で1番の会社だけ。いまは「' + t.name + '」'; }
const roomUp = b => b.off < 4 || b.off === 4 && !giantNo(b);       // いまより広いオフィスにできるか
// 100万円からは、短く1つの単位で（1.23億円・46.3億円・463億円・2,345万円）。端数は切りすてる
const bigYen = n => { const a = Math.abs(n), short = v => { const k = v < 10 ? 100 : v < 100 ? 10 : 1; return (Math.floor(v * k + 1e-6) / k).toLocaleString('ja-JP'); }, t = a >= 1e12 ? short(a / 1e12) + '兆円' : a >= 1e8 ? short(a / 1e8) + '億円' : a >= 1e6 ? Math.floor(a / 1e4).toLocaleString('ja-JP') + '万円' : yen(Math.round(a)); return (n < 0 ? '-' : '') + t; };
const bizKind = () => BIZ_KIND[S.biz.kind], bizDemand = b => 1.6 * Math.pow(1 + b.f / 10, 2), bizLoad = b => b.work / (b.n + 1 - awayOf(b));
// 会社の決まり。b.days=週に何日まで在宅できるか（0〜5） / b.flex=フレックスか / b.wage=社員の平均年収（万円）。どれも自由に決められる
// work=はかどり方 / fame=評判ののび方 / hire=人の集まりやすさ / quit=やめやすさ / rent=オフィス代 / seat=オフィスに来る人の割合
const between = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
const styleOf = b => { const d = b.days == null ? 3 : b.days, fl = b.flex == null ? 1 : b.flex, u = d / 5, at = siteOf(b); return { work: 1.035 - u * 0.05 - fl * 0.005, fame: (0.9 + u * 0.14 + fl * 0.02) * at.fame, hire: (0.7 + u * 0.5 + fl * 0.1) * at.hire, quit: 1.7 - u * 0.75 - fl * 0.25, rent: (d >= 5 ? 0.7 : d >= 4 ? 0.85 : 1) * at.rent, seat: 1 - u * 0.7 }; };
const styleName = r => (r.days ? (r.flex ? 'フレックス＋' : '') + (r.days >= 5 ? 'ほぼリモート' : '週' + r.days + 'リモート') : r.flex ? 'フレックス（出社）' : '毎日出社');
const baseWage = k => Math.round(BIZ_KIND[k].wage * 260 / 1.15 / 10000), wageY = b => b.wage || baseWage(b.kind);      // 世の中のふつうの年収 / この会社の年収
const PAY_X = [0.6, 0.85, 1, 1.15, 1.35, 1.8, 2.5];
const payOf = b => { const k = wageY(b) / baseWage(b.kind), at = ys => between(PAY_X, ys, k); return { k, work: at([0.6, 0.9, 1, 1.1, 1.24, 1.45, 1.7]), fame: at([0.8, 0.94, 1, 1.05, 1.1, 1.15, 1.2]), hire: at([0.3, 0.7, 1, 1.3, 1.6, 1.9, 2.2]), quit: at([12, 4, 1, 0.5, 0.2, 0.1, 0.05]) }; };
const wageOf = b => BIZ_KIND[b.kind].wage * payOf(b).k, rentOf = (b, i) => OFFICE_RENT[i == null ? b.off : i] * styleOf(b).rent;
const bizUnit = b => BIZ_KIND[b.kind].unit * (1 + Math.min(0.4, b.f / 500)), bigCost = (b, n) => Math.max(0, (n == null ? b.n : n) + 1 - BIG_MEN) * BIZ_KIND[b.kind].wage * BIG_COST, bizDayCost = (b, n) => (n == null ? b.n : n) * wageOf(b) + rentOf(b) / 20 + raiseCost(b) + bigCost(b, n);       // bigCost=2万人をこえた分の、会社をまとめるお金
// セーブの中身（S.biz）から、会社の姿を作りなおす
function syncBiz() {
  const b = S.biz; if (b && !b.cur) b.cur = { m: otMonth(), i: 0, o: 0 };       // 会社を受けついだ日も、すぐにお金を使えるように
  syncOwn(); syncFirms(); syncField(); CITY.concat(FIELD).forEach(x => { if (x.co) x.co = x.co.filter(c => c !== OWN); });
  if (!b) { if (S.company === -1) Object.assign(S, { company: MY_FIRST, role: 'dev' }); return; }
  const r = rulesOf(b); STYLE.own = { name: styleName(r), days: r.days, flex: r.flex };
  const k = BIZ_KIND[b.kind], bld = byId(siteId(b));
  Object.assign(OWN, { name: b.name, type: b.kind, people: b.n + 1, pay: wageY(b), style: 'own', flow: k.flow, stable: b.n < 30 ? 1 : b.n < 100 ? 2 : b.n < 1000 ? 3 : b.n < 3000 ? 4 : 5, bld, floor: b.own ? ownFloors(b) : bld.rooms + 2 }); bld.co.push(OWN); OWN.pay = avgPay(b);
}

// 自社ビルのすがた：建てる前は広場、工事中は足場、できたら本社ビル
function syncOwn() {
  const b = landFirm('cown'), o = byId('cown'), was = [o.lv, o.tall, !!o.work, o.sign].join(); o.lv = b && (b.own || b.site) ? 1 : 1e9; o.work = !!(b && b.site); o.name = o.sign = b ? b.name + ' 本社' : '自社ビル'; o.crown = !!b && b.own === GIANT; o.tall = b && b.own ? 0.9 + ownFloors(b) * 0.95 : 2.8;
  if (scene === 'city' && playing && was !== [o.lv, o.tall, !!o.work, o.sign].join()) { rebuildSolid(); buildArt(); pushOut(me); }
}

// ---- 会社を作る ----
const bizCond = () => [['SEと同じ等級（経験' + Math.min(S.exp, RANKS[2].exp) + '/' + RANKS[2].exp + '）', rankIdx() >= 2], ['もとになるお金 50万円（いま ' + bigYen(S.money) + '）', S.money >= 500000]];
const bossFree = () => !!S.biz && !S.work;             // 社長は出社が自由。仕事をはじめていなければ、いつ帰っても休んでもいい
const bizBusy = () => working() ? '仕事のあとで' : scene === 'office' ? '会社を出てから' : S.ch.plan ? '転職が決まっている' : '';
function foundHome() {
  const c = bizCond(), ok = c.every(x => x[1]), busy = bizBusy(), body = el('div');
  body.append(el('p', 'say', '自分の会社を作って、社長になります。\n\n・仕事をとって、人をふやし、オフィスを広げる\n・会社のお金と、自分のお金は別\n・会社のお金が足りない日が15日つづくと、倒産\n・うまくいかなくても、前の会社にもどれます'), el('p', 'gift', c.map(x => (x[1] ? '○ ' : '・ ') + x[0]).join('\n')));
  sheet('起業する', busy || (ok ? 'どんな会社にする？' : 'まだ準備中。条件がそろうと、会社を作れます。'), Object.keys(BIZ_KIND).map(k => ({ label: BIZ_KIND[k].name, note: BIZ_KIND[k].about, off: !ok || !!busy, on: () => foundName(k) })).concat({ label: 'キャリアノートにもどる', on: careerNote }), body);
}
function foundName(k) {
  const body = el('div'), box = el('div', 'chips'), inp = el('input', 'name'); inp.maxLength = 12; inp.value = pick(BIZ_KIND[k].names); inp.setAttribute('aria-label', '会社の名前'); inp.autocomplete = 'off';
  BIZ_KIND[k].names.forEach(n => { const b = el('button', '', n); b.onclick = () => { inp.value = n; }; box.append(b); }); body.append(inp, box);
  sheet('会社の名前', '12文字まで。すきな名前をつけてください（あとから変えられます）。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); foundRules(k, n); } }, { label: 'もどる', on: foundHome }], body); setFree('起業する', foundHome);
}
const rulesOf = b => ({ kind: b.kind, days: b.days == null ? 3 : b.days, flex: b.flex == null ? 1 : b.flex, wage: wageY(b) });
// お金を決めるところの下にならべるボタン。list = [[名前, おしたときの金額を返す関数]]
function dialChips(list, go) { const c = el('div', 'chips'); list.forEach(([t, f]) => { const b = el('button', '', t); b.onclick = () => go(f()); c.append(b); }); return c; }
const dialPlus = (min, max, now) => [[10, '+10万'], [100, '+100万'], [1000, '+1,000万'], [10000, '+1億']].filter(([n]) => n < max - min && n * 1000 >= max).slice(-2).map(([n, t]) => [t, () => now() + n]);
// 年収を決めるところ：つまみ・数字の打ちこみ・ボタン。mid = [名前, 金額]（半分のかわりに置くボタン）
function moneyDial(min, max, now, set, mid) {
  const d = el('div', 'dial'), bar = el('input'), num = el('input', 'name'); bar.type = 'range'; bar.min = min; bar.max = max; bar.step = max > 20000 ? 50 : 5; num.type = 'text'; num.inputMode = 'numeric'; num.maxLength = String(max).length; bar.setAttribute('aria-label', '年収のつまみ'); num.setAttribute('aria-label', '年収（万円）');
  let at = now; const go = (v, from) => { v = at = clamp(Math.round(v), min, max); if (from !== bar) bar.value = v; if (from !== num) num.value = v; set(v); };
  bar.oninput = () => go(+bar.value, bar); num.oninput = () => { const v = numOf(num.value); if (v >= min && v <= max) go(v, num); };
  num.onchange = () => go(numOf(num.value) || at, null);
  const row = el('div', 'num'); row.append(num, el('b', '', '万円')); d.append(row, bar, el('small', '', bigYen(min * 1e4) + '〜' + bigYen(max * 1e4)), dialChips([...dialPlus(min, max, () => at), mid ? [mid[0], () => mid[1]] : ['半分', () => max / 2], ['最大', () => max]], v => go(v, null))); bar.value = num.value = now; return d;
}
// 会社の決まりを決めるところ（会社を作るときと、経営のときで共通）。r = rulesOf の形
function rulesBody(r) {
  const body = el('div'), box = el('div'), base = baseWage(r.kind), word = (v, a) => a[v < 0.6 ? 0 : v < 0.93 ? 1 : v < 1.07 ? 2 : v < 1.35 ? 3 : 4];
  const see = () => {
    const s = styleOf(r), p = payOf(r), gain = BIZ_KIND[r.kind].unit * s.work * p.work - wageOf(r);
    box.replaceChildren(listBox([['仕事のはかどり方', Math.round(s.work * p.work * 100) + '%'], ['人の集まりやすさ', word(s.hire * p.hire, ['とても集まりにくい', '集まりにくい', 'ふつう', '集まりやすい', 'とても集まりやすい'])], ['社員のやめやすさ', word(s.quit * p.quit / 1.2, ['ほとんどやめない', 'やめにくい', 'ふつう', '少しやめやすい', 'やめやすい'])], ['1人の1日のお金', yen(Math.round(wageOf(r)))], ['1人の1日のもうけ', (gain < 0 ? '-' : '+') + yen(Math.abs(Math.round(gain)))]]), el('p', 'say', gain < 0 ? 'この年収だと、仕事がいっぱいあっても赤字です。評判が上がると、1件の値段も上がります。' : p.k < 0.8 ? '年収がかなり低め。やめる人が多くなりそうです。' : 'もうけは、仕事が十分あるときの目安です。'));
  };
  const chips = (title, list, key) => { const c = el('div', 'chips'); list.forEach(([v, t]) => { const b = el('button', r[key] === v ? 'on' : '', t); b.onclick = () => { r[key] = v; [...c.children].forEach((x, i) => { x.className = list[i][0] === v ? 'on' : ''; }); see(); }; c.append(b); }); body.append(el('h3', 'part', title), c); };
  chips('リモートできる日（週に）', [0, 1, 2, 3, 4, 5].map(n => [n, n ? n + '日' : 'なし']), 'days');
  chips('フレックス', [[1, 'あり'], [0, 'なし（9時に始業）']], 'flex');
  body.append(el('h3', 'part', '社員の平均年収（ふつうは' + base + '万円）'), moneyDial(Math.ceil(base * 0.6 / 5) * 5, Math.floor(base * 2.5 / 5) * 5, r.wage, v => { r.wage = v; see(); }, ['ふつう', base]), el('h3', 'part', 'こうなりそう'), box); see();
  return body;
}
function foundRules(k, name) {
  const r = rulesOf({ kind: k });
  sheet('会社の決まり', '自由に決められます。あとから「経営」でも変えられます。', [{ label: 'この決まりにする', main: 1, on: () => foundPlace(k, name, r) }, { label: 'もどる', on: foundHome }], rulesBody(r)); setFree('起業する', foundHome);
}
function bizRules() {
  const b = S.biz, r = rulesOf(b), was = r.wage;
  sheet('働き方と社員の年収', '決めると、すぐに全員に反映されます。', [{ label: 'この決まりにする', note: working() ? '仕事のあとで' : '', main: 1, off: !!working(), on: () => { Object.assign(b, { days: r.days, flex: r.flex, wage: r.wage }); syncBiz(); updateHud(); toast(r.wage > was ? '年収を上げた。社員から、うれしい声！' : r.wage < was ? '年収を下げた。少しざわざわしている…' : '会社の決まりを決めた'); bizHome(); } }, { label: '経営にもどる', on: () => bizHome() }], rulesBody(r)); setFree('経営', bizHome);
}
// 社長の年収も、上限の中で自由に
// 244人（1億円）までは1人につき40万円、その先はゆるやかに、2万人で7億円、5万人で10億円まで
const salCap = men => Math.floor(between([2, 244, 1000, 10000, 19999, 50000], [360, 10000, 20000, 50000, 70000, 100000], men) / 5) * 5, salMax = b => salCap(b.n + 1);
function salNext(b) { const men = b.n + 1, k = men < 100 ? 10 : men < 1000 ? 100 : 1000, up = salCap(men + k) - salCap(men); return up ? '社員があと' + k.toLocaleString('ja-JP') + '人ふえると +' + bigYen(up * 1e4) : 'ここが、いちばん上'; }
// お金をいくら出すか：つまみ・数字の打ちこみ・足すボタン。1万円きざみで、つまみは小さい額ほど細かく動く（min・max・now は万円）
const numOf = t => +t.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\D/g, '');
function cashDial(min, max, now, set) {
  const d = el('div', 'dial'), bar = el('input'), num = el('input', 'name wide'), row = el('div', 'num'), say = el('small'), wide = Math.log(max / min) || 1; let v = now;
  bar.type = 'range'; bar.min = 0; bar.max = 1000; bar.setAttribute('aria-label', '金額のつまみ'); num.type = 'text'; num.inputMode = 'numeric'; num.maxLength = 9; num.setAttribute('aria-label', '金額（万円）');
  const go = (x, from) => { v = clamp(Math.round(x), min, max); if (from !== bar) bar.value = Math.log(v / min) / wide * 1000; if (from !== num) num.value = v; say.textContent = bigYen(v * 1e4) + '（' + bigYen(max * 1e4) + 'まで出せる）'; set(v * 1e4); };
  bar.oninput = () => { const x = min * Math.exp(bar.value / 1000 * wide), k = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1)); go(+bar.value === 1000 ? max : Math.round(x / k) * k, bar); };
  num.oninput = () => { const x = numOf(num.value); if (x >= min) go(x, num); }; num.onchange = () => go(numOf(num.value) || v, null);
  row.append(num, el('b', '', '万円')); d.append(row, say, bar, dialChips([...dialPlus(min, max, () => v), ['半分', () => max / 2], ['最大', () => max]], x => go(x, null))); go(now, null); return d;
}
function bizSalary() {
  const b = S.biz; let v = b.sal; const body = el('div'), box = el('div'), see = () => box.replaceChildren(listBox([['えらんだ年収', bigYen(v * 1e4)], ['1日あたり', '約' + yen(Math.round(v * 1e4 / 260 / 100) * 100)], ['いまの上限', bigYen(salMax(b) * 1e4)], ['つぎの上限', salNext(b)], ['会社のお金', bigYen(b.cash)]]));
  body.append(moneyDial(120, Math.max(salMax(b), b.sal), b.sal, x => { v = x; see(); }), box); see();
  sheet('社長の年収', '会社のお金から出ます。社員がふえるほど、上限も上がります。', [{ label: 'この年収にする', note: working() ? '仕事のあとで' : '', main: 1, off: !!working(), on: () => { b.sal = v; toast('社長の年収を' + bigYen(v * 1e4) + 'にした'); updateHud(); bizHome(); } }, { label: '経営にもどる', on: () => bizHome() }], body); setFree('経営', bizHome);
}
const siteNote = (id, i, k) => SITES[id].say + '\n家賃 4週 ' + bigYen(OFFICE_RENT[i] * SITES[id].rent * k);
function foundPlace(k, name, r) {
  const u = styleOf(r).rent;
  sheet('オフィスをえらぶ', 'はじめは「' + FLOOR_NAMES[0] + '」（' + FLOOR_CAP[0] + '人まで）。どのビルに借りる？\n人気のビルは家賃が高いかわりに、人が集まりやすくなります。あとから引っこしも、自社ビルを建てることもできます。', Object.keys(SITES).map(id => ({ label: byId(id).name, note: siteNote(id, 0, u), on: () => foundMoney(k, name, r, id) })).concat({ label: 'もどる', on: foundHome })); setFree('起業する', foundHome);
}
function foundMoney(k, name, r, id) {
  const most = Math.floor(S.money / 1e4); let n = 5e5; const ok = most >= 50;
  sheet('はじめのお金', '「' + name + '」に、自分のお金をいくら入れる？（50万円から）\n多いほど、早く人をやとえます。' + (MAIN_VEN[k] ? '\n' + bigYen(1e6) + 'あると、すぐに「' + FIRST_WORD[MAIN_VEN[k]] + '」ことができます。' : ''), [{ label: 'この金額で始める', note: ok ? '' : 'お金がたりない', main: 1, off: !ok, on: () => sure('「' + name + '」を作る？', myCo().name + 'をやめて、社長になります。\n自分のお金から ' + bigYen(n) + ' を会社に入れます。', '会社を作る', () => found(k, name, n, r, id)) }, { label: 'もどる', on: foundHome }], ok ? cashDial(50, most, Math.min(most, 100), x => { n = x; }) : null); setFree('起業する', foundHome);
}
function found(k, name, capital, r, id) {
  const old = myCo(), friends = teamBond(); pay(capital); S.hist.push({ c: old.id, n: old.name, d: tenure(), role: S.role });
  S.biz = { name, kind: k, days: r ? r.days : 3, flex: r ? r.flex : 1, wage: r ? r.wage : baseWage(k), n: 0, cash: capital, f: 3 + Math.min(9, Math.round(S.exp / 300) + S.rec.clean), work: 3, off: 0, bld: id, sal: 240, day: S.day, born: townDay(), last: S.worked || S.off ? S.day : S.day - 1, red: 0, mile: 0, cur: { m: otMonth(), i: 0, o: 0 }, prev: null, hired: null, ad: -1, auto: 1, ipo: 0, say: [], back: { c: old.id, role: S.role, sal: S.sal } };
  Object.assign(S, { company: -1, role: 'ceo', roleDay: S.day, sal: 1, coDay: S.day, proj: null, move: null, ot: null, rem: null, duty: null, solo: 0, kept: 0, carAt: 'home' }); S.ch = { apps: {}, scouts: [], plan: null };
  syncBiz(); addMood(25); S.log.push('「' + name + '」を作った！'); remember('「' + name + '」を作った', 'work'); updateHud();
  sheet('会社ができました！', old.name + 'のみんなが「応援してるよ」と送り出してくれた。' + (friends >= 5 ? '\n仲良しの同僚から、小さな植木をもらった。' : '') + '\n\n出社して仕事をすると、会社の評判が上がって、仕事がふえていきます。画面の下の「経営」から、人をふやしたり、オフィスを移ったりできます。', [...firstOpt(S.biz), { label: '経営を見る', main: firstOpt(S.biz).length ? 0 : 1, on: () => bizHome() }, { label: 'とじる', on: closeSheet }], listBox([['会社', name], ['しごと', BIZ_KIND[k].name], ['社員', '自分ひとり'], ['会社のお金', bigYen(capital)], ['オフィス', OWN.bld.name + ' ' + OWN.floor + '階（' + FLOOR_NAMES[0] + '）']])); setFree();
}

// ---- 会社の1日 ----
// 働いた日の終わり（stars=自分が集めた星）と、自分が休んだ平日（0）に動く。{ rows, text } を返す
function bizDay(stars) {
  const b = S.biz, k = bizKind(), men = b.n + 1; let text = '', out = bizDayCost(b); b.last = S.day;
  if (!b.cur || b.cur.m !== otMonth()) { b.prev = b.cur; b.cur = { m: otMonth(), i: 0, o: 0 }; }
  out += dayPay(rankIdx()) + skillPay(dayPay(rankIdx()), stars);              // 社長の給料も、会社のお金から。出社しない日も、きほん給は出る
  b.work += bizDemand(b) * (1 - k.wave / 2 + Math.random() * k.wave) * (0.8 + stars * 0.04);
  const cap = (b.n - awayOf(b) + raiseOf(b, 'w') + (stars ? 1 : 0)) * (0.82 + stars * 0.032) * styleOf(b).work * payOf(b).work, done = Math.min(b.work, cap); b.work -= done; let inn = done * bizUnit(b) + grpIn(b) + cusIn(b) + venIn(b);
  b.f += stars * 0.1 * k.fame * styleOf(b).fame * payOf(b).fame; if (b.pass && bizLoad(b) > PASS_FULL) inn += passAll(b, Math.floor(b.work - men * PASS_FULL * 0.75)); const busy = bizLoad(b);
  if (busy > 15) { b.f = Math.max(1, b.f - 0.25); b.work = Math.min(b.work, men * 20); if (Math.random() < 0.15) text = '\n仕事が多すぎて、納期におくれが出た。評判が少し下がった。'; }
  if (!text && Math.random() < 0.09) {
    const r = Math.random();
    if (b.kind === 'game' && r < 0.3) { const hit = men * 90000; inn += hit; b.f += 3; text = '\n新作が大ヒット！ 売上 +' + bigYen(hit); }
    else if (r < 0.45) { b.work += men * 3; text = '\n大きな契約が決まった！ 仕事がどっとふえた。'; }
    else if (r < 0.7) { b.f += 2; text = '\nお客さまが、知り合いの会社に紹介してくれた。評判アップ。'; }
    else if (r < 0.88 || b.n < 6) { const c = men * 14000; out += c; text = '\n' + (TRADE[b.kind] ? TRADE[b.kind].cost : 'パソコンやサーバーの入れかえ') + 'で、' + bigYen(c) + 'の出費。'; }
    else { b.n--; text = '\n社員が1人、夢をかなえるために会社を旅立った。'; }
  }
  // 給料が低い・決まりがきびしいと、少しずつ人がやめる
  const gone = Math.min(b.n, Math.floor(b.n * 0.001 * Math.max(0, payOf(b).quit * styleOf(b).quit - 1) + Math.random() * (payOf(b).quit * styleOf(b).quit > 1.2 && b.n > 3 ? 1 : 0)));
  if (gone) { b.n -= gone; if (!text && Math.random() < 0.25) text = '\n条件のいい会社へ、社員が' + gone + '人うつっていった。'; }
  b.cash += Math.round(inn - out); b.cur.i += Math.round(inn); b.cur.o += Math.round(out);
  if (b.cash < 0) { if (++b.red === 1) b.say.push(['会社のお金が足りません', '「経営」から、自分のお金を入れるか、社長の給料を下げて立てなおそう。\nこのまま15日（平日）つづくと、倒産してしまいます。', 1]); } else b.red = 0;
  OWN.people = b.n + 1;
  return { rows: [['会社の売上', '+' + bigYen(inn)], ['会社から出たお金', '-' + bigYen(out)], ['会社のお金', bigYen(b.cash)]], text };
}
// 節目の人数になったら、朝に知らせる
function bizMile() { const b = S.biz; while (MILES[b.mile] && b.n + 1 >= MILES[b.mile][0]) { const [n, t] = MILES[b.mile++]; remember('「' + b.name + '」の社員が' + n.toLocaleString('ja-JP') + '人になった', 'work'); b.say.push(['社員が' + n.toLocaleString('ja-JP') + '人になった！', t]); addMood(15); S.town += Math.min(60, n / 5); } }
// 朝：たまった知らせを出す。倒産もここで
function bizMorning() {
  const b = S.biz; if (!b) return null;
  if (b.red >= 15) { const name = b.name; grpFree(b.gid); venOf(b).forEach(venClose); endBiz(); showField(); addMood(-30); remember('「' + name + '」が店じまいした', 'work'); return Object.assign(() => sheet('「' + name + '」は、店じまい', '会社のお金がつづかず、倒産しました。\n社員たちは「楽しかったです」と言って、つぎの場所へ。\n\n' + myCo().name + 'が「もどっておいで」と声をかけてくれました。身についた経験は、なくなりません。', [{ label: 'また、がんばろう', main: 1, on: closeSheet }]), { t: '「' + name + '」が倒産して、' + myCo().name + 'にもどった', stop: 1 }); }
  if (b.site && S.day >= b.site.d) { const bigger = b.own; b.own = b.off = b.site.i; b.site = null; b.f += 5; S.carAt = 'home'; syncBiz(); addMood(30); S.log.push('「' + b.name + '」の自社ビルが完成した！'); remember('「' + b.name + '」の自社ビルが' + (bigger ? '大きくなった' : '完成した'), 'work'); b.say.push([bigger ? '自社ビルが大きくなりました！' : '自社ビルが完成しました！', (b.lot && b.lot !== 'cown' ? FIELD_NAME + 'に' : 'オフィス街の広場に') + '、「' + b.name + ' 本社」ができました。\n' + FLOOR_CAP[b.off].toLocaleString('ja-JP') + '人まで働けます。社員がふえるほど、ビルも高くなっていきます。評判+5']); }
  if (weekIdx() === 0) { newAppeals(skipping); salesWeek(); }
  venMorning(); groupPaper(b); helpBack(b);
  if (!b.say.length) return null; const say = b.say; b.say = [];
  return Object.assign(() => sheet(say.length > 1 ? '会社の知らせ' : say[0][0], say.length > 1 ? '' : say[0][1], [{ label: '経営を見る', main: 1, on: () => bizHome() }, { label: 'とじる', on: closeSheet }], say.length > 1 ? (() => { const d = el('div'); say.forEach(x => { const p = el('p', 'say'); p.append(el('b', '', x[0]), el('br'), x[1]); d.append(p); }); return d; })() : null), { t: say.map(x => x[0]).join('。'), stop: say.some(x => x[2]) });
}
// 会社をはなれて、前の会社にもどる
function endBiz() { const w = S.biz.back; S.hist.push({ c: -1, n: S.biz.name, d: tenure(), role: 'ceo' }); S.biz = null; Object.assign(S, { leave: Math.max(S.leave, restFirst(COMPANIES[w.c])), company: w.c, role: w.role, sal: w.sal, roleDay: S.day, coDay: S.day, proj: null, ot: null, rem: null, duty: null, solo: 0, carAt: 'home' }); syncBiz(); updateHud(); }

// ---- 人・オフィス・お金 ----
const hireMax = b => Math.max(2, Math.ceil(b.n * 0.2 * payOf(b).hire * styleOf(b).hire)), hireLeft = b => Math.max(0, Math.min(hireMax(b) - (b.hired && b.hired.w === weekNo() ? b.hired.n : 0), FLOOR_CAP[b.off] - b.n - 1));
function hire(n) { const b = S.biz; b.hired = { w: weekNo(), n: (b.hired && b.hired.w === weekNo() ? b.hired.n : 0) + n }; b.n += n; b.cash -= n * HIRE_COST; b.cur.o += n * HIRE_COST; bizMile(); syncBiz(); }
const adCost = b => (b.n + 3) * 50000, moveCost = (i, id) => OFFICE_RENT[i] * 3 * (id ? SITES[id].rent : 1);
function runAd() { const b = S.biz, c = adCost(b); b.cash -= c; b.cur.o += c; b.ad = weekNo(); b.f += 3; }
function moveOffice(i, id) { const b = S.biz, c = moveCost(i, id); b.cash -= c; b.cur.o += c; b.off = i; b.bld = id; syncBiz(); }
// いなかの土地は安いので、街の6割で建てられる
const ownCost = (i, lot) => Math.round(OWN_BUILD[i][0] * (lot === 'cown' ? 1 : 0.6) * venCut('high', 0.8));
function startSite(b, i, lot) { if (lot && !b.own) b.lot = lot; const c = ownCost(i, lotOf(b)); S.biz.cash -= c; S.biz.cur.o += c; b.site = { i, d: S.day + OWN_BUILD[i][1] }; syncBiz(); showField(); }
// スキップ中のおまかせ：仕事の量にあわせて人をふやし、いっぱいになったら広いところへ
function bizAuto(note) {
  const b = S.biz; if (!b || !b.auto || b.red) return; const w = wageOf(b), load = bizLoad(b);
  if (load > 3) { const n = Math.min(hireLeft(b), Math.max(1, Math.ceil(b.n * 0.05)), Math.floor((b.cash - bizDayCost(b) * 12) / (HIRE_COST + w * 12))); if (n > 0) hire(n); }
  const id = siteNext(b, Math.min(4, b.off + 1));
  if (!b.own && !b.site && b.off < 4 && b.n + 1 >= FLOOR_CAP[b.off] * 0.96 && b.cash > moveCost(b.off + 1, id) + (bizDayCost(b) + rentOf(b, b.off + 1) * 2.7 / 20) * 15) { moveOffice(b.off + 1, id); note('オフィスを「' + FLOOR_NAMES[b.off] + '」に引っこした', 1); }
  if (b.own && !b.site && roomUp(b) && b.n + 1 >= FLOOR_CAP[b.off] * 0.96 && b.cash > ownCost(b.own + 1, lotOf(b)) + bizDayCost(b) * 15) { startSite(b, b.own + 1); note('自社ビルを大きくする工事をはじめた', 1); }
  if (load < 5 && b.ad !== weekNo() && b.cash > adCost(b) * 3 + bizDayCost(b) * 15) runAd();
}
function bizTip() {
  const b = S.biz, l = bizLoad(b);
  if (b.cash < 0) return '会社のお金が足りません。「お金」のタブで、自分のお金を入れるか、社長の給料を下げよう。';
  if (hireLeft(b) === 0 && b.n + 1 >= FLOOR_CAP[b.off] && roomUp(b)) return 'オフィスがいっぱい。「会社」のタブから広いところへ移ると、もっと人をふやせます。';
  return l > 12 ? '仕事が山もり。' + (passSum(b) ? 'グループの会社にわたすか、' : '') + '人をふやさないと、納期におくれて評判が下がります。' : l > 4 ? '仕事は十分。「人」のタブで、人をふやすチャンスです。' : l > 1.5 ? 'ちょうどいい忙しさです。' : '仕事が少なめ。営業に行くか、広告で評判を上げよう。';
}
const loadWord = b => { const l = bizLoad(b); return (l > 12 ? '多すぎる' : l > 4 ? '多め' : l > 1.5 ? 'ちょうどいい' : '少ない') + '（' + (l < 1 ? '1日ぶんより少し' : 'あと' + Math.round(l) + '日ぶん') + '）'; };
// 経営：いま / 人 / お金 / 会社 の4枚
let bizTab = 'now';
function bizHome(tab) {
  const b = S.biz; if (!b) return careerNote(); const full = !hireLeft(b) && b.n + 1 >= FLOOR_CAP[b.off] && roomUp(b), list = [['now', 'いま'], ['men', '人', aplList(b).length || hireLeft(b) && bizLoad(b) > 4], ['money', 'お金', b.cash < 0], ['co', '会社', full], ['grp', 'グループ', slumps(b).length]], body = el('div');
  if (list.some(x => x[0] === tab)) bizTab = tab;
  body.append(tabBar(list, bizTab, bizHome)); const opts = { now: bizNow, men: bizMen, money: bizMoney, co: bizCo, grp: bizGrp }[bizTab](b, body);
  sheet(b.name, '', opts, body);
}
const flowText = (m, d) => m ? '+' + bigYen(m.i) + '\n-' + bigYen(m.o) : d, menText = n => n.toLocaleString('ja-JP') + '人';
const optHire = b => ({ label: '人をふやす', note: hireLeft(b) ? '今週あと' + menText(hireLeft(b)) : b.n + 1 >= FLOOR_CAP[b.off] ? 'オフィスがいっぱい' : '今週はここまで', off: !hireLeft(b), on: () => bizHire() });
const optAd = b => ({ label: '広告を出す', note: b.ad === weekNo() ? '今週はもう出した' : '評判+3\n' + bigYen(adCost(b)), off: b.ad === weekNo() || b.cash < adCost(b), on: () => sure('広告を出す？', '会社のお金から ' + bigYen(adCost(b)) + ' を使って、評判を上げます。', '広告を出す', () => { runAd(); toast('広告を出した。評判+3'); bizHome(); }) });
const optApl = b => ({ label: '社員のアピールを聞く', note: aplList(b).length ? '待っている人 ' + aplList(b).length + '人' : 'いまはいない', main: aplList(b).length > 0, on: () => aplHome() });
const optMove = b => ({ label: b.own ? '自社ビルを大きくする' : 'オフィスを移る・建てる', note: b.site ? '工事中 あと' + Math.max(1, b.site.d - S.day) + '日' : b.off < 4 ? 'つぎは「' + FLOOR_NAMES[b.off + 1] + '」' : b.off === GIANT ? 'いちばん広い' : giantNo(b) ? '5万人の本社：\n' + giantNo(b) : b.own ? 'つぎは「' + FLOOR_NAMES[GIANT] + '」' : '自社ビルなら5万人まで', on: () => bizOffice() });
function bizNow(b, body) {
  body.append(el('p', 'say', bizTip()), statBox([['社員', menText(b.n + 1), awayOf(b) ? 'うち応援 ' + menText(awayOf(b)) : '席は' + menText(FLOOR_CAP[b.off])], ['会社のお金', bigYen(b.cash), '1日に -' + bigYen(bizDayCost(b))], ['評判', String(Math.floor(b.f)), '上がると仕事がふえる'], ['仕事の量', loadWord(b).split('（')[0], loadWord(b).split('（')[1].replace('）', '')]]));
  // 仕事をふやす・さばくことだけ。人・お金・会社・グループのことは、それぞれのタブに1つずつ（同じボタンを2か所に置かない）
  const o = []; if (b.fete) o.push(feteOpt(b)); o.push(salesOpt(b), optAd(b)); if (grpList(b.gid).length) o.push(passOpt(b)); return firstOpt(b).filter(x => !x.off).concat(o);
}
function bizMen(b, body) {
  body.append(listBox([['社員', menText(b.n + 1) + '（自分をふくむ）'], ['平均年収', OWN.pay.toLocaleString('ja-JP') + '万円'], ['働き方', styleName(rulesOf(b))]]));
  const org = el('div'); org.append(el('h3', 'part', '組織図'), bizOrg(b));
  return Object.assign([Object.assign(optHire(b), { main: hireLeft(b) > 0 && bizLoad(b) > 4 }), optApl(b), { label: '働き方と社員の年収', note: 'リモート・フレックス・給料', on: () => bizRules() }, { label: 'スキップ中の採用', note: b.auto ? 'おまかせで人をふやす' : '人をふやさない', on: () => { b.auto = b.auto ? 0 : 1; toast(b.auto ? 'スキップ中も、仕事にあわせて人をふやします' : 'スキップ中は、人をふやしません'); bizHome(); } }], { after: org });
}
function bizCo(b, body) {
  body.append(listBox([['しごと', bizKind().name], ['作ってから', S.day - b.day + 1 + '日'], ['オフィス', FLOOR_NAMES[b.off] + '\n' + OWN.bld.name + ' ' + OWN.floor + '階'], ['席', menText(b.n + 1) + ' / ' + menText(FLOOR_CAP[b.off])], [b.own ? '手入れのお金（4週）' : '家賃（4週）', bigYen(rentOf(b))]]));
  return [venOpt(b), Object.assign(optMove(b), { main: b.n + 1 >= FLOOR_CAP[b.off] && roomUp(b) }), { label: '会社の名前を変える', on: () => bizRename() }, { label: '自分のキャリアノート', note: '転職・バトンなど', on: () => careerNote('now') }, { label: '会社をゆずる', note: '社長をやめる', on: () => bizSell() }];
}
function bizHire() {
  const b = S.biz, left = hireLeft(b), can = Math.min(left, Math.floor(b.cash / HIRE_COST)), list = [...new Set([1, Math.ceil(can / 2), can])].filter(n => n > 0 && n <= can);
  sheet('人をふやす', '求人を出す費用は、1人' + bigYen(HIRE_COST) + '。やとったあとは、1人につき1日 ' + yen(Math.round(wageOf(b))) + ' かかります。\nいまの仕事の量：' + loadWord(b), list.map((n, i) => ({ label: n.toLocaleString('ja-JP') + '人やとう', note: bigYen(n * HIRE_COST), main: i === 0, on: () => { hire(n); addMood(4); S.log.push('新しい社員が' + n + '人入った'); updateHud(); toast(n + '人、入社しました！'); bizHome(); } })).concat({ label: '経営にもどる', on: () => bizHome() }), can ? null : el('p', 'gift', left ? '会社のお金が足りません。' : '今週は、ここまでです。')); setFree('経営', bizHome);
}
function bizOffice() {
  const b = S.biz, out = scene === 'office', opts = [];
  if (!b.own) opts.push({ head: '借りる（広さをえらぶ）' }, ...FLOOR_NAMES.slice(0, GIANT).map((n, i) => { const few = FLOOR_CAP[i] < b.n + 1; return { label: n, note: (i === b.off ? 'いまの広さ\n' : '') + (few ? '人が入りきらない' : out ? '会社を出てから' : b.site ? '工事が終わるまで待つ' : FLOOR_CAP[i].toLocaleString('ja-JP') + '人まで'), main: i === b.off + 1, off: few || out || !!b.site, on: () => bizPlace(i) }; }));
  if (b.own) opts.push({ head: '建てかえて大きくする' }, ...ownRows(b, lotOf(b)), { head: '場所を変える' }, { label: '本社ビルを引っこしする', note: out ? '会社を出てから' : b.site ? '工事が終わるまで待つ' : 'オフィス街・' + FIELD_NAME, off: out || !!b.site, on: () => hqMove() });
  else { opts.push({ head: '自社ビルを建てる' }); if (b.site) opts.push({ label: '自社ビル', note: '工事中 あと' + Math.max(1, b.site.d - S.day) + '日', off: true }); else opts.push({ label: 'オフィス街に建てる', note: landFirm('cown') ? '「' + landFirm('cown').name + '」が使っている' : '広場が空いている', off: !!landFirm('cown'), on: () => bizLand('cown') }, { label: 'いなか（' + FIELD_NAME + '）に建てる', note: freeLots().length ? '街の6割のお金・空き地' + freeLots().length + 'か所' : '空き地がない', off: !freeLots().length, on: () => bizLand() }); }
  if (builders(b).length) opts.push({ head: 'グループの会社' }, { label: '子会社のオフィスを決める', note: builders(b).length + '社・建てる、移る', on: () => coOfficeList() });
  sheet(b.own ? '自社ビルを大きくする' : 'オフィスを移る・建てる', '会社のお金：' + bigYen(b.cash) + '\n' + (b.own ? 'いま' + ownFloors(b) + '階建て。社員がふえると、1階ずつ高くなります。いっぱいになったら、ここで大きくできます。\n工事のあいだも、いまのビルで働けます。' : '借りるビルは自由にえらべます。自社ビルなら家賃がなくなり、社員がふえるほどビルも高くなります。'), opts.concat({ label: '経営にもどる', on: () => bizHome() })); setFree('経営', bizHome);
}
// c があれば、グループの会社のビル（お金は、いまの会社から）
const ownRows = (b, lot, co) => Object.keys(OWN_BUILD).map(Number).map(i => { const c = ownCost(i, lot), d = OWN_BUILD[i][1], no = b.site ? (b.site.i === i ? '工事中 あと' + Math.max(1, b.site.d - S.day) + '日' : '工事が終わるまで待つ') : b.own >= i ? (b.own === i ? 'いまの自社ビル' : 'いまより小さい') : FLOOR_CAP[i] < b.n + 1 ? '人が入りきらない' : i === GIANT ? giantNo(b) : '';
  return { label: i === GIANT ? FLOOR_NAMES[i] : ['小さな', '中くらいの', '大きな', 'そびえる'][i - 1] + '自社ビル', note: no && i === GIANT && b.own < i && !b.site ? '5万人まで\n' + no : no || FLOOR_CAP[i].toLocaleString('ja-JP') + '人まで\n' + bigYen(c) + '・' + d + '日', off: !!no || S.biz.cash < c, on: () => sure(co ? '「' + b.name + '」のビルを建てる？' : '自社ビルを建てる？', (lot === 'cown' ? 'オフィス街の広場' : FIELD_NAME + '（' + byId(lot).spotName + '）') + 'に建てます。\n会社のお金 ' + bigYen(S.biz.cash) + ' から、' + bigYen(c) + ' を使います。完成は' + d + '日後です。' + (i === GIANT ? '\n\n社員を5万人までふやせます。町で1社だけの、特別なビルです。' + (co ? '2万人をこえた分の利益は、少なめになります。' : '2万人をこえた分は、会社をまとめるお金が、1人につき1日 ' + yen(BIZ_KIND[b.kind].wage * BIG_COST) + ' よけいにかかります。') : ''), '建てる', () => { startSite(b, i, lot); addMood(15); S.log.push(co ? '「' + b.name + '」のビルを建てはじめた' : '自社ビルを建てはじめた'); updateHud(); toast('工事がはじまった！'); if (co) from = null; co ? groupCard(co) : bizHome(); }) }; });
// 建てる場所をえらぶ → 大きさをえらぶ
function bizLand(lot) {
  const b = S.biz;
  if (!lot) sheet('どの土地に建てる？', FIELD_NAME + 'は、街よりずっと安い広い土地。社員がふえるほど、まわりもにぎやかになります。\n本社ができると、会社へは電車で45分です。', freeLots().map(x => ({ label: x.spotName, note: '空いている', on: () => bizLand(x.id) })).concat({ label: 'もどる', on: bizOffice }));
  else sheet(lot === 'cown' ? 'オフィス街に建てる' : byId(lot).spotName, 'どのくらいの大きさにする？\n会社のお金：' + bigYen(b.cash), ownRows(b, lot).concat({ label: 'もどる', on: bizOffice }));
  setFree('オフィス', bizOffice);
}
function bizPlace(i) {
  const b = S.biz, u = styleOf(rulesOf(b)).rent;
  sheet(FLOOR_NAMES[i] + 'を借りる', 'どのビルにする？ 引っこし代は、会社のお金から。', Object.keys(SITES).map(id => { const c = moveCost(i, id), here = i === b.off && id === siteId(b), big = SITES[id].max < i; return { label: byId(id).name, note: here ? 'いまのオフィス' : big ? 'こんなに広い部屋はない' : siteNote(id, i, u) + '\n引っこし ' + bigYen(c), off: here || big || b.cash < c, on: () => sure(byId(id).name + 'に引っこす？', '引っこし代 ' + bigYen(c) + '、家賃は4週ごと ' + bigYen(OFFICE_RENT[i] * SITES[id].rent * u) + ' になります。', '引っこす', () => { moveOffice(i, id); S.carAt = 'home'; addMood(12); S.log.push('オフィスを「' + byId(id).name + '」に移した'); updateHud(); toast(OWN.bld.name + ' ' + OWN.floor + '階に引っこした！'); bizHome(); }) }; }).concat({ label: 'もどる', on: bizOffice })); setFree('オフィス', bizOffice);
}
function bizPut() {
  const b = S.biz, most = Math.floor(S.money / 1e4), body = el('div'), box = el('div'); let n = 0;
  body.append(cashDial(1, most, clamp(b.cash < 0 ? Math.ceil(-b.cash / 1e4) : 100, 1, most), x => { n = x; box.replaceChildren(listBox([['会社のお金', bigYen(b.cash) + ' → ' + bigYen(b.cash + n)], ['自分のお金', bigYen(S.money) + ' → ' + bigYen(S.money - n)]])); }), box);
  sheet('会社にお金を入れる', b.cash < 0 ? '会社のお金が足りません。足りない分に合わせてあります。' : 'いくら入れるか、自由に決められます。', [{ label: 'この金額を入れる', main: 1, on: () => sure('会社にお金を入れる？', '自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(n) + ' を会社に入れます。', '入れる', () => { pay(n); b.cash += n; if (b.cash >= 0) b.red = 0; updateHud(); toast('会社に' + bigYen(n) + '入れた'); bizHome('money'); }) }, { label: '経営にもどる', on: () => bizHome('money') }], body); setFree('経営', () => bizHome('money'));
}
function bizMoney(b, body) {
  body.append(listBox([['会社のお金', bigYen(b.cash)], ['1日に出るお金', '-' + bigYen(bizDayCost(b))], ...(bigCost(b) ? [['うち、大きな会社をまとめるお金', '-' + bigYen(bigCost(b))]] : []), ...(grpIn(b) ? [['グループから（1日）', '+' + bigYen(grpIn(b))]] : []), ...(cusIn(b) ? [['お客さまの契約（1日）', '+' + bigYen(cusIn(b))]] : []), ['この4週の出入り', flowText(b.cur, '—')], ['前の4週', flowText(b.prev, '—')], ['社長の年収', bigYen(b.sal * 1e4)], ['自分のお金', bigYen(S.money)]]));
  const o = [{ label: '社長の年収を決める', note: 'いま ' + bigYen(b.sal * 1e4), on: () => bizSalary() }];
  if (!b.ipo && b.n + 1 >= 300) o.unshift({ label: '株式を上場する', note: 'みんなから応援のお金を集める', main: 1, on: () => sure('株式を上場する？', 'だれでも、あなたの会社の株を買えるようになります。\n会社に3億円、あなたに5,000万円が入り、評判も上がります。', '上場する', () => { b.ipo = S.day; b.cash += 3e8; b.cur.i += 3e8; earn(5e7); b.f += 15; addMood(40); S.log.push('「' + b.name + '」が上場した！'); updateHud(); sheet('上場おめでとう！', '大きな鐘を、社員のみんなと鳴らした。\nひとりではじめた会社が、ここまで来ました。', [{ label: '経営を見る', main: 1, on: () => bizHome() }], listBox([['会社に', '+3億円'], ['あなたに', '+5,000万円'], ['評判', '+15']])); }) });
  o.push({ label: '自分のお金を会社に入れる', note: S.money < 1e4 ? 'お金がたりない' : '金額は自由', main: b.cash < 0, off: S.money < 1e4, on: bizPut }); return o;
}
// 部署：人がふえると、少しずつ分かれていく
const DEPTS = [['開発', 0.55, 2, '#3f6f9e'], ['営業', 0.16, 6, '#d0743c'], ['企画・デザイン', 0.1, 10, '#c9506a'], ['総務・人事・経理', 0.09, 20, '#7a7f52'], ['品質（QA）', 0.07, 50, '#7f5fa0'], ['インフラ', 0.06, 80, '#4f8f7a'], ['研究所', 0.04, 300, '#5d5a94'], ['地方の支社', 0.12, 1000, '#a0528f']];
function bizOrg(b) {
  const list = DEPTS.filter(d => b.n >= d[2]), sum = list.reduce((a, d) => a + d[1], 0), body = el('div', 'org'); let rest = b.n; body.append(el('div', 'ceo', '社長　' + heroOf()));
  if (!list.length) body.append(el('p', 'say', b.n ? '社員は1人。なんでも、ふたりで相談。' : 'まだ、ひとり。なんでも自分でやります。'));
  const num = list.map((d, i) => { const n = i ? Math.round(b.n * d[1] / sum) : 0; rest -= n; return n; }); if (list.length) num[0] = rest;
  list.forEach((d, i) => { const r = el('div', 'dept'), bar = el('i'); bar.style.cssText = 'background:' + d[3] + ';width:' + Math.max(4, num[i] / b.n * 100) + '%'; r.append(el('span', '', d[0]), el('b', '', num[i].toLocaleString('ja-JP') + '人'), bar); body.append(r); });
  const nx = DEPTS.find(d => b.n < d[2]); if (nx) body.append(el('small', 'hint', '社員が' + menText(nx[2] + 1) + 'になると「' + nx[0] + '」ができます')); return body;
}
const heroOf = () => S.hero.name === 'あなた' ? 'あなた' : S.hero.name;
function bizRename() {
  const inp = el('input', 'name'); inp.maxLength = 12; inp.value = S.biz.name; inp.setAttribute('aria-label', '会社の名前'); inp.autocomplete = 'off';
  sheet('会社の名前', '12文字まで。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); S.biz.name = n; syncBiz(); toast('「' + n + '」になりました'); bizHome(); } }, { label: '経営にもどる', on: () => bizHome() }], inp); setFree('経営', bizHome);
}
// 前にゆずったときの人の分（paid）と、もどるときに用意してもらったお金（free）は、2回もらえない
const sellCash = b => Math.max(0, b.cash - (b.free || 0)) * 0.4, bizValue = b => Math.round((sellCash(b) + Math.max(0, b.n - (b.paid || 0)) * 200000) / 10000) * 10000;
function bizSell() {
  const b = S.biz, v = bizValue(b), to = COMPANIES[b.back.c].name, busy = working() ? '仕事のあとで' : scene === 'office' ? '会社を出てから' : S.ch.plan ? '転職が決まっている' : '';
  sheet('会社をゆずる', '信頼できる社員に、会社をまかせます。会社とビルは、そのまま残ります。あなたは' + to + 'にもどって、また働きます。' + (b.paid ? '\n前にゆずったときの分は、もう受けとっています。' : '') + '\n\nつぎの主人公に会社をつがせたいときは、キャリアノートの「バトンをわたす」へ。', [{ label: '会社をゆずる', note: busy || '+' + bigYen(v), off: !!busy, on: () => sure('ほんとうに、ゆずる？', '「' + b.name + '」の社長をやめます。', 'ゆずる', () => { b.cash -= sellCash(b); b.paid = Math.max(b.n, b.paid || 0); S.firms.push(toFirm(b, heroName())); endBiz(); earn(v); S.log.push('「' + b.name + '」を社員にゆずった'); remember('「' + b.name + '」を社員にゆずった', 'work'); updateHud(); sheet('ありがとう、社長', '「いつでも遊びに来てくださいね」と、花束をもらった。\n会社はこのまま残って、育ちつづけます。はたらきたくなったら、書類も面接もなしでもどれます。信頼をためれば、また社長にもなれます。\n明日からは、また' + to + 'です。', [{ label: 'また、一歩から', main: 1, on: closeSheet }], listBox([['受けとったお金', '+' + bigYen(v)]])); }) }, { label: '経営にもどる', main: 1, on: () => bizHome() }]); setFree('経営', bizHome);
}
