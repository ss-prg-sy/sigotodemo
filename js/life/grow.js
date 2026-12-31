// 町の建物が大きくなる：町のレベルが9をこえたら、上がるたびに「よく行く場所」と家が1つずつ大きくなる。役場でお金を出して、好きな建物を育てることもできる
// S.up = { 建物: 何段階めか(0〜4) } / S.fund = { 建物: 集まったお金 } / S.build = { 建物: 工事が終わる日 } / S.grown = どのレベルのぶんまで育てたか / S.fav = 使った回数 / S.gave = 自分が出したお金
const UP_MAX = 4;
const UP_TALL = { shop: [0, 0.95, 1.7, 2.2, 2.7], house: [0, 0.9, 1.5, 1.9, 2.3], apart: [0, 1, 2, 3, 3.4], hall: [0, 0.8, 1.4, 1.9, 2.4], tower: [0, 0.8, 1.4, 2, 2.6], sento: [0, 0.8, 1.4, 1.9, 2.4], shrine: [0, 0.3, 0.6, 0.9, 1.2] };
const UP_NAME = {
  shop: ['はじめの店', '2階建て', '3階建て', '4階建てのビル', '町の名所'], house: ['一軒家', '2階建ての家', '3階建ての家', '小さなマンション', '大きなマンション'], apart: ['アパート', '3階建て', '4階建て', '5階建て', '大きなマンション'],
  hall: ['はじめの建物', 'ひとまわり大きな建物', '高い建物', 'りっぱな建物', '町の名所'], tower: ['はじめのビル', '高いビル', 'もっと高いビル', 'そびえるビル', '町のシンボル'], sento: ['はじめの建物', '2階建て', '3階建て', '大きな湯どころ', '町の名所'], shrine: ['はじめのお社', 'きれいなお社', '大きなお社', 'りっぱなお社', '町の名所'],
};
const UP_COST = { shop: 80, sento: 120, shrine: 120, hall: 250, tower: 400 };       // 1段階めにかかるお金（万円）。1段階ごとに2倍
const isHomeB = b => b.kind === 'house' || b.kind === 'apart';
const growHomes = () => BUILDINGS.filter(b => isHomeB(b) && built(b)), growSpots = () => BUILDINGS.filter(b => !isHomeB(b) && built(b) && !['mansion', 'home4'].includes(b.id));
const upOf = b => S.up[b.id] || 0, upName = (b, n) => UP_NAME[b.kind][n == null ? upOf(b) : n];
const upCost = b => mallWait(b) ? MALL_COST : (b.id === 'mall' ? 3000 : UP_COST[b.kind]) * 1e4 * Math.pow(2, upOf(b)), upLeft = b => Math.max(0, upCost(b) - (S.fund[b.id] || 0)), upDays = b => mallWait(b) ? MALL_DAYS : 3 + upOf(b) * 2;
const people4 = () => 1800 + Math.round(S.town * 7.3) + Object.values(S.up).reduce((a, n) => a + n, 0) * 35;
const GAVE = [[1e8, '町の伝説'], [3e7, '町の恩人'], [1e7, '名誉町民'], [3e6, '町のパトロン'], [5e5, '町の応援団']], gaveTitle = () => (GAVE.find(g => S.gave >= g[0]) || [0, ''])[1];

// いまの大きさを、建物の高さにうつす。絵を作りなおす前に呼ぶ
function shapeTown() { shapeMall(); BUILDINGS.forEach(b => { if (!b.tall0) b.tall0 = b.tall; b.up = S && S.up && S.up[b.id] || 0; b.work = !!(S && S.build && (S.build[b.id] || !S.mall && S.build.mall && MALL_SHOPS.includes(b.id)) || underWork(b)); capTall(b); }); }
// 町のレベルが上がったぶん、建物を育てる。起きたことを文にして返す
function settleTown() {
  const out = [], next = (list, point) => { const l = list.filter(b => upOf(b) < UP_MAX && !S.build[b.id] && !isKept(b)).map(b => ({ b, p: point(b) + rnd(S.grown, b.x + b.y * 3) * 0.5 })).sort((a, b) => b.p - a.p)[0]; if (l) { S.up[l.b.id] = upOf(l.b) + 1; out.push((isMine(l.b) ? 'わが家の建物' : l.b.kind === 'house' && l.b.id !== 'home3' ? '住人の家の1つ' : '「' + placeName(l.b) + '」') + 'が、' + upName(l.b) + 'になった'); } };
  while (S.grown < townLv()) { S.grown++; BUILDINGS.filter(b => b.lv === S.grown).forEach(b => out.push('空き地に「' + b.name + '」ができた')); next(growSpots().filter(b => b.id !== 'mall'), b => Math.sqrt((S.fav[b.id] || 0) + 1) / (1 + upOf(b) * 1.5)); next(growHomes(), b => -upOf(b)); }
  return out;
}

// ---- 大きくなると、いいこと ----
const upMood = b => SHOPS[b.id] ? shopLv(b) * 2 : 0;
const upDaily = () => Math.min(10, growSpots().filter(b => !SHOPS[b.id]).reduce((a, b) => a + upOf(b), 0));       // お店ではない建物は、毎朝の気分に
const upGood = b => { const n = upOf(b) + 1, it = SHOPS[b.id] && SHOPS[b.id].items.find(x => x.up === n); return SHOPS[b.id] ? '使うたびに 気分+' + n * 2 + (it ? '\n新メニュー「' + it.label + '」' : '') : '毎朝の気分 +1（いま+' + upDaily() + '）'; };
// 2段階めまで育ったお店に出る、とくべつなメニュー
const more = (id, label, price, note, min, town, mood, sta, log, x) => SHOPS[id].items.push(Object.assign({ label, price, note, min, town, once: 1, up: 2, do: () => { addMood(mood); if (sta) addSta(sta); if (x && x.exp) addExp(x.exp); S.log.push(log); } }, x));
more('super', '特上のお弁当', 2500, '体力+22 気分+8', 15, 14, 8, 22, 'スーパーの特上弁当を食べた');
more('cafe', '特製プリンパフェ', 1800, '体力+8 気分+18', 30, 14, 18, 8, '喫茶店で特製パフェを食べた');
more('sento', '貸切ぶろ', 6000, '体力+28 気分+24', 60, 24, 24, 28, '貸切ぶろで、のびのびした');
more('book', '大きな画集を買う', 8000, '気分+16 経験 +12くらい', 30, 24, 16, 0, '大きな画集を買った', { exp: 12 });
more('izakaya', '刺身の盛り合わせ', 7500, '体力+20 気分+34', 75, 26, 34, 20, '居酒屋で刺身の盛り合わせを食べた');
more('bakery', '季節のホールケーキ', 4200, '体力+10 気分+24', 15, 20, 24, 10, '季節のホールケーキを食べた');
more('flower', '両手いっぱいの花束', 9000, '気分+30', 10, 26, 30, 0, '両手いっぱいの花束を買った');
more('shrine', '特別なお参り', 10000, '気分+28', 30, 26, 28, 0, '神社で特別なお参りをした');
more('library', '夜の講演会を聞く', 0, '経験 +24くらい 体力-6', 90, 8, 4, -6, '図書館で講演会を聞いた', { exp: 24 });
more('game', '大型マシンで遊ぶ', 3000, '気分+28', 40, 18, 28, 0, 'ゲームセンターの大型マシンで遊んだ');
more('tower', '展望レストラン', 28000, '体力+34 気分+50', 90, 45, 50, 34, '展望レストランで食事をした', { off: () => S.t < 17 * 60, offNote: '17時から' });
more('cinema', '特別席で見る', 6000, '気分+38', 130, 22, 38, 0, '映画館の特別席でくつろいだ');
more('gym', '専属トレーナーと運動', 12000, '気分+34 体力-10', 75, 26, 34, -10, '専属トレーナーと運動した');
more('sushi', '特選ちらし', 6500, '体力+26 気分+22', 40, 22, 22, 26, '特選ちらしを食べた');
more('museum', '夜の特別展', 8000, '気分+36', 90, 24, 36, 0, '美術館の夜の特別展を見た');
more('station', '特別列車で温泉町へ', 60000, '体力+40 気分+70 / 6時間', 360, 60, 70, 40, '特別列車で温泉町へ行ってきた', { off: () => !isHoliday() || S.t > 15 * 60, offNote: '休みの日の15時まで' });
const menuOf = b => SHOPS[b.id].items.filter(it => !it.up || shopLv(b) >= it.up);

// ---- 役場：建物を育てる ----
const canGive = () => !hunting() && (townLv() >= TOWN_LEVELS.length || S.gave > 0 || S.money >= 5e5);
const growNote = b => S.build[b.id] ? '工事中\nあと' + Math.max(1, S.build[b.id] - S.day) + '日' : upOf(b) >= UP_MAX ? upName(b) : upName(b) + '\nつぎまで ' + bigYen(upLeft(b));
function growList() {
  const body = el('div'), all = growSpots(), opts = [], add = (head, l) => { if (l.length) opts.push({ head }, ...l.map(b => ({ label: placeName(b), note: growNote(b), on: () => growCard(b) }))); };
  body.append(statBox([['町のレベル', String(townLv()), 'つぎまで あと' + townNext()], ['人口', people4().toLocaleString('ja-JP') + '人', ''], ['自分のお金', bigYen(S.money), ''], ['町に出したお金', bigYen(S.gave), gaveTitle() || '50万円で「町の応援団」']]));
  const wait = all.filter(b => S.build[b.id]), some = all.filter(b => !wait.includes(b) && S.fund[b.id] > 0 && upOf(b) < UP_MAX), top = all.filter(b => upOf(b) >= UP_MAX), rest = all.filter(b => ![wait, some, top].some(l => l.includes(b))).sort((a, b) => upLeft(a) - upLeft(b));
  if (upMany().length > 1) opts.push({ label: 'まとめて大きくする', note: '何けんも選んで、いっきに', main: 1, on: growMany });
  if (!S.mall) opts.push({ head: '町の大きな計画' }, mallOption());
  add('工事中', wait); add('お金を集めている', some); add('お店や、使える場所', rest.filter(b => SHOPS[b.id])); add('町の建物', rest.filter(b => !SHOPS[b.id])); add('いちばん大きくなった', top);
  sheet('建物を大きくする', 'お金を出すと、えらんだ建物が大きくなります。何回かに分けて出してもだいじょうぶ。', opts.concat({ label: '役場にもどる', on: enterHall }), body); setFree('役場', enterHall);
}
// 何けんもえらんで、のこりのお金をいっきに出す（すぐに工事がはじまる）
const upMany = () => growSpots().filter(b => !S.build[b.id] && !mallWait(b) && !isKept(b) && upOf(b) < UP_MAX && upLeft(b) <= S.money).sort((a, b) => upLeft(a) - upLeft(b)), upSum = l => l.reduce((a, b) => a + upLeft(b), 0);
function growMany() {
  const l = upMany(), left = on => S.money - upSum(on);
  sheet('まとめて大きくする', '大きくしたい建物をタップして選ぼう。のこりのお金を全部出すので、すぐに工事がはじまります。\n自分のお金：' + bigYen(S.money), null, pickMany(l, {
    row: b => [placeName(b), upName(b) + ' → ' + upName(b, upOf(b) + 1) + '・' + bigYen(upLeft(b))], no: (b, on) => left(on) < upLeft(b) ? 'お金がたりません。あと ' + bigYen(left(on)) : '', quick: [['安いほうから、出せるだけ選ぶ', l]],
    go: on => on.length ? [on.length + 'けんに出す', bigYen(upSum(on)) + '（のこり ' + bigYen(left(on)) + '）'] : ['建物を選んでください', '', 1],
    done: on => sure(on.length + 'けんを大きくする？', '自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(upSum(on)) + ' を出します。\n出したお金は、もどりません。', '出す', () => growAll(on)),
  })); setFree('建物を大きくする', growList);
}
function growAll(l) {
  const sum = upSum(l), days = l.map(upDays); if (!l.length || S.money < sum) return growList(); pay(sum); S.gave += sum; l.forEach(b => { S.fund[b.id] = 0; S.build[b.id] = S.day + upDays(b); }); S.log.push(l.length + 'けんの建物に、あわせて' + bigYen(sum) + '出した'); updateHud(); if (scene === 'town') refreshTown(); addMood(10);
  sheet(l.length + 'けんの工事がはじまりました！', '町のあちこちから、トンカンと音がします。できあがりは、' + [...new Set([Math.min(...days), Math.max(...days)])].join('〜') + '日後です。', [{ label: 'たのしみ！', main: 1, on: closeSheet }, { label: 'ほかの建物も見る', on: growList }], listBox([['出したお金', bigYen(sum)], ['町に出したお金', bigYen(S.gave)]].concat(gaveTitle() ? [['町での呼ばれ方', gaveTitle()]] : []))); passBy();
}
const giveRows = (b, left) => (S.money >= left ? [{ label: 'のこりを全部出す', note: bigYen(left) + '\n工事がはじまる', main: 1, on: () => giveSure(b, left) }] : []).concat({ label: '金額を決めて出す', note: S.money < 1e4 ? 'お金がたりない' : '1万円から', main: S.money < left, off: S.money < 1e4, on: () => giveFree(b) });
function growCard(b) {
  if (mallWait(b)) return mallCard();
  const n = upOf(b), body = el('div'), opts = [], got = S.fund[b.id] || 0, left = n < UP_MAX ? upLeft(b) : 0;
  if (n >= UP_MAX) body.append(listBox([['いまの大きさ', upName(b)], ['段階', UP_MAX + 1 + ' / ' + (UP_MAX + 1)]]));
  else {
    const bar = el('div', 'clock'), em = el('em'); em.style.width = Math.min(100, got / upCost(b) * 100) + '%'; bar.append(em);
    body.append(listBox([['いまの大きさ', upName(b) + '（' + (n + 1) + '/' + (UP_MAX + 1) + '）'], ['つぎの大きさ', upName(b, n + 1)], ['大きくなると', upGood(b)], ['かかるお金', bigYen(upCost(b))], ['集まったお金', bigYen(got)], ['工事', S.build[b.id] ? 'あと' + Math.max(1, S.build[b.id] - S.day) + '日で完成' : upDays(b) + '日']])); if (!S.build[b.id]) body.append(bar);
  }
  if (n < UP_MAX && !S.build[b.id] && !isKept(b)) opts.push(...giveRows(b, left));
  sheet(placeName(b), n >= UP_MAX ? 'もう、これ以上ないくらいりっぱです。' : S.build[b.id] ? 'いま工事をしています。できあがりを、おたのしみに。' : isKept(b) ? 'まちづくり会議で、このままの大きさで残すことになっています。' : '大きくするのを応援しますか？' + (capOf(b) < CAP_FREE ? '\nこの地区は「' + CAPS[capOf(b)][0] + '」の決まりなので、外から見た高さは' + CAPS[capOf(b)][2] + 'です。' : ''), opts.concat({ label: 'ほかの建物を見る', on: growList }), body);
}
const giveSure = (b, v) => sure(placeName(b) + 'に、お金を出す？', '自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(v) + ' を出します。\n出したお金は、もどりません。', '出す', () => giveTo(b, v));
function giveFree(b) {
  const left = upLeft(b), most = Math.max(1, Math.min(Math.floor(S.money / 1e4), Math.ceil(left / 1e4))); let v = 0;
  sheet('いくら出す？', '「' + placeName(b) + (mallWait(b) ? '」を建てるのに、あと ' : '」を大きくするのに、あと ') + bigYen(left) + '。', [{ label: 'この金額を出す', main: 1, on: () => giveSure(b, Math.min(v, left)) }, { label: 'もどる', on: () => growCard(b) }], cashDial(1, most, Math.min(most, 10), x => { v = x; })); setFree('建物', () => growCard(b));
}
function giveTo(b, v) {
  pay(v); S.gave += v; S.fund[b.id] = (S.fund[b.id] || 0) + v; const full = upLeft(b) <= 0; S.log.push(placeName(b) + 'に' + bigYen(v) + '出した');
  if (full) { S.fund[b.id] = 0; S.build[b.id] = S.day + upDays(b); } updateHud(); if (!full) { toast(bigYen(v) + '出した。ありがとう！'); return growCard(b); }
  if (scene === 'town') refreshTown(); addMood(10);
  sheet('工事がはじまりました！', '「' + placeName(b) + '」は、' + upDays(b) + '日後に' + (mallWait(b) ? '開店します。' : upName(b, upOf(b) + 1) + 'になります。'), [{ label: 'ほかの建物も見る', on: growList }, { label: 'たのしみ！', main: 1, on: closeSheet }], listBox([['町に出したお金', bigYen(S.gave)]].concat(gaveTitle() ? [['町での呼ばれ方', gaveTitle()]] : []))); passBy();
}
// 朝：工事が終わった建物を大きくする
function growMorning() {
  addMood(upDaily()); const made = planMorning(), done = BUILDINGS.filter(b => S.build[b.id] && S.day >= S.build[b.id]); if (!done.length && !made.length) return null;
  const list = made.concat(done.map(b => { const pts = Math.min(240, UP_COST[b.kind] / 2 * (1 + upOf(b) * 0.5)); delete S.build[b.id]; S.town += pts; if (mallWait(b)) { const at = S.home; clearForMall(); return '4つのお店が合体して、「' + b.name + '」が開店した。' + (plazaOn() ? '南の跡地は広場になった' : '') + (S.home !== at ? '。わが家の場所だったので、ひだまり荘へ移った（買った家のお金は、もどってきた）' : ''); } S.up[b.id] = upOf(b) + 1; return '「' + placeName(b) + '」が、' + upName(b) + 'になった'; }), settleTown());
  made.concat(list.filter(t => t.startsWith('4つの'))).forEach(t => remember(t, 'town')); done.filter(b => upOf(b) >= UP_MAX).forEach(b => remember('「' + placeName(b) + '」が、いちばん大きくなった', 'town'));
  if (scene === 'town') refreshTown(); S.log.push(...list);
  return { list, show: () => showTownUp(list, null, '工事が終わりました！') };
}
