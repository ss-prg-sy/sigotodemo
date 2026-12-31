// のどか野に建てられるもの。cost=1段階めのお金（万円。1段階ごとに2.5倍） / pop=ふえる人口 / items=中でできること
const li = (label, price, min, mood, sta, log, exp) => ({ label, price, note: [sta && '体力' + (sta > 0 ? '+' : '') + sta, mood && '気分+' + mood, exp && '経験 +' + exp + 'くらい'].filter(Boolean).join(' '), min, once: 1, do: () => { if (mood) addMood(mood); if (sta) addSta(sta); if (exp) addExp(exp); S.log.push(log); } });
const LAND = {
  cafe: { name: '古民家カフェ のら', kind: 'shop', tall: 2, cost: 600, pop: 25, roof: '#8a5a3c', say: '休める場所ができる', lead: '太いはりと、いろりのある店。', items: [li('山菜ごはん', 1200, 40, 12, 20, '古民家カフェで山菜ごはんを食べた'), li('えんがわでお茶', 600, 30, 16, 6, 'えんがわでお茶を飲んだ')] },
  farm: { name: 'いちご農園', kind: 'shop', tall: 1.9, cost: 900, pop: 35, roof: '#c9506a', say: '休日に人が来る', lead: '甘いかおりのビニールハウス。', items: [li('いちご狩り', 2000, 60, 24, 8, 'いちご狩りをした')] },
  apart: { name: '若葉アパート', kind: 'apart', tall: 2.4, cost: 1500, pop: 90, roof: '#6b6a94', say: '住む人がふえる' },
  market: { name: '道の駅 のどか', kind: 'hall', tall: 2.3, cost: 2000, pop: 70, roof: '#4f9a63', say: '名産品が売れる', lead: 'とれたての野菜が山もり。', items: [li('名産弁当', 1100, 20, 8, 22, '道の駅の名産弁当を食べた'), li('しぼりたてソフト', 450, 10, 10, 3, '道の駅でソフトクリームを食べた')] },
  onsen: { name: '日帰り温泉 ゆらり', kind: 'sento', tall: 2, cost: 3000, pop: 110, roof: '#3d5a73', say: '遠くから人が来る', lead: '湯けむりの向こうに、山が見える。', items: [li('露天ぶろに入る', 900, 60, 26, 28, '露天ぶろで山をながめた')] },
  school: { name: 'のどか野学園', kind: 'hall', tall: 2.7, cost: 5000, pop: 190, roof: '#7f98a8', say: '家族で引っこしてくる', lead: '夕方は、大人の教室になる。', items: [li('大人の教室に出る', 1500, 60, 8, -6, 'のどか野学園で学んだ', 26)] },
  works: { name: 'ものづくり工房', kind: 'hall', tall: 2.4, cost: 8000, pop: 300, roof: '#8a6a52', say: '働く場所ができる', lead: '木をけずる音がひびく。', items: [li('木のいすを作る', 4000, 90, 30, -8, '工房で木のいすを作った')] },
  tower: { name: '駅前センタービル', kind: 'tower', tall: 5.6, cost: 20000, pop: 700, roof: '#4a6a80', need: 4, say: '町の中心になる', lead: 'お店と展望室の入ったビル。', items: [li('展望室にのぼる', 800, 30, 28, 0, 'のどか野の展望室にのぼった'), li('上の階で夕食', 12000, 80, 40, 30, 'センタービルで夕食を食べた')] },
};
Object.assign(SHOPS, { fsuper: { lead: '食べものから電池まで、なんでも少しずつある。', items: SHOPS.super.items.slice(0, 2).concat(li('おばあちゃんのおにぎり', 250, 5, 6, 10, 'ひので商店のおにぎりを食べた')) } });
const landPrice = (k, t) => Math.round(landCost(k, t) * venCut('house', 0.8));       // 家の工事の事業があると安い
const landCost = (k, t) => LAND[k].cost * 1e4 * Math.pow(2.5, t), landDays = (k, t) => 4 + t * 3 + (LAND[k].cost > 4000 ? 3 : 0);
// その土地に本社がある会社（いまの会社か、前に手放した会社）
const lotOf = b => b.lot || 'cown', landFirm = id => (S.biz ? [S.biz] : []).concat(S.firms).find(b => (b.own || b.site) && lotOf(b) === id);
const freeLots = () => fieldLots().filter(b => !S.field.lots[b.id] && !S.field.build[b.id] && !landFirm(b.id));
const fieldGoal = () => 48 + Object.values(S.field.lots).reduce((a, l) => a + LAND[l.k].pop * Math.pow(l.t + 1, 1.6), 0) + (S.biz ? [S.biz] : []).concat(S.firms).filter(b => b.own && lotOf(b) !== 'cown').reduce((a, b) => a + (b.n + 1) * 0.7, 0);
// l.o = 前の主人公たちが出したお金。家賃は、いまの主人公が出した分だけ入る（のこりは、建てた人のもの）
const lotMine = l => l.v ? 1 - (l.o || 0) / l.v : 1, myRent = l => lotRent(l) * lotMine(l);
const landRent = () => Math.round(Object.values(S.field.lots).reduce((a, l) => a + myRent(l), 0) / 100) * 100;
const passLots = F => Object.assign({}, F, { lots: Object.fromEntries(Object.entries(F.lots).map(([k, l]) => [k, Object.assign({}, l, { o: l.v })])) });
// 持ち分がなかったころのセーブ：年表から、いまの主人公が建てた分を数える。わからない分は、前の人のもの
function oldLots(s) {
  const lots = Object.values(s.field.lots).filter(l => l.o == null).sort((a, b) => b.v - a.v), left = {};
  lots.forEach(l => {
    if (s.gen === 1) { l.o = 0; return; }
    const n = left[l.k] = left[l.k] || [0, 1].map(big => (s.tl || []).filter(x => x.g === s.gen && x.t.startsWith(FIELD_NAME + 'に「' + LAND[l.k].name + '」が') && x.t.endsWith('できた') === !big).length);
    let own = 0; for (let t = l.t; t > 0 && n[1] > 0; t--) { n[1]--; own += landCost(l.k, t); }
    if (n[0] > 0) { n[0]--; own += landCost(l.k, 0); } l.o = Math.max(0, l.v - own);
  });
}
function showField() { syncField(); if (scene === 'field' && playing) { rebuildSolid(); buildArt(); if (me) pushOut(me); npcs.forEach(pushOut); } }

// 朝：工事と引っこしが進む。大きな出来事があれば { list, show } を返す
function fieldMorning() {
  const F = S.field, list = [], was = fieldLv();
  Object.keys(F.build).filter(id => S.day >= F.build[id].d).forEach(id => { const w = F.build[id], o = F.lots[id]; delete F.build[id]; F.lots[id] = LAND[w.k].co ? { k: w.k, t: 0, v: 0, o: 0, name: w.name } : Object.assign({}, o, { k: w.k, t: w.t, v: (o ? o.v : 0) + landCost(w.k, w.t), o: (o && o.o || 0) + (w.p ? landCost(w.k, w.t) : 0) }); if (o && o.fill) F.lots[id].fill = o.fill * 0.6; list.push(FIELD_NAME + 'に「' + (w.name || LAND[w.k].name) + '」が' + (w.t ? '大きくなって新しくなった' : 'できた')); });
  firmSites(list);
  const goal = fieldGoal(); if (F.pop < goal) F.pop = Math.min(goal, F.pop + Math.max(1, (goal - F.pop) * 0.06)); const lv = fieldLv(); if (lv > was) list.push(FIELD_NAME + 'が「' + FIELD_RANK[lv - 1] + '」になった');
  if (S.day % 28 === 0) S.firms.forEach(b => { const a = b.n + 1; b.men = (b.men || []).concat(a).slice(-6); b.n = Math.min(menCap(b) - 1, b.n + Math.ceil((b.n + 2) * (0.02 + Math.random() * 0.06) * (b.own && roomy(b) ? 1.3 : 1))); const m = [30, 100, 300, 1000, 3000, 10000, 20000, 50000].find(x => a < x && b.n + 1 >= x); if (m) list.push('「' + b.name + '」の社員が' + m.toLocaleString('ja-JP') + '人をこえた'); });
  if (weekIdx() === 5) fillTawa();
  if (weekIdx() === 5 && landRent()) { earn(landRent()); S.log.push(FIELD_NAME + 'の建物から、' + bigYen(landRent()) + '入った'); }
  syncBiz(); if (!list.length) return null; S.log.push(...list); list.filter(t => t.startsWith(FIELD_NAME)).forEach(t => remember(t, 'town'));
  return { list, show: () => sheet(FIELD_NAME + 'だより', list.map(t => '・' + t).join('\n'), [{ label: 'わかった', main: 1, on: closeSheet }], fieldStats()) };
}
function fieldStats() { const lv = fieldLv(), F = S.field; return listBox([[FIELD_NAME, FIELD_RANK[lv - 1]], ['人口', Math.floor(F.pop).toLocaleString('ja-JP') + '人'], ['つぎの段階', lv < FIELD_LV.length ? FIELD_LV[lv].toLocaleString('ja-JP') + '人' : 'いちばん上'], ['毎週入るお金', bigYen(landRent())]]); }

// 役場：土地の一覧
function fieldHall() {
  const opts = fieldLots().map(b => ({ label: b.spotName, note: lotNote(b), on: () => lotCard(b) }));
  sheet(FIELD_NAME + '役場', '土地を買って建てると、人が引っこしてきます。建物はふやすほど、大きくするほど、にぎやかになります。', [{ label: '建物を引っこしする', note: lotIn() || '空き地へ動かす・2つを入れかえる', main: 1, off: !!lotIn() || !fieldLots().some(b => lotTitle(b) && !lotBusy(b.id)), on: () => lotMove() }].concat(opts, { label: '外に出る', on: closeSheet }), mapAnd(fieldMap({ pick: fieldLots(), on: lotCard }), fieldStats()));
}
function lotNote(b) { const f = landFirm(b.id), l = S.field.lots[b.id], w = S.field.build[b.id]; return f ? f.name + (f.site ? '\n工事中 あと' + Math.max(1, f.site.d - S.day) + '日' : ' 本社') : w ? (w.name || LAND[w.k].name) + '\n工事中 あと' + Math.max(1, w.d - S.day) + '日' : l ? ownName(b) + '\n' + (l.t + 1) + '/' + (UP_MAX + 1) + '段階' + (l.o ? '・前の主人公の建物' : '') : '空いている'; }
function lotCard(b) {
  const l = S.field.lots[b.id], w = S.field.build[b.id], f = landFirm(b.id), out = () => { setFree('役場', fieldHall); }, back = { label: '土地の一覧を見る', on: fieldHall };
  if (f || w) { sheet(b.spotName, f && !f.site ? '「' + f.name + '」の本社があります。' : 'いま工事をしています。', [...(f && f !== S.biz && inGroup(coByFirm(f)) ? [{ label: '「' + f.name + '」を見る', main: 1, on: () => groupCard(coByFirm(f)) }] : []), ...(f && !f.site ? [moveOpt(b.id)] : []), back, { label: 'とじる', main: f && f !== S.biz && inGroup(coByFirm(f)) ? 0 : 1, on: closeSheet }], listBox([['建物', f ? f.name + ' 本社' : w.name || LAND[w.k].name], ['完成', (f ? f.site : w) ? 'あと' + Math.max(1, (f ? f.site : w).d - S.day) + '日' : 'できている']])); return out(); }
  const row = (k, t) => { const c = landPrice(k, t), no = LAND[k].need > fieldLv() ? '「' + FIELD_RANK[LAND[k].need - 1] + '」になったら' : ''; return { label: t ? 'もっと大きくする' : LAND[k].name, note: no || bigYen(c) + (venCut('house', 0.8) < 1 ? '（2割引き）' : '') + '・' + landDays(k, t) + '日\n' + (t ? '人がもっとふえる' : LAND[k].say), main: !!t, off: !!no || S.money < c, on: () => sure(t ? '「' + LAND[k].name + '」を大きくする？' : '「' + LAND[k].name + '」を建てる？', b.spotName + '\n自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(c) + ' を使います。\n' + landDays(k, t) + '日後に完成します。', '建てる', () => buildLand(b, k, t)) }; };
  if (l && LAND[l.k].co) { const v = S.biz && venOf(S.biz).find(x => x.lot === b.id); sheet(b.spotName, '会社のお店「' + ownName(b) + '」が建っています。', (v ? [{ label: 'お店の経営を見る', main: 1, on: () => venCard(v) }] : []).concat(moveOpt(b.id), back, { label: 'とじる', on: closeSheet }), listBox([['お店', LAND[l.k].name], ['大きさ', (l.t + 1) + ' / ' + (UP_MAX + 1)]])); return out(); }
  if (l) sheet(b.spotName, '「' + ownName(b) + '」が建っています。', (l.t < UP_MAX ? [row(l.k, l.t + 1)] : []).concat(l.o ? { label: '前の主人公から買いとる', note: bigYen(l.o) + (l.k === 'villa' ? '\n自分のものになる' : '\n家賃がぜんぶ自分に入る'), off: S.money < l.o, on: () => sure('「' + ownName(b) + '」を買いとる？', '自分のお金 ' + bigYen(S.money) + ' から、' + bigYen(l.o) + ' を使います。', '買いとる', () => { pay(l.o); l.o = 0; S.log.push('「' + ownName(b) + '」を買いとった'); addMood(10); updateHud(); toast('「' + ownName(b) + '」が、自分のものになった'); lotCard(b); }) } : [], moveOpt(b.id), breakOpt(b), back, { label: 'とじる', on: closeSheet }), listBox([['大きさ', (l.t + 1) + ' / ' + (UP_MAX + 1)], ['つかったお金', bigYen(l.v)], ...(l.o ? [['自分の持ち分', Math.floor(lotMine(l) * 100) + '%\nのこりは、前の主人公のもの']] : []), ...(l.k === 'villa' ? [] : [['毎週入るお金', bigYen(Math.round(myRent(l)))]]), ['ふえた人口', '約' + Math.round(LAND[l.k].pop * Math.pow(l.t + 1, 1.6)).toLocaleString('ja-JP') + '人']]));
  else sheet(b.spotName, '広い空き地です。何を建てよう？\n自分のお金：' + bigYen(S.money), [{ head: '自分のための建物' }].concat(Object.keys(LAND).filter(k => LAND[k].mine).map(k => row(k, 0)), { head: 'のどか野のための建物' }, Object.keys(LAND).filter(k => !LAND[k].mine && !LAND[k].co).map(k => row(k, 0)),S.biz && !S.biz.own && !S.biz.site ? { label: S.biz.name + 'の自社ビル', note: '会社のお金で建てる', on: () => bizLand(b.id) } : [], S.biz && builders(S.biz).some(c => !firmOf(c).own && !firmOf(c).site) ? { label: 'グループの会社の自社ビル', note: '会社のお金で建てる', on: () => coOfficeList(b.id) } : [], back, { label: 'とじる', on: closeSheet }));
  out();
}
function buildLand(b, k, t) {
  pay(landPrice(k, t)); S.field.build[b.id] = { k, t, d: S.day + landDays(k, t) }; S.log.push(FIELD_NAME + 'で「' + LAND[k].name + '」の工事をはじめた'); addMood(8); updateHud(); showField();
  sheet('工事がはじまりました！', '「' + LAND[k].name + '」は、' + landDays(k, t) + '日後にできあがります。', [{ label: 'ほかの土地も見る', on: fieldHall }, { label: 'たのしみ！', main: 1, on: closeSheet }]); passBy();
}
function fieldNews() {
  S.field.said = 1;
  return sheet('となりの地域から、お便り', '「' + FIELD_NAME + '」は、駅と商店と役場、それに農家が3軒だけの、しずかな村。\n\n広い土地がたくさん空いています。お店や住まいを建てたり、自分の会社の本社を建てたりして、にぎやかな町に育ててみませんか？\n\n駅から電車で行けます。', [{ label: 'こんど行ってみよう', main: 1, on: closeSheet }]);
}

// ---- 手放した会社は、町に残る。人がふえつづけ、つぎの主人公の就職先にもなる ----
const BASE_CO = COMPANIES.length, BASE_NAMES = COMPANIES.map(c => c.name), BASE_MEN = COMPANIES.map(c => c.people), coByFirm = f => COMPANIES[BASE_CO + S.firms.indexOf(f)];
const toFirm = (b, by) => ({ gid: b.gid, cash: b.cash, keep: { f: b.f, sal: b.sal, pays: b.pays, cus: b.cus, ven: b.ven, sell: b.sell, won: b.won, ipo: b.ipo, auto: b.auto, paid: b.paid || 0, free: b.free || 0, bld: b.bld, gid: b.gid }, name: b.name, kind: b.kind, n: b.n, days: b.days, flex: b.flex, wage: wageY(b), own: b.own || 0, off: b.off, lot: lotOf(b), born: b.born, bld: b.own ? null : siteId(b), site: b.site || null, gen: S.gen, by });
function syncFirms() {
  CITY.concat(FIELD).forEach(x => { if (x.co) x.co = x.co.filter(c => !c.firm); }); COMPANIES.length = BASE_CO; COMPANIES.forEach((c, i) => { c.name = S.coName[i] || BASE_NAMES[i]; c.people = BASE_MEN[i] + Object.values((S.aid[i] || {}).hire || {}).reduce((a, n) => a + n, 0); });      // 買った会社は、名前を変えられる
  S.firms.forEach((b, i) => {
    const m = b.n + 1, k = BIZ_KIND[b.kind], bld = byId(b.own ? b.lot : b.bld), style = 'firm' + i; STYLE[style] = { name: styleName(b), days: b.days, flex: b.flex };
    const c = COMPANIES[BASE_CO + i] = { id: BASE_CO + i, firm: 1, name: b.name, type: b.kind, people: m, pay: b.wage, busy: 3, grow: 4, stable: m < 30 ? 1 : m < 100 ? 2 : m < 1000 ? 3 : m < 3000 ? 4 : 5, need: m < 30 ? 0 : m < 100 ? 120 : m < 1000 ? 350 : 650, catchy: (b.by === '初代さん' ? '' : b.gen + '代目の') + b.by + 'が作った会社。', flow: k.flow, phase: 'all', wage: 'fixed', mix: { order: 1, talk: 1, bug: 1, server: 1 }, style, home: m >= 100 ? 10000 : 0, bonus: m >= 300 ? 6 : m >= 30 ? 3 : 0, bld, floor: b.own ? ownFloors(b) : bld.rooms + 3 + i };
    bld.co.push(c);
  });
}
