// まちづくり会議：役場で主人公が案を出し、委員の賛成が集まると、町の並びが変わる
// S.plan = { cap: { 地区: 高さの決まり }, keep: [育てない建物], into: { お店: 入った先の建物 }, yard: { お店: 跡地の使い道 }, at: { 建物: [x, y] }, work: 工事中のこと, next: つぎに案を出せる日, push: 前に通らなかったぶんの応援, said: 声がかかったか }
const PLAN_ZONES = [['north', '駅と役場のまわり', 0, 14], ['mid', '商店街と公園', 14, 30], ['river', '川の南', 30, 40], ['south', '南の区画', 40, 99]];
const CAPS = [['低い町並み', 2.8, '2階くらいまで'], ['中くらい', 4, '3〜4階くらいまで'], ['少し高め', 6, '5〜6階くらいまで'], ['決まりなし', 1e9, '自由に高くなる']], CAP_FREE = 3;
const SYMBOLS = ['tower', 'home4'];       // 町のシンボルは低くしない（そのかわり、決まりのある地区ではそれ以上のびない）
const YARDS = { lot: ['空き地', '家を建てたり、ほかの建物を動かしてきたり、あとで決められる'], house: ['家', '住人がふえる。自分の引っこし先にもなる'], flower: ['花だん', '色とりどりの花'], tree: ['小さな森', '木を4本うえる'], play: ['ひろば', 'ベンチとすべり台'] };
const HOST_ID = ['station', 'library', 'tower', 'cinema', 'museum', 'mall'], HOST_MAX = 3, MERGE_COST = 8e6, PLAN_DAYS = 5, PLAN_WAIT = 7;
const newPlan = () => ({ cap: {}, keep: [], into: {}, yard: {}, at: {}, work: null, next: 0, push: 0, said: 0 }), NO_PLAN = newPlan(), planNow = () => S && S.plan || NO_PLAN;
// 跡地に建つ家（お店ごとに1けん用意しておく。ふだんは建っていない）
BUILDINGS.filter(b => b.kind === 'shop').forEach((b, i) => BUILDINGS.push({ id: 'y-' + b.id, plotOf: b.id, plotNo: i, kind: 'house', x: b.x, y: b.y, w: b.w, h: b.h, tall: 1.45, wall: ['#f4f1ea', '#ece6d8', '#e9ecef'][i % 3], roof: ['#5b87a8', '#c66a4a', '#6a9a6d', '#c98a3f', '#8b6fa0'][i % 5], lv: 1e9 }));
BUILDINGS.forEach(b => { b.x0 = b.x; b.y0 = b.y; b.lv0 = b.lv; });

const areaOf = b => PLAN_ZONES.find(z => b.y >= z[2] && b.y < z[3]), capOf = b => { const v = planNow().cap[areaOf(b)[0]]; return v == null ? CAP_FREE : v; }, isKept = b => planNow().keep.includes(b.id);
const tenants = b => Object.keys(planNow().into).filter(id => planNow().into[id] === b.id).map(byId);
const hostB = b => inMall(b) ? byId('mall') : planNow().into[b.id] ? byId(planNow().into[b.id]) : null;
const merged = () => Object.keys(planNow().into).map(byId);
// 決めたことを、建物の場所と「建っているか」にうつす（shapeMall から呼ぶ）
function shapePlan() {
  const p = planNow(), w = p.work;
  BUILDINGS.forEach(b => { if (b.plotOf) return; [b.x, b.y] = p.at[b.id] || [b.x0, b.y0]; if (b.id !== 'mall' && !inMall(b)) b.lv = p.into[b.id] ? 1e9 : b.lv0; });
  BUILDINGS.forEach(b => { if (!b.plotOf) return; const s = byId(b.plotOf); b.x = s.x; b.y = s.y; b.lv = houseOn(s) ? 1 : 1e9; });
  priceHomes();
  if (w && w.kind === 'swap') { const a = byId(w.a), b = byId(w.b); p.work = { kind: 'move', d: w.d, cost: w.cost, n: 2, at: { [a.id]: [b.x, b.y], [b.id]: [a.x, a.y] } }; }       // 前の版の「入れかえ」の工事
}
// 高さの決まりに合わせた、見た目の段階と高さ
function capTall(b) {
  const lim = CAPS[capOf(b)][1], k = b.id === 'tower' ? 1.6 : 1, h = u => b.tall0 + UP_TALL[b.kind][u] * k; let u = b.up;
  while (u > 0 && h(u) > lim) u--; b.up = u; b.tall = SYMBOLS.includes(b.id) ? h(u) : Math.min(h(u), lim);
  const n = b.id === 'mall' ? 0 : tenants(b).length; if (!n) return;       // 合体したお店のぶんは、かならず上の階がある（外と中の階数をそろえる）
  if (b.kind === 'hall') b.tall = Math.max(b.tall, 0.92 + 0.95 * n); else if (b.kind === 'tower') b.tall = Math.max(b.tall, 1.52 + 0.82 * n); else if (b.up < n) { b.up = Math.min(UP_MAX, n); b.tall = h(b.up); }
}
const underWork = b => { const w = planNow().work; return !!w && (w.a === b.id || w.b === b.id || w.at && !!w.at[b.plotOf || b.id] || w.kind === 'cap' && areaOf(b)[0] === w.a && b.tall > CAPS[w.v][1] && !SYMBOLS.includes(b.id)); };
// モールができるとき：4つのお店をまとめる。4つに入っていたお店は、モールへ。じゃまになる建物は、空いた場所へずらす
function clearForMall() {
  const p = S.plan; MALL_SHOPS.forEach(id => { const stay = PLAZA_ID.includes(id) && houseOn(byId(id)); delete p.into[id]; if (stay) return; delete p.at[id]; delete p.yard[id]; dropHouse(id); }); delete p.at.mall;       // 南の跡地に建てた家は、そのまま残る
  Object.keys(p.into).forEach(id => { if (MALL_SHOPS.includes(p.into[id])) p.into[id] = 'mall'; });
  S.mall = 1; shapeMall(); const m = byId('mall'), N = putAt(layout(), 'mall', m.x0, m.y0); if (N) applyLayout(N); else { p.at = {}; shapePlan(); }
}

// ---- 1つの建物に入ったお店 ----
const tenantRow = s => ({ label: s.name, note: selfShut(s) ? 'いまは閉店中' : reqAt(s.id) ? '相談したい人がいる' : PLACE_INFO[s.id], on: () => enterPlace(s) });
function enterShared(b) {
  const own = b.id === 'station' ? [] : [{ label: b.name, note: selfShut(b) ? 'いまは閉店中' : PLACE_INFO[b.id], main: 1, on: () => enterPlace(b, 1) }];
  sheet(b.id === 'station' ? '駅ビル' : b.name + 'のビル', 'お店が、1つの建物に集まっています。', own.concat(tenants(b).map(tenantRow), { label: '建物を出る', on: closeSheet }));
}
const enterHost = b => b.id === 'mall' ? enterMall(b) : enterShared(b);

// ---- 会議 ----
const bondSum = () => Object.values(S.friends).reduce((a, n) => a + n, 0);
const COUNCIL = { gave: 1e6, day: 40, bond: 12 };       // 会議によばれる条件：町にお金を出すか、長くくらして町の人と仲良くなる
const councilOk = () => !hunting() && (S.plan.said || S.gave >= COUNCIL.gave || S.day >= COUNCIL.day && bondSum() >= COUNCIL.bond);
function councilNews() {
  if (S.plan.said || !councilOk()) return null; S.plan.said = 1;
  return () => sheet('町長からの手紙', '「いつも町のために、ありがとうございます。\nまちづくり会議の委員になってもらえませんか。建物の高さや、お店のならびを、町のみんなで決める会議です。」', [{ label: '引きうける', main: 1, on: closeSheet }], listBox([['場所', 'みなと町役場'], ['できること', '建物の引っこし・お店の合体・空き地の使い道・高さの決まり'], ['案を出せるのは', PLAN_WAIT + '日に1回'], ['決め方', '委員9人の多数決']]));
}
const councilRow = () => ({ label: 'まちづくり会議', note: S.plan.work ? '工事中\nあと' + Math.max(1, S.plan.work.d - S.day) + '日' : meetWait() ? 'つぎの会議まで ' + meetWait() + '日' : '引っこし・合体・空き地・高さ', main: 1, on: councilHome });
const meetWait = () => Math.max(0, S.plan.next - S.day), planOff = () => !!S.plan.work || meetWait() > 0;
const mallBusy = b => MALL_SHOPS.includes(b.id) && !!(S.mall || S.build.mall);
const canMove = b => b.kind === 'shop' && built(b) && !S.build[b.id] && !mallBusy(b);
const canHost = b => (b.kind === 'shop' || HOST_ID.includes(b.id)) && built(b) && !S.build[b.id] && !mallBusy(b) && tenants(b).length < HOST_MAX;
const plotName = b => b.kind === 'house' ? (townFolk().filter(p => p.home === b.id && !p.cat).map(p => p.name)[0] || '住人') + 'の家' : placeName(b);
function councilHome() {
  const p = S.plan, w = p.work, off = planOff(), l = Object.keys(p.into).length;
  const rows = PLAN_ZONES.map(z => [z[1], CAPS[p.cap[z[0]] == null ? CAP_FREE : p.cap[z[0]]][0]]).concat([['このまま残す建物', p.keep.length + 'けん'], ['合体したお店', l + 'けん'], ['空き地や跡地', plotList().length + 'か所']], w ? [['工事中', workText(w) + '（あと' + Math.max(1, w.d - S.day) + '日）']] : []);
  sheet('まちづくり会議', w ? 'いまの工事が終わったら、つぎの案を出せます。' : meetWait() ? 'つぎの会議は、' + meetWait() + '日後です。' : '今日は、どんな案を出しますか？ 委員9人のうち、5人が賛成すると決まります。', [
    { label: '建物を引っこしする', note: '地図で、どの建物でも好きな場所へ。いっぺんに何けんでも\n1けん ' + bigYen(CARRY[0] * venCut('haul', 0.5)) + 'から' + (venCut('haul', 0.5) < 1 ? '（半額）' : ''), main: 1, on: moveStart, off },
    { label: '建物の高さをそろえる', note: '地区をえらんで、高さの決まりを作る', on: capZones, off },
    { label: 'お店を合体する', note: 'A店がB店の中に入る。空いた場所は、空き地や家に\n' + bigYen(MERGE_COST), on: mergeList, off },
    { label: '残す建物を決める', note: 'えらんだ建物は、このままの大きさ', on: keepList, off }].concat(plotList().length ? { label: '空き地の使い道を決める', note: '合体して空いた場所に、家を建てるなど\n' + bigYen(PLOT_COST), on: plotHome, off } : [], l ? { label: '合体をもとにもどす', note: 'お店が、建物の外へもどる\n' + bigYen(PLOT_COST), on: splitList, off } : [], { label: 'もどる', on: enterHall }), mapAnd(w ? planMap(w) : l ? townMap({ mark: merged().map(hostB), note: 'いまの町。むらさきは、お店が合体した建物です。' }) : null, listBox(rows))); setFree('役場', enterHall);
}
const mapAnd = (m, list) => { const d = el('div'); if (m) d.append(m); if (list) d.append(list); return d; };
const workText = w => w.kind === 'cap' ? PLAN_ZONES.find(z => z[0] === w.a)[1] + 'の高さをそろえる' : w.kind === 'merge' ? byId(w.a).name + 'を、' + placeName(byId(w.b)) + 'の中へ' : w.kind === 'split' ? byId(w.a).name + 'が、建物の外へ' : w.kind === 'yard' ? (w.a === 'plaza' ? '噴水の広場' : plotArea(byId(w.a))) + 'を' + YARDS[w.v][0] + 'に' : '建物の引っこし ' + w.n + 'けん';
function capZones() {
  sheet('どの地区の高さ？（1/2）', '地図の地区をさわるか、下からえらびます。高すぎる建物は低く建てかえます。中の広さやメニューはそのままです。', PLAN_ZONES.map(z => ({ label: z[1], note: 'いま：' + CAPS[S.plan.cap[z[0]] == null ? CAP_FREE : S.plan.cap[z[0]]][0], on: () => capPick(z) })), townMap({ zones: 1, on: capPick })); setFree('会議', councilHome);
}
function capPick(z) {
  const now = S.plan.cap[z[0]] == null ? CAP_FREE : S.plan.cap[z[0]], sym = BUILDINGS.filter(b => SYMBOLS.includes(b.id) && built(b) && areaOf(b) === z);
  sheet(z[1] + 'の高さ（2/2）', sym.length ? '「' + sym.map(placeName).join('」「') + '」は町のシンボルなので、低くはしません。' : 'どのくらいの高さにそろえますか？', CAPS.map(([n, , t], v) => ({ label: n, note: v === now ? 'いまの決まり' : t + (lowered(z, v).length ? '\n' + lowered(z, v).length + 'けんが低くなる' : ''), off: v === now, on: () => propose({ kind: 'cap', a: z[0], v }, z[1] + 'を「' + n + '」にする', 0) })), townMap({ zones: 1, area: z[0] })); setFree('地区', capZones);
}
function keepList() {
  const go = b => propose({ kind: 'keep', a: b.id }, isKept(b) ? '「' + b.name + '」を、また大きくしてもよいことにする' : '「' + b.name + '」を、このままの大きさで残す', 0), l = BUILDINGS.filter(b => built(b) && b.id !== 'mall' && !isHomeB(b) && !S.build[b.id] && !['mansion', 'home4'].includes(b.id));
  sheet('残す建物', 'えらんだ建物は、町のレベルが上がっても大きくなりません。もう一度えらぶと、とりやめる案になります。', l.map(b => ({ label: placeName(b), note: isKept(b) ? 'このまま残している' : upName(b), main: isKept(b), on: () => go(b) })), townMap({ pick: l, mark: l.filter(isKept), on: go, note: '建物をさわってえらべます。むらさきは、もう残すと決めた建物です。' })); setFree('会議', councilHome);
}
function mergeList() {
  const l = BUILDINGS.filter(b => canMove(b) && !tenants(b).length);
  sheet('どのお店を動かす？（1/3）', '動かしたいお店を、地図でさわるか、下からえらびます。', l.map(b => ({ label: b.name, note: areaOf(b)[1], on: () => mergeInto(b) })), townMap({ pick: l, on: mergeInto, note: '青いお店をえらべます。' })); setFree('会議', councilHome);
}
function mergeInto(a) {
  const l = BUILDINGS.filter(b => b !== a && canHost(b));
  sheet('どの建物に入れる？（2/3）', '「' + a.name + '」が入る建物をえらびます。入った先は、ひとまわり大きくなります。', l.map(b => ({ label: placeName(b), note: areaOf(b)[1] + (tenants(b).length ? '\n中のお店 ' + tenants(b).length + 'けん' : ''), on: () => mergeYard(a, b) })), townMap({ from: a, pick: l, on: b => mergeYard(a, b), note: 'オレンジのお店が、青い建物のどれかに入ります。' })); setFree('お店', mergeList);
}
function mergeYard(a, b) {
  sheet('跡地は、何にする？（3/3）', '「' + a.name + '」が「' + placeName(b) + '」に入ったあとの場所です。', Object.keys(YARDS).map(k => ({ label: YARDS[k][0], note: YARDS[k][1], on: () => propose({ kind: 'merge', a: a.id, b: b.id, v: k }, '「' + a.name + '」を「' + placeName(b) + '」の中に入れて、跡地を' + YARDS[k][0] + 'にする', MERGE_COST) })), townMap({ from: a, to: b, note: 'オレンジの場所が空くので、使い道をえらびます。' })); setFree('建物', () => mergeInto(a));
}
function splitList() {
  const go = b => !livesOn(b) && comeBack(b) ? propose({ kind: 'split', a: b.id }, '「' + b.name + '」を、建物の外にもどす' + (houseOn(b) ? '。跡地に建てた家は、なくなります' : ''), PLOT_COST) : livesOn(b) ? toast('いま住んでいる家が建っています。先に、ほかの家へ引っこしてください') : toast('もどす場所がありません。先に、建物の引っこしで場所を空けてください');
  sheet('どのお店をもどす？', 'お店が建物から出て、もとの場所か、近くの空いた場所にもどります。', merged().map(b => ({ label: b.name, note: 'いまは「' + placeName(hostB(b)) + '」の中', on: () => go(b) })), townMap({ mark: merged().map(hostB), note: 'むらさきは、いま入っている建物です。' })); setFree('会議', councilHome);
}
const VOICE = {
  cap: [['空が広く見えるのは、いいね。', '町並みがそろうと、散歩が楽しくなる。'], ['うちの店も、もう少し高くしたかったなあ。', 'にぎやかさがへらないか、心配で。']],
  keep: [['あの建物は、あのままがいい。', '小さいころから見てきたからね。'], ['大きくなるのを、楽しみにしてたんだよ。', '便利になるほうが、いいと思うな。']],
  merge: [['1か所で用事がすむのは、助かるよ。', '雨の日の買い物が、らくになるね。'], ['あの店は、あの場所だから好きなんだ。', '少し遠くなる人もいるよ。']],
  yard: [['空いたままより、ずっといいね。', '通るのが楽しみになるよ。'], ['いまのままでも、いいと思うけどなあ。', '工事の音が、ちょっと心配で。']],
  move: [['そこにあったら、毎日よれるね。', '町の流れが、よくなりそう。'], ['場所をおぼえなおすのが、たいへんで。', 'いまのままでも、こまってないよ。']],
};
const likely = p => clamp(0.52 + Math.min(0.24, bondSum() * 0.008) + GAVE.filter(g => S.gave >= g[0]).length * 0.03 + S.plan.push * 0.12 + (p.kind === 'keep' ? 0.1 : 0), 0.3, 0.94);
function propose(p, text, cost) {
  const k = likely(p), poor = S.money < cost;
  sheet('この案を出す？', text + '。', [{ label: '会議に出す', note: poor ? 'お金がたりない' : '60分', main: 1, off: poor, on: () => vote(p, text, cost) }, { label: 'やめておく', on: () => goBack() }],
    mapAnd(planMap(p), listBox([['賛成の見こみ', k > 0.75 ? 'たくさん集まりそう' : k > 0.6 ? '半分より多そう' : '五分五分'], ['かかるお金', cost ? bigYen(cost) + '（通ったときだけ）' : '町がはらう'], ['工事', p.kind === 'keep' ? 'なし' : PLAN_DAYS + '日'], ['賛成をふやすには', '町の人と話す・町にお金を出す']])));
}
function vote(p, text, cost) {
  const k = likely(p); let yes = 0; for (let i = 0; i < 9; i++) if (Math.random() < k) yes++;
  const ok = yes >= 5, v = VOICE[p.kind === 'split' ? 'move' : p.kind], body = el('div'); S.t += 60;
  if (ok) {
    if (cost) { pay(cost); S.gave += cost; } S.plan.push = 0; S.plan.next = S.day + PLAN_WAIT;
    if (p.kind === 'keep') { const l = S.plan.keep, i = l.indexOf(p.a); if (i < 0) l.push(p.a); else l.splice(i, 1); } else S.plan.work = Object.assign({ d: S.day + PLAN_DAYS, cost }, p);
    mv = null; addMood(8); S.log.push('まちづくり会議で、案が通った');
  } else { S.plan.push = Math.min(3, S.plan.push + 1); S.plan.next = S.day + 3; S.log.push('まちづくり会議で、案は見送りになった'); }
  body.append(listBox([['賛成', yes + '人'], ['反対', 9 - yes + '人']].concat(yes ? [['賛成の人', '「' + pick(v[0]) + '」']] : [], yes < 9 ? [['反対の人', '「' + pick(v[1]) + '」']] : [])));
  updateHud(); if (scene === 'town') refreshTown();
  sheet(ok ? '案が通りました！' : '今回は、見送りになりました', text + '。\n' + (ok ? p.kind === 'keep' ? '今日から、この決まりになります。' : PLAN_DAYS + '日後に、できあがります。' : '3日後に、また出せます。話し合いが進んだので、つぎは賛成がふえそうです。'), [{ label: 'わかった', main: 1, on: closeSheet }], body); passBy();
}
// 朝：決まった工事ができあがる
function planMorning() {
  const p = S.plan, w = p.work; if (!w || S.day < w.d) return []; p.work = null; const a = w.a && byId(w.a), b = w.b && byId(w.b), text = workText(w), back = why => { S.money += w.cost; S.gave -= w.cost; return [why + '、会議で決めた「' + text + '」はとりやめ。お金がもどってきた']; };
  if (w.kind === 'cap') { if (w.v === CAP_FREE) delete p.cap[w.a]; else p.cap[w.a] = w.v; return ['まちづくり会議で決めた「' + text + '」が終わった']; }
  const to = b && inMall(b) ? 'mall' : w.b;       // 待っているあいだにモールができたら、行き先はモールになる
  if (w.kind === 'move') { const N = layout(); Object.keys(w.at).forEach(id => { if (N[id]) N[id] = w.at[id]; }); if (!goodLayout(N)) return back('町の並びが変わったので'); const h = homeNow(), was = h.rent; applyLayout(N); return [text + 'が終わった'].concat(h.rent !== was ? 'わが家の' + (h.buy ? '税金と手入れ' : '家賃') + 'が、4週ごと ' + man(was) + ' から ' + man(h.rent) + ' になった（駅' + (h.rent > was ? 'に近くなったため' : 'から遠くなったため') + '）' : []); }
  if (w.kind === 'yard') { if (w.a === 'plaza' ? !plazaOn() : !isPlot(a)) return back('場所がなくなったので'); if (a && livesOn(a)) return back('あなたが住んでいるので'); setPlot(w.a, w.v); return [w.v === 'house' ? '空き地に「' + plotHouse(a).name + '」が建って、新しい住人が引っこしてきた。なぎさねこ不動産で、自分の引っこし先にもえらべる' : text + 'する工事が終わった']; }
  if (inMall(a)) return back('モールができたので');
  if (w.kind === 'merge') { p.into[w.a] = to; p.yard[w.a] = w.v; const h = byId(to); if (!isKept(h) && upOf(h) < UP_MAX) S.up[to] = upOf(h) + 1; shapePlan(); return ['「' + a.name + '」が、「' + placeName(h) + '」の中に開店した。跡地は' + YARDS[w.v][0] + 'になった']; }
  if (w.kind === 'split') { if (livesOn(a)) return back('あなたが住んでいるので'); const N = comeBack(a); if (!N) return back('もどす場所がないので'); delete p.into[w.a]; delete p.yard[w.a]; dropHouse(w.a); shapePlan(); applyLayout(N); return ['「' + a.name + '」が、建物の外にもどった']; }
  return [];
}
const passPlan = (p, day) => Object.assign({}, p, { next: 0, push: 0, said: 0, work: p.work ? Object.assign({}, p.work, { d: Math.max(2, p.work.d - day + 1) }) : null });

// ---- 跡地の見た目 ----
const yardWall = (b, p) => { const [x, y] = p || [b.x, b.y], k = planNow().yard[b.id], r = x + b.w - 1, z = y + b.h - 1; return k === 'tree' ? [[x, y], [r, y], [x, z], [r, z]] : k === 'flower' ? Array.from({ length: b.w }, (_, i) => [x + i, y]) : k === 'play' ? [[x, y], [r, y]] : []; };
function paintYard(c, b) {
  const k = planNow().yard[b.id]; rr(c, b.x + 0.06, b.y + 0.06, b.w - 0.12, b.h - 0.06, 0.3, k === 'play' ? '#ead9b4' : k === 'lot' ? '#cdbb8c' : '#a5d95c');
  if (k === 'lot') { for (let i = 0; i < b.w * b.h * 2; i++) { c.fillStyle = i % 3 ? '#8fbf55' : '#b5a274'; c.beginPath(); c.arc(b.x + 0.3 + rnd(i, b.x) * (b.w - 0.6), b.y + 0.3 + rnd(b.y, i) * (b.h - 0.6), i % 3 ? 0.13 : 0.07, 0, 7); c.fill(); } return; }
  if (k !== 'play') rr(c, b.x + b.w / 2 - 0.4, b.y + 1.05, 0.8, b.h - 1, 0.3, '#e8d9b0'); if (k === 'flower') rr(c, b.x + 0.15, b.y + 0.12, b.w - 0.3, 0.85, 0.2, '#8a6a4a');
}
function yardMesh(m, b) {
  const k = planNow().yard[b.id], wood = [0.72, 0.51, 0.33], X = b.x, Y = b.y, bench = (x, z) => { m.box(x, 0.2, z, x + 0.9, 0.27, z + 0.32, wood); [x + 0.06, x + 0.76].forEach(q => m.box(q, 0, z + 0.04, q + 0.08, 0.2, z + 0.28, [0.35, 0.35, 0.4])); };
  if (k === 'lot') { const x1 = X + b.w - 0.2, z1 = Y + b.h - 0.2, cx = X + b.w / 2; [[X + 0.2, Y + 0.2], [x1, Y + 0.2], [X + 0.2, z1], [x1, z1]].forEach(([x, z]) => m.box(x - 0.05, 0, z - 0.05, x + 0.05, 0.42, z + 0.05, wood)); m.box(X + 0.2, 0.3, Y + 0.18, x1, 0.34, Y + 0.22, [0.95, 0.93, 0.86]); [X + 0.2, x1].forEach(x => m.box(x - 0.02, 0.3, Y + 0.2, x + 0.02, 0.34, z1, [0.95, 0.93, 0.86])); [-0.4, 0.4].forEach(o => m.box(cx + o - 0.04, 0, Y + 0.4, cx + o + 0.04, 0.8, Y + 0.48, wood)); m.box(cx - 0.6, 0.42, Y + 0.48, cx + 0.6, 0.86, Y + 0.54, [1, 0.97, 0.9]); [0.54, 0.68].forEach(y => m.box(cx - 0.42, y, Y + 0.54, cx + 0.42, y + 0.05, Y + 0.55, [0.6, 0.5, 0.4])); }
  if (k === 'tree') yardWall(b).forEach(([x, y], i) => addTree(m, x + 0.5, y + 0.5, x + y + i, true));
  if (k === 'flower') { const n = b.w * 3; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const x = X + 0.35 + (b.w - 0.7) * i / (n - 1), z = Y + 0.35 + r * 0.4, c = ['#e06a7a', '#f3c94e', '#b98ad6', '#f7f3ea', '#f08a4a'][(i + r * 2) % 5]; m.ball(x, 0.14, z, 0.13, 0.12, 0.13, [0.36, 0.66, 0.2], 5, 3); m.ball(x, 0.29, z, 0.12, 0.09, 0.12, rgb(c), 6, 3); } bench(X + 0.1, Y + b.h - 0.9); }
  if (k === 'play') {
    const r = [0.87, 0.36, 0.28], y = [0.96, 0.78, 0.3], u = [0.3, 0.56, 0.8], s = X + 0.15; [0, 0.55].forEach(o => [0, 0.55].forEach(q => m.box(s + o, 0, Y + 0.2 + q, s + o + 0.06, 1.15, Y + 0.26 + q, u))); m.box(s, 0.7, Y + 0.2, s + 0.61, 0.76, Y + 0.81, y);
    m.quad([s, 0.08, Y + 1.7], [s + 0.61, 0.08, Y + 1.7], [s + 0.61, 0.74, Y + 0.8], [s, 0.74, Y + 0.8], [0, 0.8, 0.6], r); m.roof(s - 0.08, Y + 0.12, s + 0.7, Y + 0.9, 1.15, 0.35, '#c9502c', true, '#ffffff'); bench(X + b.w - 1, Y + 0.35);
  }
}
// 合体した建物の入口に立つ、中のお店の案内板
const boardCells = b => tenants(b).map((s, i) => ({ key: b.id + 'T' + i, w: 1.1, h: 0.32, sharp: 1, paint(c, l, w, h) { [[c, '#fffaf0'], [l, '#fff0c4']].forEach(([q, f]) => { q.fillStyle = f; q.fillRect(0, 0, w, h); q.fillStyle = s.roof; q.fillRect(0, 0, 0.1, h); label(q, PLACE_TAG[s.id], w / 2 + 0.05, h / 2 + 0.01, w - 0.25, 0.23, shade(s.roof, 0.7)); }); } }));
function boardMesh(m, b, uv) {
  const l = tenants(b); if (!l.length) return; const x = b.x + b.w - 0.72, z = b.y + b.h + 0.42, top = 0.5 + l.length * 0.36;
  [-0.56, 0.5].forEach(o => m.box(x + o, 0, z - 0.06, x + o + 0.06, top + 0.06, z, [0.35, 0.37, 0.43])); m.box(x - 0.56, 0.44, z - 0.05, x + 0.56, top + 0.06, z - 0.005, [0.35, 0.37, 0.43]);
  l.forEach((s, i) => { const y = top - 0.34 - i * 0.36; m.quad([x - 0.52, y, z], [x + 0.52, y, z], [x + 0.52, y + 0.31, z], [x - 0.52, y + 0.31, z], [0, 0, 1], ONE, uv[b.id + 'T' + i]); });
}
