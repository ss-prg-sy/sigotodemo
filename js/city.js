// オフィス街：ビル6つと、お店と、行きかう人たち
const CITY_W = 30, CITY_H = 26;
const CITY = [
  { id: 'c1', name: 'そらまめスクエア', x: 0, y: 0, w: 6, h: 5, kind: 'tower', tall: 9.5, wall: '#c3d5df', roof: '#4d7890', rooms: 7, glass: 1 },
  { id: 'c2', name: 'オルガンビル', x: 8, y: 0, w: 6, h: 5, kind: 'tower', tall: 11.8, wall: '#e6ddcf', roof: '#8a6a52', rooms: 8 },
  { id: 'c3', name: 'くじらタワー', x: 16, y: 0, w: 6, h: 5, kind: 'tower', tall: 14.5, wall: '#a9c2d6', roof: '#3b5a80', rooms: 10, glass: 1, ant: 2.6 },
  { id: 'c4', name: 'ランタン館', x: 24, y: 0, w: 6, h: 5, kind: 'tower', tall: 6.8, wall: '#c98f6f', roof: '#7a4334', rooms: 4 },
  { id: 'c5', name: 'ペンギンビル', x: 24, y: 9, w: 5, h: 4, kind: 'tower', tall: 4.4, wall: '#eef0f2', roof: '#33415c', rooms: 3 },
  { id: 'c6', name: 'しおかぜビル', x: 24, y: 17, w: 5, h: 4, kind: 'tower', tall: 3.7, wall: '#dbe7dc', roof: '#4f8a7a', rooms: 3 },
  { id: 'cstation', name: 'オフィス街駅', x: 8, y: 17, w: 6, h: 4, kind: 'hall', tall: 2.3, wall: '#e8e6e0', roof: '#4a6f9c' },
  { id: 'conv', name: 'コンビニ ぽけっと', x: 0, y: 10, kind: 'shop', wall: '#f4f6f4', roof: '#3f9a86', open: [0, 24] },
  { id: 'soba', name: '立ち食いそば 早風', x: 3, y: 10, kind: 'shop', wall: '#ead9b9', roof: '#5a4636', open: [6, 22] },
  { id: 'ccafe', name: 'カフェ 三日月', x: 16, y: 10, kind: 'shop', wall: '#efe6da', roof: '#3f5f56', open: [7, 22] },
  { id: 'cbook', name: '大型書店 本の海', x: 19, y: 10, kind: 'shop', wall: '#eef0ea', roof: '#a0483c', open: [10, 22] },
  { id: 'yakitori', name: '焼き鳥 けむり屋', x: 0, y: 18, kind: 'shop', wall: '#d2a877', roof: '#8f3126', open: [17, 24] },
  { id: 'ramen', name: 'らーめん 湯気', x: 3, y: 18, kind: 'shop', wall: '#f3e3c4', roof: '#c9502c', open: [11, 24] },
].map(b => Object.assign({ w: 3, h: 3, lv: 1, sign: b.name, tall: 1.8, verb: b.kind === 'tower' ? 'ビルに入る' : b.kind === 'hall' ? '駅に入る' : '店に入る' }, b));
{ // 会社をビルの階にわりふる
  const rest = COMPANIES.map(c => c.id).filter(i => i !== MY_FIRST); let k = 0;
  CITY.filter(b => b.rooms).forEach(b => {
    b.co = []; for (let i = 0; i < b.rooms; i++) { const c = b.id === 'c2' && i === 3 ? MY_FIRST : rest[k++ * 11 % rest.length]; COMPANIES[c].bld = b; COMPANIES[c].floor = i + 2; b.co.push(COMPANIES[c]); }
  });
}
const CITY_ROAD_X = [6, 14, 22], CITY_ROAD_Y = [6, 14, 22];
const CITY_TREES = [[8, 8], [13, 8], [8, 13], [13, 13], [0, 8], [3, 8], [5, 8], [16, 8], [19, 8], [21, 8], [16, 17], [18, 17], [20, 17], [17, 19], [19, 19], [21, 19], [16, 21], [21, 21], [29, 9], [29, 12], [29, 17], [29, 20], [24, 24], [2, 24], [18, 24]];
const CITY_LAMPS = [[5, 5], [8, 5], [13, 5], [16, 5], [21, 5], [24, 5], [5, 13], [16, 13], [21, 13], [24, 13], [5, 21], [8, 21], [13, 21], [18, 21], [24, 21], [10, 13], [10, 8]];
const FOUNTAIN = [[10, 10], [11, 10], [10, 11], [11, 11]];

function paintCity(c, l) {
  c.fillStyle = '#ddd6c9'; c.fillRect(0, 0, CITY_W, CITY_H);
  for (let y = 0; y < CITY_H; y++) for (let x = 0; x < CITY_W; x++) { const r = rnd(x, y); c.fillStyle = r > 0.6 ? 'rgba(255,255,255,.16)' : 'rgba(120,110,100,.05)'; c.fillRect(x + 0.02, y + 0.02, 0.47, 0.96); c.fillRect(x + 0.51, y + 0.02, 0.47, 0.96); }
  paintRoads(c, CITY_ROAD_X, CITY_ROAD_Y, CITY_W, CITY_H);
  rr(c, 8.05, 8.05, 5.9, 5.9, 0.3, '#cbbfa9'); c.strokeStyle = '#b8a98d'; c.lineWidth = 0.1; [1.7, 2.2, 2.7].forEach(r => { c.beginPath(); c.arc(11, 11, r, 0, 7); c.stroke(); });
  rr(c, 16.05, 16.9, 5.9, 5, 0.4, '#a9d07c'); rr(c, 16.1, 18.1, 5.8, 0.7, 0.3, '#e8d9b0');
  paintFeet(c, l, CITY, CITY_LAMPS);
}
function makeCityMesh(uv) {
  const m = new Mesh(), f = new Mesh(), stone = [0.78, 0.75, 0.7];
  CITY.forEach(b => addBuilding(m, b, uv));
  CITY_TREES.forEach(([x, y], i) => { m.box(x + 0.14, 0, y + 0.14, x + 0.86, 0.16, y + 0.86, [0.66, 0.62, 0.57]); addTree(m, x + 0.5, y + 0.5, i * 3 + 1, true); });
  addLamps(m, CITY_LAMPS);
  // 噴水
  m.tube(11, 0, 11, 0.32, 1.02, 0.98, stone, 16); m.tube(11, 0.32, 11, 0.33, 0.86, 0.86, [0.5, 0.76, 0.88], 16); m.tube(11, 0.3, 11, 0.95, 0.16, 0.12, stone, 8); m.tube(11, 0.95, 11, 1.02, 0.45, 0.4, stone, 12); m.tube(11, 1, 11, 1.5, 0.05, 0.12, [0.78, 0.9, 0.96], 7);
  [[8.9, 11.2], [12.6, 11.2]].forEach(([x, z]) => { m.box(x - 0.2, 0.2, z - 0.55, x + 0.2, 0.27, z + 0.55, [0.6, 0.43, 0.3]); m.box(x - 0.14, 0, z - 0.45, x + 0.14, 0.2, z - 0.35, [0.35, 0.35, 0.4]); m.box(x - 0.14, 0, z + 0.35, x + 0.14, 0.2, z + 0.45, [0.35, 0.35, 0.4]); });
  // まわりのビル群：四角・丸・段つきを混ぜる
  for (let i = 0; i < 50; i++) {
    const s = i % 3, a = rnd(i, 4), q = rnd(i, 9), w = 2.6 + rnd(i, 2) * 2, h = 2.5 + rnd(i, 6) * (s === 2 ? 11 : 5), blue = rnd(i, 12) > 0.6, col = blue ? [0.5, 0.72, 0.88] : [0.93, 0.95, 0.96], band = blue ? [0.93, 0.96, 0.98] : [0.5, 0.68, 0.8];
    const x = s === 0 ? -2.8 - w - q * 8 : s === 1 ? CITY_W + 2.8 + q * 8 : -5 + i * 0.85, z = s === 2 ? -6.5 - q * 7 : a * 24 - 2, cx = x + w / 2, cz = z + w / 2, kind = i % 4;
    if (kind === 1) { m.tube(cx, 0, cz, h, w / 2, w / 2, col, 14); for (let y = 0.6; y < h - 0.2; y += 0.6) m.tube(cx, y, cz, y + 0.26, w / 2 + 0.02, w / 2 + 0.02, band, 14); m.tube(cx, h, cz, h + 0.25, w / 2 * 0.8, w / 2 * 0.8, [0.85, 0.88, 0.9], 14); continue; }
    const part = (g0, y0, y1) => { m.box(x + g0, y0, z + g0, x + w - g0, y1, z + w - g0, col); for (let y = y0 + 0.4; y < y1 - 0.3; y += 0.62) m.box(x + g0 - 0.015, y, z + g0 - 0.015, x + w - g0 + 0.015, y + 0.28, z + w - g0 + 0.015, band, rnd(i, y) > 0.45); };
    if (kind === 2 && h > 5) { part(0, 0, h * 0.5); part(w * 0.13, h * 0.5, h * 0.8); part(w * 0.26, h * 0.8, h); } else { part(0, 0, h); m.box(x + w * 0.2, h, z + w * 0.2, x + w * 0.6, h + 0.35, z + w * 0.55, [0.8, 0.83, 0.86]); }
  }
  // 線路（駅の手前がわ）
  f.box(-40, -0.05, 26.7, 70, 0.06, 28.5, [0.6, 0.58, 0.55]); for (let x = -12; x < 42; x += 0.7) f.box(x, 0.06, 26.9, x + 0.22, 0.1, 28.3, [0.45, 0.38, 0.32]); [27.15, 28.02].forEach(z => f.box(-40, 0.1, z, 70, 0.17, z + 0.06, [0.75, 0.78, 0.82]));
  m.box(0, 0, 26.1, 30, 0.35, 26.2, [0.85, 0.86, 0.86]);
  f.quad([-90, -0.03, 120], [120, -0.03, 120], [120, -0.03, -90], [-90, -0.03, -90], [0, 1, 0], [0.74, 0.73, 0.7]);
  return { m, f };
}

// ---- 行きかう人 ----
const CROWD_LOOKS = ['#39466b', '#5b6472', '#7a5d52', '#4f7a78', '#8a5870', '#3f3f4a', '#a08a5a', '#55709a', '#6f6f8f'].map((c, i) => ({ mob: 1, name: '通りがかりの人', job: 'オフィス街ではたらく人', c, hair: ['#2b2623', '#4a3026', '#6b4a34', '#33272a'][i % 4], lines: ['あ、次の会議に遅れそう…！', '今日のランチ、そばかラーメンか。', '名刺、持ってきたかな。', 'このあたり、ビルが多くて迷いますよね。', 'くじらタワーの上のほう、見晴らしがいいらしいですよ。', '金曜の夜は、けむり屋が混むんです。'] }));
function crowdSize(t) { const h = t / 60; if (isHoliday()) return 8; return h < 6.5 ? 4 : h < 9.3 ? 26 : h < 11.8 ? 10 : h < 13.2 ? 22 : h < 17.4 ? 10 : h < 20 ? 24 : h < 22 ? 12 : 5; }
function cityTrip(n) {
  const h = S.t / 60, st = byId('cstation'), b = pick(CITY.filter(x => x.rooms)), shop = pick(CITY.filter(x => x.kind === 'shop'));
  const [a, z] = h < 10 ? [st, b] : h > 17.3 ? [b, Math.random() < 0.7 ? st : shop] : Math.random() < 0.5 ? [b, shop] : [shop, b];
  const p = doorOf(a), q = doorOf(z); n.x = p.x; n.y = p.y; n.inside = false; walkTo(n, q.x, q.y);
}
function syncCrowd() {
  npcs = []; const k = crowdSize(S.t);
  for (let i = 0; i < 26; i++) {
    const n = Object.assign(makeWalker(11, 21, 2 + Math.random() * 1.3), { p: CROWD_LOOKS[i % CROWD_LOOKS.length], wait: Math.random() * 4, inside: true }); npcs.push(n);
    if (i < k) { cityTrip(n); n.path.splice(0, Math.floor(Math.random() * n.path.length)); if (n.path[0]) { n.x = n.path[0].x; n.y = n.path[0].y; } }
  }
}
function stepCrowd(dt) {
  const k = crowdSize(S.t);
  npcs.forEach((n, i) => { if (n.inside) { n.wait -= dt; if (n.wait < 0 && i < k) cityTrip(n); return; } stepWalker(n, dt); if (!n.path.length) { n.inside = true; n.wait = Math.random() * 5; } });
}
// ---- 車：道を行ったり来たり。前に人がいたら止まる ----
const CAR_COL = [[0.93, 0.94, 0.95], [0.8, 0.27, 0.22], [0.25, 0.47, 0.75], [0.95, 0.76, 0.25], [0.3, 0.32, 0.38], [0.45, 0.66, 0.6]];
let cars = [];
function resetCars() {
  cars = []; CITY_ROAD_Y.forEach((y, r) => { for (let i = 0; i < 4; i++) { const back = i % 2; cars.push({ x: -14 + i * 15 + r * 4, z: y + (back ? 0.66 : 1.36), v: 0, dir: back ? -1 : 1, col: CAR_COL[(i + r * 2) % 6] }); } });
}
function stepCars(dt) {
  const folk = npcs.filter(n => !n.inside).concat(me ? [me] : []);
  cars.forEach(c => {
    const near = (x, z, d) => { const a = (x - c.x) * c.dir; return a > 0 && a < d && Math.abs(z - c.z) < 0.62; };
    const stop = folk.some(n => near(n.x + 0.5, n.y + 0.62, 1.9)) || cars.some(o => o !== c && o.dir === c.dir && Math.abs(o.z - c.z) < 0.1 && near(o.x, o.z, 2));
    c.v += ((stop ? 0 : 3.4) - c.v) * Math.min(1, dt * (stop ? 12 : 1.5)); c.x += c.v * c.dir * dt;
    if (c.x > 46) c.x = -16; if (c.x < -16) c.x = 46;
  });
}
