// のどか野の土地：地図で見る・建物を引っこしする（空き地へ動かす、または2つを入れかえる）・とりこわす
const FMAP_K = 16, FMAP_Y = 0.72, LOT_CARRY = [6e6, 12e6, 3e7], HQ_FAR = 5e7;
// o = { pick: えらべる土地, on: さわったとき, sel: えらんでいる土地, note }
function fieldMap(o) {
  const box = el('div', 'tmap'), cvs = document.createElement('canvas'), W = FIELD_W * FMAP_K, H = Math.round(FIELD_H * FMAP_K * FMAP_Y), c = cvs.getContext('2d'), X = x => x * FMAP_K, Y = y => y * FMAP_K * FMAP_Y, pick = o.pick || []; cvs.width = W; cvs.height = H;
  c.fillStyle = '#d7ebbd'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; FIELD_ROAD_X.forEach(x => c.fillRect(X(x), 0, X(2), H)); FIELD_ROAD_Y.forEach(y => c.fillRect(0, Y(y), W, Y(2)));
  c.strokeStyle = '#8fc6e6'; c.lineWidth = X(2); c.beginPath(); for (let y = 0; y <= FIELD_H; y++) c.lineTo(X(brookX(y)), Y(y)); c.stroke(); c.fillStyle = '#d9b98c'; FIELD_ROAD_Y.forEach(y => c.fillRect(X(31.2), Y(y), X(3.8), Y(2)));
  RICE.forEach(([x, y, w, h]) => rr(c, X(x), Y(y), X(w), Y(h), 4, '#a9dbd2')); c.fillStyle = '#5b9a3c'; c.beginPath(); c.arc(X(BIG_TREE[0]), Y(BIG_TREE[1]), X(1.4), 0, 7); c.fill();
  FIELD.filter(b => !b.land && built(b)).forEach(b => { rr(c, X(b.x) + 2, Y(b.y) + 2, X(b.w) - 4, Y(b.h) - 4, 6, '#b4bfc9'); if (b.kind !== 'house') label(c, b.id === 'fstation' ? '駅' : b.id === 'fsuper' ? '商店' : '役場', X(b.x + b.w / 2), Y(b.y + b.h / 2) + 1, X(b.w) - 8, 19, '#fff'); });
  fieldLots().forEach(b => {
    const x = X(b.x) + 2, y = Y(b.y) + 2, w = X(b.w) - 4, h = Y(b.h) - 4, on = pick.includes(b), sel = o.sel === b.id, t = lotTitle(b);
    if (sel) rr(c, x - 5, y - 5, w + 10, h + 10, 11, '#fff'); rr(c, x, y, w, h, 7, sel ? '#d9782a' : on ? '#1f66c1' : t ? '#7f93a6' : '#c3b27a'); label(c, t ? t.length > 6 ? t.slice(0, 5) + '…' : t : '空き地', x + w / 2, y + h / 2 + 1, w - 6, 19, '#fff');
  });
  cvs.setAttribute('role', 'img'); cvs.setAttribute('aria-label', o.note || FIELD_NAME + 'の地図');
  if (o.on) { cvs.classList.add('tap'); cvs.onclick = e => { const r = cvs.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * FIELD_W, y = (e.clientY - r.top) / r.height * FIELD_H, n = fieldLots().map(b => ({ b, d: Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) })).sort((p, q) => p.d - q.d)[0]; if (n.d < 1.5 && pick.includes(n.b)) o.on(n.b); else toast('青い土地をさわってください'); }; }
  if (o.note) box.append(el('p', 'mnote', o.note)); box.append(cvs); return box;
}
const lotBusy = id => { const f = landFirm(id); return !!S.field.build[id] || !!(f && f.site); };
const lotTitle = b => { const f = landFirm(b.id), l = S.field.lots[b.id], w = S.field.build[b.id]; return f ? f.name : l ? ownName(b) : w ? w.name || LAND[w.k].name : ''; };
// 動かすお金。いまの会社の本社とお店は会社から、ほかは自分のお金から
function lotCarry(id) { const f = landFirm(id), l = S.field.lots[id], k = l && LAND[l.k].kind; return !f && !l ? 0 : Math.round(LOT_CARRY[f || k === 'tower' ? 2 : k === 'shop' || k === 'house' ? 0 : 1] * venCut('haul', 0.5)); }
const lotByCo = id => { const f = landFirm(id), l = S.field.lots[id]; return !!S.biz && (f === S.biz || !!f && inGroup(coByFirm(f)) || !!l && !!LAND[l.k].co && (S.biz.ven || []).some(v => v.lot === id)); };
const allVens = () => (S.biz ? S.biz.ven || [] : []).concat(S.firms.flatMap(f => f.keep && f.keep.ven || []));
function swapLots(a, b) {
  const F = S.field, flip = x => x === a ? b : x === b ? a : x; [F.lots, F.build].forEach(M => { const p = M[a], q = M[b]; delete M[a]; delete M[b]; if (p) M[b] = p; if (q) M[a] = q; });
  (S.biz ? [S.biz] : []).concat(S.firms).forEach(f => { if (f.lot && f.lot !== 'cown') f.lot = flip(f.lot); }); allVens().forEach(v => { if (v.lot) v.lot = flip(v.lot); });
  syncBiz(); showField();
}
// お店の中にいるあいだは、その建物を動かしたり、なくしたりできない
const lotIn = () => shopIn && shopIn.land ? 'お店を出てから' : '';
const moveOpt = (id, name) => ({ label: name || '建物を引っこしする', note: lotIn() || bigYen(lotCarry(id)) + 'から', off: !!lotIn(), on: () => lotMove(id) });
// id がなければ、動かす建物をえらぶところから
function lotMove(id) {
  const lots = fieldLots(), up = () => { setFree('土地の一覧', fieldHall); };
  if (!id) { const l = lots.filter(b => lotTitle(b) && !lotBusy(b.id)); sheet('どの建物を動かす？（1/2）', l.length ? '' : '動かせる建物が、まだありません。', [{ label: 'もどる', on: fieldHall }], fieldMap({ pick: l, on: b => lotMove(b.id), note: '青い建物をさわってください。工事中の土地は動かせません。' })); return up(); }
  const b = byId(id), to = lots.filter(x => x !== b && !lotBusy(x.id)); if (!lotTitle(b) || lotBusy(id)) return fieldHall();
  sheet('どこへ動かす？（2/2）', '', [{ label: 'ほかの建物にする', on: () => lotMove() }], fieldMap({ pick: to, sel: id, on: x => lotMoveAsk(b, x), note: '「' + lotTitle(b) + '」（' + bigYen(lotCarry(id)) + '）の行き先をさわってください。建物がある所なら、入れかわります。' })); up();
}
function lotMoveAsk(a, b) {
  let me = 0, co = 0; [a.id, b.id].forEach(id => { if (lotByCo(id)) co += lotCarry(id); else me += lotCarry(id); }); const no = S.money < me ? '自分のお金がたりない' : co && S.biz.cash < co ? '会社のお金がたりない' : '', two = lotTitle(b);
  sheet(two ? '2つを入れかえる？' : 'ここへ動かす？', '「' + lotTitle(a) + '」を「' + b.spotName + '」へ' + (two ? '、\n「' + two + '」を「' + a.spotName + '」へ' : '') + '動かします。大きさや中身は、そのままです。', [{ label: '動かす', note: no, main: 1, off: !!no, on: () => {
    const n = lotTitle(a); if (me) pay(me); if (co) { S.biz.cash -= co; S.biz.cur.o += co; } S.t += 60; if (lotByCo(a.id) || lotByCo(b.id)) S.carAt = 'home'; swapLots(a.id, b.id); addMood(6); S.log.push(FIELD_NAME + 'の「' + n + '」を、「' + b.spotName + '」へ動かした'); updateHud();
    sheet('引っこし完了！', '「' + n + '」が、「' + b.spotName + '」に移りました。', [{ label: 'ほかの建物も動かす', on: () => lotMove() }, { label: 'わかった', main: 1, on: closeSheet }], fieldMap({ sel: b.id })); passBy();
  } }, { label: 'やめておく', on: () => lotMove(a.id) }], listBox([...(me ? [['自分のお金', bigYen(S.money) + ' → ' + bigYen(S.money - me)]] : []), ...(co ? [['会社のお金', bigYen(S.biz.cash) + ' → ' + bigYen(S.biz.cash - co)]] : []), ['時間', '1時間'], ...(venCut('haul', 0.5) < 1 ? [['引っこし工事の事業', '半額になっている']] : [])])); setFree('土地の一覧', fieldHall);
}
const BREAK_COST = 3e6;
const breakOpt = b => ({ label: 'とりこわして空き地にする', note: lotIn() || (S.field.lots[b.id].o ? '先に、前の主人公から買いとる' : bigYen(BREAK_COST)), off: !!lotIn() || !!S.field.lots[b.id].o || S.money < BREAK_COST, on: () => sure('「' + ownName(b) + '」をとりこわす？', '自分のお金から ' + bigYen(BREAK_COST) + ' を使います。\n建てたときのお金（' + bigYen(S.field.lots[b.id].v) + '）は、もどりません。もとにはもどせません。', 'とりこわす', () => { const n = ownName(b); pay(BREAK_COST); delete S.field.lots[b.id]; S.log.push(FIELD_NAME + 'の「' + n + '」をとりこわした'); updateHud(); showField(); toast('空き地になった'); lotCard(b); }) });
// 自社ビルごと、オフィス街とのどか野のあいだも引っこせる
const hqCost = (from, to) => Math.round((from === 'cown' || to === 'cown' ? HQ_FAR : LOT_CARRY[2]) * venCut('haul', 0.5));
function hqMove(co) {
  const b = S.biz, h = co ? firmOf(coNew(co)) : b, end = () => co ? groupCard(co) : bizHome('co'), up = () => co ? coOffice(co) : bizOffice(), at = lotOf(h), l = (at !== 'cown' && !landFirm('cown') ? [byId('cown')] : []).concat(freeLots());
  sheet(co ? '「' + h.name + '」のビルを引っこしする' : '本社ビルを引っこしする', 'いまのビルを、そのまま運びます。広さも階の数も変わりません。\n会社のお金：' + bigYen(b.cash), l.map(x => { const c = hqCost(at, x.id), name = x.id === 'cown' ? 'オフィス街の広場' : FIELD_NAME + '\n' + x.spotName; return { label: name.replace('\n', '・'), note: bigYen(c), off: b.cash < c, on: () => sure('ビルを動かす？', '会社のお金から ' + bigYen(c) + ' を使います。' + (x.id === 'cown' ? '' : '\n会社へは、駅から電車で行きます。'), '動かす', () => { b.cash -= c; b.cur.o += c; h.lot = x.id; if (!co) S.carAt = 'home'; syncBiz(); showField(); S.log.push('「' + h.name + '」のビルを「' + name.replace('\n', '・') + '」へ動かした'); updateHud(); toast('ビルの引っこしが終わった！'); end(); }) }; }).concat({ label: 'もどる', on: up }), l.length ? null : el('p', 'gift', '空いている土地がありません。' + FIELD_NAME + '役場の「建物を引っこしする」なら、ほかの建物と入れかえられます。')); setFree('オフィス', up);
}
