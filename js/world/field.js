// いなか「のどか野」：広い土地に、駅と商店と役場と農家が3軒だけ。土地を買って建てると人がふえ、家がならび、道がよくなっていく
// S.field = { pop: 人口, lots: { 土地: { k: 種類, t: 大きさ0〜4, v: つかったお金 } }, build: { 土地: { k, t, d: 完成する日 } }, said }
const FIELD_W = 44, FIELD_H = 40, FIELD_NAME = 'のどか野', FIELD_ROAD_X = [12, 30], FIELD_ROAD_Y = [12, 26];
const FIELD_LV = [0, 120, 300, 700, 1600, 4000, 10000, 30000], FIELD_RANK = ['さびしい村', '小さな村', 'にぎやかな村', '小さな町', 'にぎやかな町', '大きな町', '市', '大きな市'];
const FIELD_LOTS = [['v1', '西の丘の土地', 3, 6], ['v2', '駅前の土地', 22, 6], ['v3', '東の丘の土地', 35, 6], ['v4', '商店のとなりの土地', 23, 19], ['v5', '東通りの土地', 35, 19], ['v6', '西の田んぼの土地', 3, 32], ['v7', '南のまんなかの土地', 15, 32], ['v8', '南通りの土地', 23, 32], ['v9', '東の田んぼの土地', 35, 32]];
const FIELD_HOMES = [[15, 15], [23, 1], [19, 15], [33, 14], [6, 14], [27, 1], [27, 15], [38, 14], [5, 1], [34, 1], [23, 15], [9, 14]];     // 人口がふえると建つ家
const FIELD = [
  { id: 'fstation', name: 'のどか野駅', x: 15, y: 1, w: 6, h: 3, kind: 'hall', tall: 1.7, roof: '#5a7a4a', verb: '駅に入る' },
  { id: 'fsuper', name: 'よろず屋 ひので商店', x: 15, y: 19, w: 5, h: 4, kind: 'shop', tall: 1.9, roof: '#b0603a', open: [7, 20] },
  { id: 'foffice', name: 'のどか野役場', x: 3, y: 19, w: 5, h: 3, kind: 'hall', tall: 1.7, roof: '#5f7f6b', open: [8, 20], verb: '役場に入る' },
  { id: 'f1', x: 1, y: 1, roof: '#7a5a48' }, { id: 'f2', x: 39, y: 1, roof: '#6d5a50' }, { id: 'f3', x: 1, y: 14, roof: '#5b6a58' },
].concat(FIELD_HOMES.map(([x, y], i) => ({ id: 'n' + i, x, y, home: i, roof: ['#5b87a8', '#c98a3f', '#6a9a6d', '#c66a4a'][i % 4] })), FIELD_LOTS.map(([id, spot, x, y]) => ({ id, x, y, w: 6, h: 4, kind: 'lot', tall: 0.05, spotName: spot, name: spot, land: 1, roof: '#6d8494', verb: '土地を見る', co: [] })))
  .map(b => Object.assign({ w: 3, h: 3, kind: 'house', name: '農家', wall: '#f1ebdc', lv: 1, tall: 1.45, verb: '店に入る' }, b)).map(b => Object.assign(b, { sign: b.name, tall0: b.tall }));
const fieldLv = () => levelOf(S.field.pop, FIELD_LV) + 1, fieldLots = () => FIELD.filter(b => b.land), zoneOf = b => b.land ? 'field' : 'city';
// 木：建物・土地・道・入口をさけて、ばらばらに植える
const FIELD_TREES = []; for (let y = 0; y < FIELD_H - 1; y++) for (let x = 0; x < FIELD_W; x++) if (rnd(x * 3, y * 5) > 0.86 && !(x > 16 && x < 20 && y < 12) && !FIELD_ROAD_X.some(r => x >= r - 1 && x <= r + 2) && !FIELD_ROAD_Y.some(r => y >= r - 1 && y <= r + 2) && !FIELD.some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 1)) FIELD_TREES.push([x, y]);
const fieldLamps = () => fieldLv() < 2 ? [] : [[11, 11], [32, 11], [11, 25], [32, 25], [21, 5], [14, 24], [22, 24], [29, 11]].concat(fieldLv() < 4 ? [] : [[5, 11], [20, 11], [38, 11], [5, 25], [38, 25], [20, 37], [11, 37], [32, 37]]);

// セーブの中身から、いなかの建物の姿を作りなおす
function syncField() {
  const F = S.field, lv = fieldLv(), grow = Math.max(0, Math.min(UP_MAX, lv - 3)), wall = ['#f4f1ea', '#ece6d8', '#e9ecef'];
  FIELD.forEach((b, i) => {
    if (b.land) {
      const l = F.lots[b.id], w = F.build[b.id], hq = landFirm(b.id); b.work = !!w; b.up = 0; b.glass = 0; delete SHOPS[b.id]; ACTS[b.id] = lotCard; b.verb = '土地を見る';
      if (hq) { const o = hq.own; Object.assign(b, { kind: o ? 'tower' : 'lot', tall: o ? 0.9 + ownFloors(hq) * 0.95 : 0.05, tall0: 2, name: hq.name + ' 本社', wall: '#e8eef4', roof: '#1f66c1', glass: 1, work: !!hq.site, verb: 'ビルに入る' }); if (o) ACTS[b.id] = enterBuilding; }
      else if (l) { const k = LAND[l.k]; Object.assign(b, { kind: k.kind, tall0: k.tall, up: l.t, tall: k.tall + UP_TALL[k.kind][l.t] * (k.kind === 'tower' ? 2.4 : 1), name: l.name || k.name, glass: k.glass || 0, wall: wall[i % 3], roof: k.roof, verb: k.items || k.mine ? '入る' : '建物を見る' }); if (k.mine) ACTS[b.id] = enterOwn; if (l.k === 'villa') Object.assign(b, { up: Math.min(1, l.t), tall: k.tall + (l.t ? 0.9 : 0), wall: '#e6d3ae' }); if (k.items) { SHOPS[b.id] = { lead: k.lead, items: k.items }; delete ACTS[b.id]; } }
      else Object.assign(b, { kind: 'lot', tall0: 0.05, tall: w ? 2 : 0.05, name: b.spotName });
      b.sign = b.name; return;
    }
    if (b.home != null) { b.lv = F.pop >= 90 * Math.pow(1.5, b.home) ? 1 : 1e9; b.name = '新しい家'; }
    b.up = b.kind === 'house' ? (lv >= 8 ? 3 : lv >= 7 ? 2 : lv >= 5 ? 1 : 0) : grow; b.tall = b.tall0 + UP_TALL[b.kind][b.up];
  });
}

function paintField(c, l) {
  const lv = fieldLv(); c.fillStyle = '#9fca58'; c.fillRect(0, 0, FIELD_W, FIELD_H);
  for (let y = 0; y < FIELD_H; y++) for (let x = 0; x < FIELD_W; x++) { const r = rnd(x, y); if (r < 0.4) { c.strokeStyle = '#7fb23f'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + r, y + 0.7); c.lineTo(x + r + 0.08, y + 0.45); c.lineTo(x + r + 0.16, y + 0.7); c.stroke(); } else if (r > 0.92) { c.fillStyle = r > 0.96 ? '#fff6d8' : '#f3c94e'; c.beginPath(); c.arc(x + 0.5, y + 0.5, 0.08, 0, 7); c.fill(); } }
  // 家がまだ建っていない所は畑、南のはしは田んぼ
  FIELD.filter(b => b.home != null && !built(b)).forEach((b, i) => { rr(c, b.x - 0.3, b.y - 0.2, b.w + 0.6, b.h + 0.4, 0.15, '#a9825a'); for (let k = 0; k < 5; k++) { c.fillStyle = '#8f6b47'; c.fillRect(b.x - 0.2, b.y + k * 0.68, b.w + 0.4, 0.14); for (let j = 0; j < 7; j++) { c.fillStyle = ['#5fa63a', '#7cbf45', '#4f9440'][(i + k) % 3]; c.beginPath(); c.arc(b.x + 0.05 + j * 0.48, b.y + 0.32 + k * 0.68, 0.17, 0, 7); c.fill(); } } });
  [[1, 9], [15, 14], [33, 10]].forEach(([x, w]) => { rr(c, x, 37.4, w, 2.4, 0.1, '#8a7a55'); rr(c, x + 0.12, 37.52, w - 0.24, 2.2, 0.05, '#86b8c4'); c.fillStyle = '#6fae3c'; for (let a = 0.35; a < w - 0.2; a += 0.38) for (let b = 0.3; b < 2.1; b += 0.36) c.fillRect(x + a, 37.5 + b, 0.1, 0.2); });
  if (lv >= 3) paintRoads(c, FIELD_ROAD_X, FIELD_ROAD_Y, FIELD_W, FIELD_H);
  else { [[2.3, '#c9ae7c'], [1.7, '#d8c08f']].forEach(([w, k]) => { c.fillStyle = k; FIELD_ROAD_X.forEach(x => c.fillRect(x + 1 - w / 2, 0, w, FIELD_H)); FIELD_ROAD_Y.forEach(y => c.fillRect(0, y + 1 - w / 2, FIELD_W, w)); }); c.fillStyle = '#b9d56b'; FIELD_ROAD_X.forEach(x => { for (let y = 0; y < FIELD_H; y += 1.1) c.fillRect(x + 0.93, y, 0.14, 0.7); }); FIELD_ROAD_Y.forEach(y => { for (let x = 0; x < FIELD_W; x += 1.1) c.fillRect(x, y + 0.93, 0.7, 0.14); }); }
  c.fillStyle = lv >= 3 ? '#dcdfe1' : '#d8c08f'; c.fillRect(17.4, 4, 1.8, 8);
  FIELD.filter(b => b.kind === 'lot').forEach(b => { c.fillStyle = '#c3b27a'; c.strokeStyle = '#fff'; c.lineWidth = 0.09; c.setLineDash([0.35, 0.25]); c.beginPath(); c.roundRect(b.x + 0.15, b.y + 0.15, b.w - 0.3, b.h - 0.3, 0.2); c.fill(); c.stroke(); c.setLineDash([]); });
  paintFeet(c, l, FIELD.filter(b => b.kind !== 'lot' && built(b)), fieldLamps());
}
function makeFieldMesh(uv) {
  const m = new Mesh(), f = new Mesh(), wood = [0.52, 0.35, 0.23];
  FIELD.filter(built).forEach(b => {
    if (b.kind !== 'lot') { addBuilding(m, b, uv); if (S.field.lots[b.id] && S.field.lots[b.id].k === 'villa') villaMesh(m, b); return addGrown(m, b); }
    if (b.work) return addGrown(m, Object.assign({}, b, { tall: 2 }));
    const x = b.x + b.w / 2, z = b.y + b.h - 0.5; [-0.6, 0.6].forEach(o => m.box(x + o - 0.05, 0, z - 0.05, x + o + 0.05, 0.95, z + 0.05, wood)); m.box(x - 0.85, 0.45, z + 0.05, x + 0.85, 1.05, z + 0.12, [1, 0.97, 0.9]); [0.62, 0.82].forEach(y => m.box(x - 0.6, y, z + 0.12, x + 0.6, y + 0.07, z + 0.13, [0.79, 0.31, 0.17]));
  });
  FIELD_TREES.forEach(([x, y], i) => addTree(m, x + 0.5, y + 0.5, i * 5 + 2, i % 7 === 0)); addLamps(m, fieldLamps());
  [[9.4, 34.5], [10.2, 35.6], [41.8, 31], [31, 3.2]].forEach(([x, z]) => m.ball(x, 0.35, z, 0.55, 0.42, 0.42, [0.9, 0.76, 0.4], 9, 6));       // わらの山
  // 1本だけの線路と、小さなホーム
  f.box(-60, -0.05, -3.3, FIELD_W + 70, 0.06, -1.5, [0.62, 0.56, 0.47]); for (let x = -40; x < FIELD_W + 40; x += 0.8) f.box(x, 0.06, -3.1, x + 0.22, 0.1, -1.7, [0.45, 0.33, 0.24]); [-2.85, -1.98].forEach(z => f.box(-60, 0.1, z, FIELD_W + 70, 0.17, z + 0.06, [0.7, 0.68, 0.66]));
  m.box(14, 0, -1.4, 31, 0.32, -0.4, [0.8, 0.78, 0.74]); m.box(14, 0.32, -1.4, 31, 0.33, -1.25, [0.95, 0.8, 0.3]);
  return { m, f };
}
// まわりは田んぼと林と山だけなので、町よりずっと軽い
function fieldOuter(m, f, flat, uv) {
  flat(-900, -900, 900, 900, -0.06, LAWN); const dirt = [0.8, 0.71, 0.53], inside = (x0, z0, x1, z1) => x1 > -2 && x0 < FIELD_W + 1 && z1 > -4 && z0 < FIELD_H + 0.5;
  [[-70, 0], [FIELD_W, 120]].forEach(([a, b]) => FIELD_ROAD_Y.forEach(z => flat(a, z + 0.1, b, z + 1.9, -0.03, dirt))); FIELD_ROAD_X.forEach(x => { flat(x + 0.1, FIELD_H, x + 1.9, 90, -0.03, dirt); flat(x + 0.1, -60, x + 1.9, 0, -0.03, dirt); });
  const COL = [[0.55, 0.77, 0.8], [0.62, 0.8, 0.35], [0.86, 0.79, 0.42], [0.5, 0.71, 0.3], [0.66, 0.51, 0.36]]; let s = 0;
  for (let i = -5; i < 11; i++) for (let j = -4; j < 8; j++) { const x = i * 9 - 5, z = j * 14 - 0.5; for (let k = 0; k < 2; k++) { ++s; const z0 = z + 1 + k * 5.6; if (inside(x, z0, x + 8.2, z0 + 5)) continue; const r = rnd(s, 3); if (r < 0.72) flat(x, z0, x + 8.2, z0 + 5, -0.035, COL[Math.floor(rnd(s, 5) * 5)]); else if (r < 0.8) { addHome(m, uv, x + 1.5, z0 + 1.2, 3, 2.3, s); addTree(m, x + 6, z0 + 2, s, true, false, true); } else for (let q = 0; q < 4; q++) addTree(m, x + 1 + rnd(s, q) * 6, z0 + 0.6 + rnd(s, q + 9) * 4, s + q, true, false, true); } }
  for (let i = 0; i < 170; i++) { const a = i / 170 * 6.283, r = 72 + rnd(i, 8) * 24; addTree(m, 22 + Math.cos(a) * r, 20 + Math.sin(a) * r, i, true, false, true); }
}
// いなかを歩く人。人口がふえると、歩く人もふえる
const FIELD_LOOKS = ['#7a8f4a', '#5f7f9a', '#a0705a', '#6a5a80', '#c98a3f', '#4f7a68'].map((c, i) => ({ mob: 1, name: 'のどか野の人', job: 'のどか野でくらす人', c, hair: ['#b9b4ae', '#4a3026', '#2b2623'][i % 3] }));
const FIELD_SAY = [['静かでしょう。夜は星がよく見えるんだよ。', '電車は、のんびり待つものさ。', '若い人が来てくれると、うれしいねえ。'], ['新しい家がふえてきたね。', '灯りがともる家がふえると、ほっとするよ。', '買い物が、前より楽しくなったなあ。'], ['ここが村だったころを、知ってるかい？', '毎週、どこかで工事をしてるね。', '子どもの声がにぎやかになったよ。']];
const fieldCrowd = () => Math.min(24, 3 + fieldLv() * 3);
function fieldTrip(n) { const l = FIELD.filter(b => built(b) && b.kind !== 'lot'), a = pick(l), b = pick(l.filter(x => x !== a)), p = doorOf(a), q = doorOf(b); n.x = p.x; n.y = p.y; n.inside = false; n.p.lines = FIELD_SAY[fieldLv() < 3 ? 0 : fieldLv() < 6 ? 1 : 2]; walkTo(n, q.x, q.y); }
