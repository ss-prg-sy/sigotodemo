// 建物の引っこし：地図の上で、どの建物でも好きな場所へ動かす計画を立てる。まちづくり会議で通ると、町がその並びになる
// 並び（L）= { 建物: [x, y] }。建物どうしは重ならず、入口の前が空いていて、道まで歩いて出られることをかならず確かめる
// S.plan.at = もとの場所から動いた建物の場所 / S.plan.yard = 合体して空いた場所の使い道（lot=空き地、house=家、ほか）
const CARRY = [1e7, 2e7, 5e7], PLOT_COST = 3e6, FIXED_ID = ['station'], PLAZA_ID = ['estate', 'carshop'];       // 駅は線路があるので動かない / モールの跡地は、この2つの場所
const plotHouse = b => byId('y-' + b.id);
const isPlot = b => !!planNow().into[b.id] || !!(S && S.mall) && PLAZA_ID.includes(b.id) && !!planNow().yard[b.id];
const houseOn = b => isPlot(b) && planNow().yard[b.id] === 'house';
// 場所をとるもの。まだ建っていない予定地もふくむ。空き地や花だんは、上に建物を置ける
const standing = b => !b.plotOf && (b.id === 'mall' ? !!(S && S.mall) : planNow().into[b.id] || S && S.mall && MALL_SHOPS.includes(b.id) ? houseOn(b) : true);
const openPlot = b => !b.plotOf && isPlot(b) && !houseOn(b);
const layout = () => { const L = {}; BUILDINGS.forEach(b => { if (standing(b) || openPlot(b)) L[b.id] = [b.x, b.y]; }); return L; };
const boxOf = (b, p) => ({ x: p[0], y: p[1], w: b.w, h: b.h }), frontOf = (b, p) => [p[0] + Math.floor(b.w / 2), p[1] + b.h];
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
// 2つの建物がぶつかるか（入口の前をふさぐのも、だめ）
const clash = (a, p, b, q) => { const A = boxOf(a, p), B = boxOf(b, q); return over(A, B) || inBox(B, ...frontOf(a, p)) || inBox(A, ...frontOf(b, q)); };
const roadAt = (x, y) => ROAD_X.some(r => x === r || x === r + 1) || ROAD_Y.some(r => y === r || y === r + 1);
const landAt = (x, y) => x >= 0 && y >= 0 && x < TOWN_W && y < TOWN_H - 1 && !roadAt(x, y) && !(y >= RIVER[0] && y < RIVER[1]) && !inBox(PARK, x, y) && !eastKept(x, y);
// その大きさの建物を置ける場所ぜんぶ
const SPOTS = {};
function spotsFor(b) {
  const k = b.w + 'x' + b.h; if (SPOTS[k]) return SPOTS[k]; const l = SPOTS[k] = [];
  for (let y = 0; y < TOWN_H; y++) for (let x = 0; x < TOWN_W; x++) {
    const [, dy] = frontOf(b, [x, y]); let ok = dy < TOWN_H - 1 && !(dy >= RIVER[0] && dy < RIVER[1]);
    for (let j = 0; ok && j < b.h; j++) for (let i = 0; ok && i < b.w; i++) ok = landAt(x + i, y + j);
    if (ok) l.push([x, y]);
  }
  return l;
}
// 引っこし代：家や小さなお店 / 中くらいの建物 / 役場やモールのような大きな建物
const carryCost = b => CARRY[houseOn(b) || b.w * b.h <= 9 ? 0 : b.kind === 'hall' || b.kind === 'tower' ? 2 : 1] * venCut('haul', 0.5);
const solids = L => Object.keys(L).map(byId).filter(standing);
const plazaOn = L => !!(S && S.mall) && !PLAZA_ID.some(id => planNow().yard[id]) && !solids(L || (L = layout())).some(b => over(boxOf(b, L[b.id]), PLAZA));
// 建物がのっていない、空いた跡地
const plotsIn = L => Object.keys(L).map(byId).filter(b => openPlot(b) && !solids(L).some(o => clash(o, L[o.id], b, L[b.id]))), yards = () => plotsIn(layout());
// 木と街灯：建物・入口・動かした建物の前からは、どかす
function clearOf(L) {
  const bad = new Set(), put = (x, y) => bad.add(y * 99 + x);
  solids(L).forEach(b => { const [x, y] = L[b.id], [dx, dy] = frontOf(b, L[b.id]); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) put(x + i, y + j); put(dx, dy); if (x !== b.x0 || y !== b.y0) for (let i = 0; i < b.w; i++) put(x + i, dy); });
  plotsIn(L).forEach(b => { const [x, y] = L[b.id]; for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) put(x + i, y + j); });
  lotsIn(L).forEach(([x, y, w, h]) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j); });
  return ([x, y]) => !bad.has(y * 99 + x);
}
const treesIn = L => { const ok = clearOf(L), z = plazaOn(L); return (z ? TREES.filter(([x, y]) => !inBox(PLAZA, x, y)).concat([[8, 42], [13, 42], [8, 46], [13, 46]]) : TREES).filter(ok); };
const townTrees = () => treesIn(layout()), townLamps = () => offSigns(LAMPS.filter(clearOf(layout())), BUILDINGS, ROAD_X);
// どの建物の入口からも、道に出られるか
function reachable(L) {
  const wall = new Uint8Array(TOWN_W * TOWN_H), put = (x, y) => { wall[y * TOWN_W + x] = 1; }, seen = new Uint8Array(TOWN_W * TOWN_H), q = [[ROAD_X[0], ROAD_Y[0]]], l = solids(L);
  for (let y = 0; y < TOWN_H; y++) for (let x = 0; x < TOWN_W; x++) if (isWater(x, y) || y >= TOWN_H - 1) put(x, y);
  l.forEach(b => { for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) put(L[b.id][0] + i, L[b.id][1] + j); });
  treesIn(L).concat(HEDGE, POND, MEMO.filter(clearOf(L)), plazaOn(L) ? PLAZA_POND : [], ...plotsIn(L).map(b => yardWall(b, L[b.id]))).forEach(p => put(...p)); seen[q[0][1] * TOWN_W + q[0][0]] = 1;
  while (q.length) { const [x, y] = q.pop(); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([a, b]) => { const X = x + a, Y = y + b, k = Y * TOWN_W + X; if (X < 0 || Y < 0 || X >= TOWN_W || Y >= TOWN_H || wall[k] || seen[k]) return; seen[k] = 1; q.push([X, Y]); }); }
  return l.every(b => { const [x, y] = frontOf(b, L[b.id]); return seen[y * TOWN_W + x]; });
}
const goodLayout = L => { const l = solids(L); return l.every((a, i) => spotsFor(a).some(p => p[0] === L[a.id][0] && p[1] === L[a.id][1]) && l.slice(i + 1).every(b => !clash(a, L[a.id], b, L[b.id]))) && reachable(L); };
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// 建物 id を (x, y) に置いた並びを返す。じゃまになる建物は、近くか、空いた場所へずらす。置けなければ null
function putAt(L, id, x, y) {
  const a = byId(id), old = L[id] || [x, y], keys = Object.keys(L).filter(k => k !== id), hard = keys.filter(k => standing(byId(k))), soft = keys.filter(k => !hard.includes(k));
  const push = hard.filter(k => clash(a, [x, y], byId(k), L[k])).sort((p, q) => byId(q).w * byId(q).h - byId(p).w * byId(p).h); if (push.some(k => FIXED_ID.includes(k)) || FIXED_ID.includes(id) && far(old, [x, y])) return null;
  for (const near of [1, 0]) {
    const N = Object.assign({}, L, { [id]: [x, y] }), done = hard.filter(k => !push.includes(k)).concat(id); let ok = true;
    const best = (k, list, cost) => { const b = byId(k); let hit = null, low = 1e9; spotsFor(b).forEach(p => { const c = cost(p); if (c < low && list.every(o => !clash(b, p, byId(o), N[o]))) { low = c; hit = p; } }); return hit; };
    for (const k of push) {
      const b = byId(k), was = L[k], garden = soft.filter(s => planNow().yard[s] !== 'lot');
      const p = best(k, done, p => Math.min(near ? far(p, was) : 1e9, far(p, old) + near * 3) + (garden.some(s => over(boxOf(b, p), boxOf(byId(s), L[s]))) ? 6 : 0) + (plazaOn(L) && over(boxOf(b, p), PLAZA) ? 9 : 0));
      if (!p) { ok = false; break; } N[k] = p; done.push(k);
    }
    if (!ok) continue;
    // 上に建物がのった空き地は、かわりに空いた場所へ
    const moved = [id, ...push]; soft.filter(k => moved.some(m => clash(byId(m), N[m], byId(k), N[k]))).forEach(k => { const p = best(k, done.concat(soft.filter(s => s !== k)), p => { const d = far(p, old); return d > 7 ? 1e9 : d; }); if (p) N[k] = p; });
    if (reachable(N)) return N;
  }
  return null;
}
// さわった所にいちばん近い、置ける場所へ
function dropAt(L, id, tx, ty) {
  const a = byId(id), free = p => Object.keys(L).every(k => k === id || !standing(byId(k)) || !clash(a, p, byId(k), L[k]));
  const l = spotsFor(a).map(p => ({ p, d: far(p, [tx - a.w / 2, ty - a.h / 2]) })).filter(o => o.d < 3.4).sort((p, q) => p.d - q.d), f = l.find(o => o.d < 1.7 && free(o.p));
  for (const o of (f ? [f] : []).concat(l)) { const N = putAt(L, id, ...o.p); if (N) return N; }
  return null;
}
// 並びを、町にうつす
function applyLayout(N) {
  const p = S.plan, big = !!S.mall && !PLAZA_ID.some(id => p.yard[id]);
  Object.keys(N).forEach(id => { const b = byId(id), v = N[id]; if (v[0] === b.x0 && v[1] === b.y0) delete p.at[id]; else p.at[id] = v.slice(); }); shapePlan();
  if (big && !plazaOn()) PLAZA_ID.forEach(id => { p.yard[id] = 'lot'; });
  const see = yards(); BUILDINGS.filter(openPlot).forEach(b => { if (!see.includes(b)) p.yard[b.id] = 'lot'; }); shapePlan();       // 建物の下になった花だんは、なくなる
}
// 合体したお店が外にもどるときの並び：もとの場所 → 近くの空いた場所 → ほかをずらす
function comeBack(a) {
  const p = S.plan, was = [p.into[a.id], p.yard[a.id]], home = p.at[a.id] || [a.x0, a.y0]; delete p.into[a.id]; delete p.yard[a.id];
  const L = layout(); L[a.id] = home; const free = q => Object.keys(L).every(k => k === a.id || !standing(byId(k)) || !clash(a, q, byId(k), L[k])), l = spotsFor(a).slice().sort((x, y) => far(x, home) - far(y, home)); let N = null;
  for (const q of l.filter(free).concat(l.slice(0, 40))) { N = putAt(L, a.id, ...q); if (N) break; }
  [p.into[a.id], p.yard[a.id]] = was; return N;
}
// 並び L のつもりで、絵をかく
function withLayout(L, fn) {
  const was = BUILDINGS.map(b => [b, b.x, b.y]); Object.keys(L).forEach(id => { const b = byId(id), h = plotHouse(b); [b.x, b.y] = L[id]; if (h) [h.x, h.y] = L[id]; });
  try { return fn(); } finally { was.forEach(([b, x, y]) => { b.x = x; b.y = y; }); }
}
const movedIn = L => Object.keys(L).filter(id => { const b = byId(id); return standing(b) && (b.x !== L[id][0] || b.y !== L[id][1]); });
const arrowsOf = L => movedIn(L).map(id => [houseOn(byId(id)) ? plotHouse(byId(id)) : byId(id), [byId(id).x, byId(id).y]]);
const plotSay = b => houseOn(b) ? '住人の家' : openPlot(b) ? YARDS[planNow().yard[b.id]][0] : built(b) ? plotName(b) : 'これから建つ「' + b.name.split(' ')[0] + '」の予定地';

// ---- 計画を立てる画面 ----
let mv = null;       // { L:いまの下書き, old:[前の下書き], own:自分で動かした建物, sel:えらんでいる建物 }
const moveStart = () => { mv = null; moveMap(); };
function moveMap() {
  if (!mv) mv = { L: layout(), old: [], own: [], sel: null };
  const top = $('sheet').scrollTop, L = mv.L, all = movedIn(L), own = mv.own.filter(id => all.includes(id)), cost = (own.length ? own : all).reduce((a, id) => a + carryCost(byId(id)), 0), sel = mv.sel && byId(mv.sel), again = () => { const y = $('sheet').scrollTop; moveMap(); $('sheet').scrollTop = y; };
  const set = (N, id) => { mv.old.push([mv.L, mv.own]); mv.L = N; if (id && !mv.own.includes(id)) mv.own = mv.own.concat(id); mv.sel = null; };
  const tap = (x, y) => {
    const hit = Object.keys(L).map(byId).filter(standing).map(b => ({ b, d: Math.hypot(Math.max(L[b.id][0] - x, 0, x - L[b.id][0] - b.w), Math.max(L[b.id][1] - y, 0, y - L[b.id][1] - b.h)) })).sort((p, q) => p.d - q.d)[0];
    if (!sel) { if (!hit || hit.d > 0.8) return toast('動かしたい建物をさわってください'); if (FIXED_ID.includes(hit.b.id)) return toast('駅は、線路があるので動かせません'); mv.sel = hit.b.id; return again(); }
    if (hit && hit.b === sel && !hit.d) { mv.sel = null; return again(); }
    const N = dropAt(L, sel.id, x, y); if (!N) return toast('そこには入りません。もう少し広い所をさわってください'); set(N, sel.id); again();
  };
  const pushed = all.filter(id => !own.includes(id)), arrows = arrowsOf(L), map = withLayout(L, () => { const a = sel && (houseOn(sel) ? plotHouse(sel) : sel); return townMap({ raw: tap, from: a, fromText: '動かす建物', moved: arrows, own, note: sel ? '「' + plotSay(sel) + '」（' + bigYen(carryCost(sel)) + '）を、どこへ動かす？ 行き先をさわってください。' : all.length ? '続けて、ほかの建物も動かせます。' + (pushed.length ? 'うすいオレンジは、あわせてずれる建物です。' : '') : '動かしたい建物をさわってください。' }); });
  sheet('建物の引っこし計画', '', [
    { label: '会議に出す', note: all.length ? '自分で動かす ' + own.length + 'けん ' + bigYen(cost) + (pushed.length ? '\nずれる建物 ' + pushed.length + 'けん 無料' : '') : 'まだ動かしていない', main: 1, off: !all.length, on: () => propose({ kind: 'move', at: Object.fromEntries(Object.keys(L).filter(id => byId(id).x !== L[id][0] || byId(id).y !== L[id][1]).map(id => [id, L[id]])), own, n: all.length }, moveSay(own.length ? own : all), cost) },
    { label: 'ひとつ前の並びにもどす', off: !mv.old.length && !sel, on: () => { if (mv.sel) mv.sel = null; else [mv.L, mv.own] = mv.old.pop(); again(); } },
    { label: '最初の町の並びにする', off: !Object.keys(L).some(id => far(L[id], [byId(id).x0, byId(id).y0])), on: () => { const N = {}; Object.keys(L).forEach(id => { N[id] = [byId(id).x0, byId(id).y0]; }); if (!goodLayout(N)) return toast('いまは、最初の並びにできません'); set(N); mv.own = movedIn(N); again(); } }], mapAnd(map, null));
  setFree('会議', councilHome); $('sheet').scrollTop = top;
}
const moveSay = ids => { const l = ids.slice().sort((a, b) => (byId(b).kind !== 'house') - (byId(a).kind !== 'house')).slice(0, 3).map(id => '「' + plotSay(byId(id)) + '」'); return l.join('') + (ids.length > 3 ? 'など' + ids.length + 'けん' : '') + 'を、地図のとおりに引っこしする'; };

// ---- 空き地と跡地の使い道 ----
const plazaBox = Object.assign({ id: 'plaza', name: '噴水の広場', kind: 'lot' }, PLAZA), plotBy = id => id === 'plaza' ? plazaBox : byId(id);
const plotList = () => yards().concat(BUILDINGS.filter(b => !b.plotOf && houseOn(b)), plazaOn() ? [plazaBox] : []);
const plotNow = b => b === plazaBox ? 'モールができた跡地' : 'いま：' + YARDS[S.plan.yard[b.id]][0], plotArea = b => areaOf(b)[1] + 'の' + (b === plazaBox ? b.name : houseOn(b) ? '家' : '跡地');
function plotHome() {
  const l = plotList(), seen = l.map(b => b !== plazaBox && houseOn(b) ? plotHouse(b) : b), go = b => plotPick(l[seen.indexOf(b)]);
  sheet('空き地の使い道（1/2）', '合体して空いた場所です。どこを変える？', l.map(b => ({ label: plotArea(b), note: plotNow(b) + (b.name && b !== plazaBox ? '\nもとは「' + b.name + '」' : ''), on: () => plotPick(b) })), townMap({ pick: seen, on: go, pickText: '青い場所をえらべます', note: '青い場所をえらべます。' })); setFree('会議', councilHome);
}
function plotPick(b) {
  const z = b === plazaBox, now = z ? '' : S.plan.yard[b.id], mine = !z && livesOn(b), from = !z && houseOn(b) ? plotHouse(b) : b, say = z ? '噴水の広場をかたづけて、空き地を2つ作る' : '';
  sheet('何にする？（2/2）', z ? '広場をかたづけると、空き地が2つできます。そのあと、家を建てたり、ほかの建物を動かしてきたりできます。' : '「' + plotArea(b) + '」の使い道をえらびます。' + (mine ? '\nいま住んでいる家なので、変えるには先に引っこしが必要です。' : ''), (z ? ['lot'] : Object.keys(YARDS)).map(k => ({ label: YARDS[k][0], note: k === now ? 'いまの使い道' : YARDS[k][1] + '\n' + bigYen(PLOT_COST), off: k === now || mine, on: () => propose({ kind: 'yard', a: b.id, v: k }, say || '「' + plotArea(b) + '」を、' + YARDS[k][0] + 'にする', PLOT_COST) })), townMap({ from, fromText: 'この場所' })); setFree('場所', plotHome);
}
function setPlot(id, v) {
  const p = S.plan; (id === 'plaza' ? PLAZA_ID : [id]).forEach(k => { if (p.yard[k] === 'house' && v !== 'house') dropHouse(k); p.yard[k] = v; }); shapePlan();
}
// 家をこわすとき。ほかに住む所がないと困るので、もし自分が住んでいたら、ひだまり荘へ（買った家なら、お金がもどる）
function dropHouse(k) {
  [S.up, S.fund, S.build].forEach(o => { delete o['y-' + k]; }); if (S.home !== 'y-' + k) return;
  const h = HOMES[S.home]; if (h.buy) S.money += Math.max(0, h.first - (S.loan ? S.loan.left * S.loan.per : 0)); S.loan = null; S.home = 'apart'; fitCars(); homeSigns(); S.log.push('わが家の場所にモールができるので、ひだまり荘へ移った');
}
const livesOn = b => S.home === 'y-' + b.id;
// 空き地に建つ家：4つの種類が順番に。町の人も住むし、なぎさねこ不動産で自分の引っこし先にもえらべる
const PLOT_NAME = ['あおばの家', 'こもれびの家', 'つばめの家', 'すみれの家', 'なぎの家', 'ひなたの家', 'かえでの家', 'しずくの家', 'とんぼの家', 'ゆうひの家', 'もくれんの家', 'こだちの家', 'かざみの家', 'ほたるの家'];
const PLOT_HOME = [
  { type: '新築の借家', first: 400000, rent: 110000, park: 0, slots: 1, sta: 8, big: 1, fun: 'nap', like: 'mansion', about: '合体で空いた土地に建った、新しい家。日の当たる部屋に、ハンモックがつってある。', good: '駐車場が無料・ハンモック' },
  { type: '庭の広い新築の家', first: 4200000, rent: 35000, park: 0, slots: 3, sta: 12, big: 1, buy: 1, fun: 'garden', like: 'house', loan: { first: 700000, per: 200000, n: 20, need: 560 }, about: '木のにおいがする、新しい家。庭が広くて、車も3台とめられる。', good: 'よく休める・庭しごと・車3台' },
  { type: 'アトリエつき借家', first: 800000, rent: 180000, park: 10000, slots: 2, sta: 9, big: 1, fun: 'art', like: 'mansion', about: '天井の高いアトリエがついた、おしゃれな家。', good: 'アトリエで絵がかける' },
  { type: '縁側つきの家', first: 9800000, rent: 60000, park: 0, slots: 3, sta: 15, big: 1, buy: 1, fun: 'tea', like: 'house', loan: { first: 1500000, per: 460000, n: 20, need: 980 }, about: '大工さんがていねいに建てた、縁側のある家。夜は、虫の声がよく聞こえる。', good: '町でいちばんよく休める・縁側でお茶' },
];
BUILDINGS.filter(b => b.plotOf).forEach(b => { b.name = b.sign = PLOT_NAME[b.plotNo % 14]; HOMES[b.id] = Object.assign({ b: b.id, name: b.name }, PLOT_HOME[b.plotNo % 4]); ACTS[b.id] = () => S.home === b.id ? goHome() : visitHome(b.id); });
// 空き地の家に引っこしてくる人。その家に自分が住むと、ひだまり荘に移る
const NEW_NAMES = ['みずきさん', 'こうたさん', 'さなえさん', 'いつきさん', 'まひろさん', 'とおるさん', 'ちかさん', 'あきらさん', 'のぞみさん', 'けいさん', 'ゆずさん', 'わたるさん', 'すずさん', 'なおさん'];
const NEW_LOOK = [['庭師', 'park', 'flower', '#6a9a5a', '#4a3026'], ['会社員', 'station', 'bakery', '#5b7fae', '#2f2622'], ['作家', 'cafe', 'park', '#8b6fa0', '#77736f'], ['音楽の先生', 'school', 'cafe', '#d08a5a', '#5a3524'], ['料理人', 'super', 'park', '#c86a5a', '#2b2623']];
const newFolk = {};
const plotFolk = () => BUILDINGS.filter(b => b.plotOf && b.lv === 1).map(b => Object.assign(newFolk[b.id] || (newFolk[b.id] = (() => { const i = b.plotNo, [job, work, fun, c, hair] = NEW_LOOK[i % 5]; return Object.assign({ key: b.id, name: NEW_NAMES[i % 14], job, home: b.id, work, fun, c, hair, lines: ['空き地だった所に、家を建ててもらったんです。', 'この町、お店が近くて便利ですね。', '前は何があった場所なのか、聞いてみたいな。'] }, work === 'station' ? { commute: 1 } : {}); })()), { home: S.home === b.id ? 'home' : b.id }));
