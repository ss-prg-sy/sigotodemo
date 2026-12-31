// いなか「のどか野」：広い土地に、駅と商店と役場と農家が3軒だけ。土地を買って建てると人がふえ、家がならび、道がよくなっていく
// S.field = { pop: 人口, lots: { 土地: { k: 種類, t: 大きさ0〜4, v: つかったお金 } }, build: { 土地: { k, t, d: 完成する日 } }, said }
const FIELD_W = 44, FIELD_H = 40, FIELD_NAME = 'のどか野', FIELD_ROAD_X = [21], FIELD_ROAD_Y = [12, 26];
const FIELD_LV = [0, 120, 300, 700, 1600, 4000, 10000, 30000], FIELD_RANK = ['さびしい村', '小さな村', 'にぎやかな村', '小さな町', 'にぎやかな町', '大きな町', '市', '大きな市'];
const FIELD_LOTS = [['v1', '西の丘の土地', 2, 6], ['v2', '駅前の土地', 25, 6], ['v3', '東の丘の土地', 37, 6], ['v4', '商店の向かいの土地', 24, 20], ['v5', '水車の近くの土地', 37, 20], ['v6', '西の田んぼの土地', 2, 31], ['v7', '南のまんなかの土地', 13, 31], ['v8', '南通りの土地', 24, 31], ['v9', '東の田んぼの土地', 37, 31]];
const FIELD_HOMES = [[14, 15], [26, 1], [10, 15], [24, 15], [11, 7], [6, 15], [28, 15], [10, 1], [38, 15], [6, 1], [36, 1], [9, 31]];     // 人口がふえると建つ家
const FIELD = [
  { id: 'fstation', name: 'のどか野駅', x: 18, y: 1, w: 6, h: 3, kind: 'hall', tall: 1.7, roof: '#5a7a4a', verb: '駅に入る' },
  { id: 'fsuper', name: 'よろず屋 ひので商店', x: 15, y: 20, w: 5, h: 4, kind: 'shop', tall: 1.9, roof: '#b0603a', open: [7, 20] },
  { id: 'foffice', name: 'のどか野役場', x: 8, y: 21, w: 5, h: 3, kind: 'hall', tall: 1.7, roof: '#5f7f6b', open: [8, 20], verb: '役場に入る' },
  { id: 'f1', x: 1, y: 1, roof: '#7a5a48' }, { id: 'f2', x: 40, y: 1, roof: '#6d5a50' }, { id: 'f3', x: 1, y: 15, roof: '#5b6a58' },
].concat(FIELD_HOMES.map(([x, y], i) => ({ id: 'n' + i, x, y, home: i, roof: ['#5b87a8', '#c98a3f', '#6a9a6d', '#c66a4a'][i % 4] })), FIELD_LOTS.map(([id, spot, x, y]) => ({ id, x, y, w: 6, h: 4, kind: 'lot', tall: 0.05, spotName: spot, name: spot, land: 1, roof: '#6d8494', verb: '土地を見る', co: [] })))
  .map(b => Object.assign({ w: 3, h: 3, kind: 'house', name: '農家', wall: '#f1ebdc', lv: 1, tall: 1.45, verb: '店に入る' }, b)).map(b => Object.assign(b, { sign: b.name, tall0: b.tall }));
const fieldLv = () => levelOf(S.field.pop, FIELD_LV) + 1, fieldLots = () => FIELD.filter(b => b.land), zoneOf = b => b.land ? 'field' : 'city';
// 小川：北から南へ、ゆるく曲がって流れる（はばは2マス。橋は道の所だけ）/ 田んぼ [x, y, はば, おく行き] / 駅前の大きな木 / 水車小屋
const brookX = y => 33 + Math.sin(y * 0.35), brookAt = y => 32 + Math.round(Math.sin(y * 0.35)), onFieldRoad = (y, g = 0) => FIELD_ROAD_Y.some(r => y >= r - g && y <= r + 1 + g);
const RICE = [[1, 20, 6, 2.7], [1, 23, 6, 2.7], [1, 28.4, 9, 2.3], [10.4, 28.4, 10, 2.3], [23.5, 28.4, 7, 2.3], [36, 28.4, 6.6, 2.3]], BIG_TREE = [18.5, 8], MILL = [35, 16];
const inRice = (x, y) => RICE.some(([a, b, w, h]) => x + 1 > a && x < a + w && y + 1 > b && y < b + h);
// 歩けない所：小川・田んぼ・大きな木・水車小屋
const FIELD_WALL = [[18, 7], [18, 8], [35, 16], [36, 16], [35, 17], [36, 17]]; for (let y = 0; y < FIELD_H; y++) { if (!onFieldRoad(y)) FIELD_WALL.push([brookAt(y), y], [brookAt(y) + 1, y]); for (let x = 0; x < FIELD_W; x++) if (inRice(x, y)) FIELD_WALL.push([x, y]); }
// 木：小川ぞいは桜の並木（3つめの数字が1）。ほかは、建物・土地・道・入口をさけて、ばらばらに植える
const FIELD_TREES = [];
{
  const taken = new Set(FIELD_WALL.map(([x, y]) => y * 99 + x)), free = (x, y, g) => x >= 0 && x < FIELD_W && y < FIELD_H - 3 && !taken.has(y * 99 + x) && !(x > 19 && x < 24) && !onFieldRoad(y, 1) && !(x > 14 && x < 25 && y > 3 && y < 12) && !FIELD.some(b => x >= b.x - g && x < b.x + b.w + g && y >= b.y - g && y <= b.y + b.h + g);
  for (let y = 0; y < FIELD_H - 3; y++) [-1, 2].forEach((o, k) => { const x = brookAt(y) + o; if (y % 3 === k && free(x, y, 0)) FIELD_TREES.push([x, y, 1]); });
  for (let y = 0; y < FIELD_H - 3; y++) for (let x = 0; x < FIELD_W; x++) if (rnd(x * 3, y * 5) > 0.88 && (x < brookAt(y) - 1 || x > brookAt(y) + 2) && free(x, y, 1) && !inRice(x, y + 1)) FIELD_TREES.push([x, y]);
}
const fieldLamps = () => fieldLv() < 2 ? [] : [[17, 11], [24, 11], [20, 18], [20, 24], [23, 18], [13, 24], [30, 11], [30, 25]].concat(fieldLv() < 4 ? [] : [[5, 11], [10, 11], [36, 11], [5, 25], [36, 25], [20, 35], [23, 35], [9, 25]]);

// セーブの中身から、いなかの建物の姿を作りなおす
function syncField() {
  const F = S.field, lv = fieldLv(), grow = Math.max(0, Math.min(UP_MAX, lv - 3)), wall = ['#f4f1ea', '#ece6d8', '#e9ecef'];
  FIELD.forEach((b, i) => {
    if (b.land) {
      const l = F.lots[b.id], w = F.build[b.id], hq = landFirm(b.id); b.work = !!w; b.up = 0; b.glass = 0; delete SHOPS[b.id]; ACTS[b.id] = lotCard; b.verb = '土地を見る';
      if (hq) { const o = hq.own; Object.assign(b, { kind: o ? 'tower' : 'lot', tall: o ? 0.9 + ownFloors(hq) * 0.95 : 0.05, tall0: 2, name: hq.name + ' 本社', wall: '#e8eef4', roof: '#1f66c1', glass: 1, crown: o === GIANT, work: !!hq.site, verb: 'ビルに入る' }); if (o) ACTS[b.id] = enterBuilding; }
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
  for (let y = 0; y < FIELD_H; y++) for (let x = 0; x < FIELD_W; x++) { const r = rnd(x, y); if ((x + y) % 2) { c.fillStyle = 'rgba(120,175,80,.12)'; c.fillRect(x, y, 1, 1); } if (r < 0.4) { c.strokeStyle = '#7fb23f'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + r, y + 0.7); c.lineTo(x + r + 0.08, y + 0.45); c.lineTo(x + r + 0.16, y + 0.7); c.stroke(); } else if (r > 0.92) { c.fillStyle = r > 0.96 ? '#fff6d8' : '#f3c94e'; c.beginPath(); c.arc(x + 0.5, y + 0.5, 0.08, 0, 7); c.fill(); } }
  const brook = (w, k) => { c.strokeStyle = k; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let y = -1; y <= FIELD_H + 1; y += 0.25) c.lineTo(brookX(y), y); c.stroke(); };
  [[2.5, '#cfc39a'], [2.05, '#5fa3c4'], [1.5, '#78b9d6']].forEach(p => brook(...p)); c.setLineDash([0.8, 1.7]); brook(0.09, 'rgba(255,255,255,.75)'); c.setLineDash([]);
  // 田んぼ：水にうつる空と、ならんだ苗
  RICE.forEach(([x, y, w, h]) => { rr(c, x - 0.12, y - 0.12, w + 0.24, h + 0.24, 0.12, '#9b8a5c'); rr(c, x, y, w, h, 0.06, '#8fc3cf'); rr(c, x + 0.2, y + 0.15, w * 0.4, h * 0.25, 0.1, 'rgba(255,255,255,.28)'); c.fillStyle = '#63a637'; for (let a = 0.25; a < w - 0.1; a += 0.36) for (let b = 0.24; b < h - 0.2; b += 0.34) { c.fillRect(x + a, y + b, 0.07, 0.2); c.fillRect(x + a + 0.08, y + b + 0.04, 0.06, 0.16); } });
  // 家がまだ建っていない所は、野菜か菜の花の畑
  FIELD.filter(b => b.home != null && !built(b)).forEach(b => { const col = b.home % 3 === 1 ? ['#f6d64a', '#efc52e', '#fbe47a'] : ['#5fa63a', '#7cbf45', '#4f9440']; rr(c, b.x - 0.1, b.y + 0.1, b.w + 0.2, b.h, 0.15, '#a9825a'); for (let k = 0; k < 5; k++) { c.fillStyle = '#8f6b47'; c.fillRect(b.x, b.y + 0.25 + k * 0.58, b.w, 0.12); for (let j = 0; j < 7; j++) { c.fillStyle = col[(j + k) % 3]; c.beginPath(); c.arc(b.x + 0.15 + j * 0.44, b.y + 0.44 + k * 0.58, 0.17, 0, 7); c.fill(); } } });
  // 駅前の広場と、道（にぎやかになると舗装される）
  rr(c, 15.2, 4.2, 9.4, 7.7, 1.6, lv >= 3 ? '#dcdfe1' : '#dcc79b'); rr(c, BIG_TREE[0] - 1.9, BIG_TREE[1] - 1.9, 3.8, 3.8, 1.9, '#a8d164');
  if (lv >= 3) { paintRoads(c, FIELD_ROAD_X, FIELD_ROAD_Y, FIELD_W, FIELD_H); c.fillStyle = '#dcdfe1'; c.fillRect(20.7, 4, 2.6, 7.8); }
  else { [[2.3, '#c9ae7c'], [1.7, '#d8c08f']].forEach(([w, k]) => { c.fillStyle = k; FIELD_ROAD_X.forEach(x => c.fillRect(x + 1 - w / 2, 4, w, FIELD_H)); FIELD_ROAD_Y.forEach(y => c.fillRect(0, y + 1 - w / 2, FIELD_W, w)); }); c.fillStyle = '#b9d56b'; FIELD_ROAD_X.forEach(x => { for (let y = 12; y < FIELD_H; y += 1.1) c.fillRect(x + 0.93, y, 0.14, 0.7); }); FIELD_ROAD_Y.forEach(y => { for (let x = 0; x < FIELD_W; x += 1.1) c.fillRect(x, y + 0.93, 0.7, 0.14); }); }
  FIELD_ROAD_Y.forEach(y => { c.fillStyle = '#b98d5e'; c.fillRect(31.2, y - 0.15, 3.8, 2.3); c.fillStyle = '#a87b4e'; for (let x = 31.2; x < 35; x += 0.32) c.fillRect(x, y - 0.15, 0.05, 2.3); });       // 木の橋
  FIELD.filter(b => b.kind === 'lot').forEach(b => { c.fillStyle = '#c3b27a'; c.strokeStyle = '#fff'; c.lineWidth = 0.09; c.setLineDash([0.35, 0.25]); c.beginPath(); c.roundRect(b.x + 0.15, b.y + 0.15, b.w - 0.3, b.h - 0.3, 0.2); c.fill(); c.stroke(); c.setLineDash([]); });
  paintFeet(c, l, FIELD.filter(b => b.kind !== 'lot' && built(b)), fieldLamps());
}
// 駅前の大きな木・木の橋・水車小屋・小川の石・かかし・わらの山
function ruralMesh(m) {
  const wd = [0.55, 0.38, 0.25], gr = [[0.24, 0.52, 0.14], [0.36, 0.66, 0.18], [0.5, 0.78, 0.26]], [tx, tz] = BIG_TREE, [mx, mz] = MILL;
  m.tube(tx, 0, tz, 1.9, 0.34, 0.24, wd, 9); m.ball(tx, 2.5, tz, 1.5, 1.05, 1.4, gr[0], 11, 6); m.ball(tx, 3.4, tz + 0.1, 0.95, 0.7, 0.9, gr[2], 9, 5); for (let i = 0; i < 7; i++) { const a = i * 0.9; m.ball(tx + Math.cos(a) * 0.95, 2.6 + i % 2 * 0.3, tz + Math.sin(a) * 0.9, 0.75, 0.66, 0.75, gr[i % 2], 9, 5); }
  for (let i = 0; i < 8; i++) { const a = i * 0.785, x = tx + Math.cos(a) * 0.85, z = tz + Math.sin(a) * 0.85; m.box(x - 0.24, 0.22, z - 0.24, x + 0.24, 0.3, z + 0.24, [0.72, 0.51, 0.33]); m.box(x - 0.05, 0, z - 0.05, x + 0.05, 0.22, z + 0.05, wd); }
  FIELD_ROAD_Y.forEach(y => [y - 0.2, y + 2.08].forEach(z => { m.box(31.1, 0.42, z, 35.1, 0.5, z + 0.1, wd); [31.1, 32.4, 33.7, 35].forEach(x => m.box(x, 0, z, x + 0.12, 0.52, z + 0.1, wd)); }));
  m.box(mx + 0.2, 0, mz + 0.2, mx + 1.8, 1.3, mz + 1.8, [0.86, 0.77, 0.6]); m.roof(mx, mz, mx + 2, mz + 2, 1.3, 0.75, '#8a6a48', false, '#dcc59a'); m.box(mx + 0.7, 0, mz + 1.8, mx + 1.3, 0.85, mz + 1.84, [0.42, 0.28, 0.18]);
  const X = mx - 0.25, Y = 0.72, Z = mz + 1; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, s = Math.sin(a), k = Math.cos(a); m.box(X - 0.2, Y + s * 0.86 - 0.09, Z + k * 0.86 - 0.09, X + 0.2, Y + s * 0.86 + 0.09, Z + k * 0.86 + 0.09, wd); for (let j = 1; j < 5; j++) m.box(X - 0.05, Y + s * 0.18 * j - 0.03, Z + k * 0.18 * j - 0.03, X + 0.05, Y + s * 0.18 * j + 0.03, Z + k * 0.18 * j + 0.03, wd); }
  for (let y = 0; y < FIELD_H; y += 0.8) if (!onFieldRoad(y, 0.8)) [-1, 1].forEach((o, j) => { if (rnd(y * 7, j) > 0.45) m.ball(brookX(y) + o * 1.14, 0.04, y, 0.17 + rnd(y, j) * 0.1, 0.13, 0.17, [0.72, 0.71, 0.68], 6, 3); });
  [[4, 24.3], [15, 29.5]].forEach(([x, z]) => { m.box(x - 0.04, 0, z - 0.04, x + 0.04, 1.05, z + 0.04, wd); m.box(x - 0.45, 0.68, z - 0.03, x + 0.45, 0.76, z + 0.03, wd); m.box(x - 0.2, 0.42, z - 0.08, x + 0.2, 0.8, z + 0.08, [0.82, 0.36, 0.28]); m.ball(x, 1, z, 0.15, 0.15, 0.15, [0.97, 0.9, 0.78], 7, 5); m.tube(x, 1.08, z, 1.24, 0.26, 0.04, [0.9, 0.76, 0.4], 8); });
  [[11.3, 34.9], [12.2, 35.6], [31, 36], [35.6, 24]].forEach(([x, z]) => m.ball(x, 0.35, z, 0.55, 0.42, 0.42, [0.9, 0.76, 0.4], 9, 6));
}
function makeFieldMesh(uv) {
  const m = new Mesh(), f = new Mesh(), wood = [0.52, 0.35, 0.23];
  FIELD.filter(built).forEach(b => {
    if (b.kind !== 'lot') { addBuilding(m, b, uv); if (S.field.lots[b.id] && S.field.lots[b.id].k === 'villa') villaMesh(m, b); return addGrown(m, b); }
    if (b.work) return addGrown(m, Object.assign({}, b, { tall: 2 }));
    const x = b.x + b.w / 2, z = b.y + b.h - 0.5; [-0.6, 0.6].forEach(o => m.box(x + o - 0.05, 0, z - 0.05, x + o + 0.05, 0.95, z + 0.05, wood)); m.box(x - 0.85, 0.45, z + 0.05, x + 0.85, 1.05, z + 0.12, [1, 0.97, 0.9]); [0.62, 0.82].forEach(y => m.box(x - 0.6, y, z + 0.12, x + 0.6, y + 0.07, z + 0.13, [0.79, 0.31, 0.17]));
  });
  FIELD_TREES.forEach(([x, y, w], i) => addTree(m, x + 0.5, y + 0.5, i * 5 + 2, i % 7 === 0, w)); addLamps(m, fieldLamps());
  ruralMesh(m);
  // 1本だけの線路と、小さなホーム
  f.box(-60, -0.05, -3.3, FIELD_W + 70, 0.06, -1.5, [0.62, 0.56, 0.47]); for (let x = -40; x < FIELD_W + 40; x += 0.8) f.box(x, 0.06, -3.1, x + 0.22, 0.1, -1.7, [0.45, 0.33, 0.24]); [-2.85, -1.98].forEach(z => f.box(-60, 0.1, z, FIELD_W + 70, 0.17, z + 0.06, [0.7, 0.68, 0.66]));
  m.box(14, 0, -1.4, 31, 0.32, -0.4, [0.8, 0.78, 0.74]); m.box(14, 0.32, -1.4, 31, 0.33, -1.25, [0.95, 0.8, 0.3]);
  return { m, f };
}
// まわりは田んぼと林と山だけなので、町よりずっと軽い
function fieldOuter(m, f, flat, uv) {
  flat(-900, -900, 900, 900, -0.06, LAWN); const dirt = [0.8, 0.71, 0.53], inside = (x0, z0, x1, z1) => x1 > -2 && x0 < FIELD_W + 1 && z1 > -4 && z0 < FIELD_H + 0.5;
  [[-70, 0], [FIELD_W, 120]].forEach(([a, b]) => FIELD_ROAD_Y.forEach(z => flat(a, z + 0.1, b, z + 1.9, -0.03, dirt))); FIELD_ROAD_X.forEach(x => { flat(x + 0.1, FIELD_H, x + 1.9, 90, -0.03, dirt); flat(x + 0.1, -60, x + 1.9, 0, -0.03, dirt); });
  [[-60, 0], [FIELD_H, 90]].forEach(([a, b]) => { const x = brookX(a < 0 ? 0 : FIELD_H); flat(x - 1.02, a, x + 1.02, b, -0.022, [0.45, 0.7, 0.82]); });
  const wet = x => x > 30.6 && x < 35.6, COL = [[0.55, 0.77, 0.8], [0.62, 0.8, 0.35], [0.86, 0.79, 0.42], [0.5, 0.71, 0.3], [0.66, 0.51, 0.36]]; let s = 0;
  for (let i = -5; i < 11; i++) for (let j = -4; j < 8; j++) { const x = i * 9 - 5, z = j * 14 - 0.5; for (let k = 0; k < 2; k++) { ++s; const z0 = z + 1 + k * 5.6; if (inside(x, z0, x + 8.2, z0 + 5)) continue; const r = rnd(s, 3); if (r < 0.72) flat(x, z0, x + 8.2, z0 + 5, -0.035, COL[Math.floor(rnd(s, 5) * 5)]); else if (r < 0.8 && !wet(x + 3)) { addHome(m, uv, x + 1.5, z0 + 1.2, 3, 2.3, s); addTree(m, x + 6, z0 + 2, s, true, false, true); } else for (let q = 0; q < 4; q++) if (!wet(x + 1 + rnd(s, q) * 6)) addTree(m, x + 1 + rnd(s, q) * 6, z0 + 0.6 + rnd(s, q + 9) * 4, s + q, true, false, true); } }
  for (let i = 0; i < 170; i++) { const a = i / 170 * 6.283, r = 72 + rnd(i, 8) * 24; if (!wet(22 + Math.cos(a) * r)) addTree(m, 22 + Math.cos(a) * r, 20 + Math.sin(a) * r, i, true, false, true); }
}
// いなかを歩く人。人口がふえると、歩く人もふえる
const FIELD_LOOKS = ['#7a8f4a', '#5f7f9a', '#a0705a', '#6a5a80', '#c98a3f', '#4f7a68'].map((c, i) => ({ mob: 1, name: 'のどか野の人', job: 'のどか野でくらす人', c, hair: ['#b9b4ae', '#4a3026', '#2b2623'][i % 3] }));
const FIELD_SAY = [['静かでしょう。夜は星がよく見えるんだよ。', '電車は、のんびり待つものさ。', '若い人が来てくれると、うれしいねえ。'], ['新しい家がふえてきたね。', '灯りがともる家がふえると、ほっとするよ。', '買い物が、前より楽しくなったなあ。'], ['ここが村だったころを、知ってるかい？', '毎週、どこかで工事をしてるね。', '子どもの声がにぎやかになったよ。']];
const fieldCrowd = () => Math.min(24, 3 + fieldLv() * 3);
function fieldTrip(n) { const l = FIELD.filter(b => built(b) && b.kind !== 'lot'), a = pick(l), b = pick(l.filter(x => x !== a)), p = doorOf(a), q = doorOf(b); n.x = p.x; n.y = p.y; n.inside = false; n.p.lines = FIELD_SAY[fieldLv() < 3 ? 0 : fieldLv() < 6 ? 1 : 2]; walkTo(n, q.x, q.y); }
