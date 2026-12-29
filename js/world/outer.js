// 町のまわりの景色：海・港・ビル群・住宅地・山。歩けないけれど、町がずっと続いて見えるようにする
const SLATES = ['#454f66', '#4e5870', '#3e485e', '#56607a'], slate = i => SLATES[Math.floor(rnd(i, 71) * 4)];
const CONC = [0.86, 0.88, 0.9], PAVE = [0.83, 0.84, 0.85], ASPH = [0.36, 0.385, 0.43], ROOFTOP = [0.76, 0.79, 0.84], LAWN = [0.52, 0.75, 0.27];
// 壁の絵は6種類。高さに合わせて上から切りとって使う
const FACES = [['#eceef0', '#2d5688', 0], ['#2f5f9c', '#1f4a86', 1], ['#dfe3e7', '#2b4f80', 2], ['#e4dac8', '#40587a', 0], ['#5b98d0', '#2f6fb0', 1], ['#c9ced6', '#34527c', 2]], FACE_W = 4.2, FACE_H = 14, FLOOR = 0.7;
function paintFace(c, l, w, h, [wall, glass, kind], q) {
  c.fillStyle = wall; c.fillRect(0, 0, w, h);
  const lit = (x, y, W, H, a, b) => { if (rnd(a + q * 31, b) > 0.42) { l.fillStyle = rnd(b, a) > 0.5 ? '#ffd98a' : '#ffeec2'; l.fillRect(x, y, W, H); } };
  for (let r = 0; r < h / FLOOR; r++) {
    const y = r * FLOOR, n = kind === 1 ? 8 : 6, cw = w / n;
    if (kind === 2) { c.fillStyle = glass; c.fillRect(0.08, y + 0.17, w - 0.16, 0.34); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, y + 0.55, w, 0.04); }
    for (let i = 0; i < n; i++) {
      const x = i * cw, k = rnd(i + q * 9, r);
      if (kind === 1) { c.fillStyle = shade(glass, 0.85 + k * 0.6); c.fillRect(x + 0.02, y + 0.08, cw - 0.04, FLOOR - 0.1); if (k > 0.8) { c.fillStyle = 'rgba(190,225,255,.35)'; c.fillRect(x + 0.02, y + 0.08, cw - 0.04, FLOOR - 0.1); } lit(x + 0.05, y + 0.12, cw - 0.1, FLOOR - 0.2, i, r); }
      else if (kind === 2) { c.fillStyle = shade(glass, 0.9 + k * 0.5); c.fillRect(x + 0.1, y + 0.17, cw - 0.13, 0.34); lit(x + 0.1, y + 0.17, cw - 0.13, 0.34, i, r); }
      else { c.fillStyle = 'rgba(70,80,105,.35)'; c.fillRect(x + 0.1, y + 0.13, cw - 0.2, 0.44); c.fillStyle = shade(glass, 0.85 + k * 0.5); c.fillRect(x + 0.13, y + 0.17, cw - 0.26, 0.37); c.fillStyle = 'rgba(200,230,255,.3)'; c.fillRect(x + 0.13, y + 0.17, (cw - 0.26) * 0.4, 0.37); lit(x + 0.13, y + 0.17, cw - 0.26, 0.37, i, r); }
    }
  }
}
function outerCells() {
  const cells = FACES.map((f, i) => ({ key: 'f' + i, w: FACE_W, h: FACE_H, paint: (c, l, w, h) => paintFace(c, l, w, h, f, i) }));
  cells.push({ key: 'home', w: 2.4, h: 1.5, paint(c, l, w, h) { c.fillStyle = '#f0ece2'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8d2c4'; c.fillRect(0, 0.72, w, 0.05); [[0.25, 0.2], [1.5, 0.2], [0.25, 0.9]].forEach(([x, y]) => win(c, l, x, y, 0.65, 0.42)); rr(c, 1.55, 0.86, 0.42, 0.64, 0.02, '#6b5a4c'); } });
  cells.push({ key: 'shop', w: 2.4, h: 1.5, paint(c, l, w, h) { c.fillStyle = '#d3b384'; c.fillRect(0, 0, w, h); [0.2, 0.95, 1.7].forEach(x => win(c, l, x, 0.14, 0.5, 0.4, true, true)); win(c, l, 0.12, 0.88, 2.16, 0.56, true, true); } });
  return cells;
}
// 屋上のある四角いビル
function addBlock(m, uv, x, z, w, d, h, k, seed) {
  const U = uv['f' + k], cut = W => { const u = U[3][0] + (U[2][0] - U[3][0]) * Math.min(1, W / FACE_W), v = U[3][1] + (U[0][1] - U[3][1]) * Math.min(1, h / FACE_H); return [[U[3][0], v], [u, v], [u, U[3][1]], U[3]]; }, x1 = x + w, z1 = z + d, a = cut(w), b = cut(d), e = k === 1 || k === 4 ? [0.8, 0.86, 0.93] : [0.93, 0.94, 0.95];
  m.quad([x, 0, z1], [x1, 0, z1], [x1, h, z1], [x, h, z1], [0, 0, 1], ONE, a); m.quad([x1, 0, z], [x, 0, z], [x, h, z], [x1, h, z], [0, 0, -1], ONE, a);
  m.quad([x, 0, z], [x, 0, z1], [x, h, z1], [x, h, z], [-1, 0, 0], ONE, b); m.quad([x1, 0, z1], [x1, 0, z], [x1, h, z], [x1, h, z1], [1, 0, 0], ONE, b);
  m.quad([x, h, z1], [x1, h, z1], [x1, h, z], [x, h, z], [0, 1, 0], ROOFTOP);
  m.box(x - 0.03, h - 0.04, z1 - 0.1, x1 + 0.03, h + 0.16, z1 + 0.03, e); m.box(x - 0.03, h - 0.04, z - 0.03, x1 + 0.03, h + 0.16, z + 0.1, e); m.box(x - 0.03, h - 0.04, z, x + 0.1, h + 0.16, z1, e); m.box(x1 - 0.1, h - 0.04, z, x1 + 0.03, h + 0.16, z1, e);
  const r = rnd(seed, 3), X = x + w * (0.2 + r * 0.25), Z = z + d * 0.25; m.box(X, h, Z, X + w * 0.38, h + 0.5, Z + d * 0.4, [0.9, 0.91, 0.93]); if (w > 2) m.box(x + w * 0.2, h, z + d * 0.72, x + w * 0.42, h + 0.22, z + d * 0.88, [0.97, 0.98, 0.99]);
}
function addHome(m, uv, x, z, w, d, seed, shop) {
  const U = uv[shop ? 'shop' : 'home'], h = 1.45, x1 = x + w, z1 = z + d;
  m.quad([x, 0, z1], [x1, 0, z1], [x1, h, z1], [x, h, z1], [0, 0, 1], ONE, U); m.quad([x1, 0, z], [x, 0, z], [x, h, z], [x1, h, z], [0, 0, -1], ONE, U);
  m.quad([x, 0, z], [x, 0, z1], [x, h, z1], [x, h, z], [-1, 0, 0], ONE, U); m.quad([x1, 0, z1], [x1, 0, z], [x1, h, z], [x1, h, z1], [1, 0, 0], ONE, U);
  m.roof(x - 0.14, z - 0.14, x1 + 0.14, z1 + 0.16, h, 0.62, slate(seed), rnd(seed, 8) > 0.6, '#f0ece2');
  if (shop) for (let i = 0; i < 7; i++) { const a = x + i * w / 7, b = a + w / 7, c = i % 2 ? [1, 0.98, 0.95] : [0.85, 0.24, 0.2]; m.quad([a, 0.72, z1 + 0.36], [b, 0.72, z1 + 0.36], [b, 0.95, z1], [a, 0.95, z1], [0, 0.85, 0.5], c); }
}
// ひと区画（6×6くらい）を建物と木でうめる
function fillLot(m, f, uv, x, z, w, d, zone, seed) {
  f.box(x, -0.05, z, x + w, 0.02, z + d, PAVE); const r = rnd(seed, 1), T = (a, b, c) => addTree(m, x + a, z + b, seed * 7 + c, true, false, true);
  if (zone === 'high') {
    const face = i => Math.floor(rnd(seed, 40 + i) * 6), tall = i => 5 + Math.pow(rnd(seed, 50 + i), 1.5) * 13;
    if (r < 0.4) addBlock(m, uv, x + 0.7, z + 0.7, w - 1.4, d - 1.6, tall(0), face(0), seed); else if (r < 0.75) { addBlock(m, uv, x + 0.4, z + 0.5, 2.4, d - 1.2, tall(1), face(1), seed); addBlock(m, uv, x + 3.2, z + 0.5, 2.4, d - 1.2, tall(2) * 0.8, face(2), seed + 1); }
    else [[0.4, 0.4], [3.2, 0.4], [0.4, 3.1], [3.2, 3.1]].forEach(([a, b], i) => addBlock(m, uv, x + a, z + b, 2.4, 2.3, tall(i) * 0.8, face(i), seed + i));
    T(0.3, d - 0.3, 1); T(w - 0.3, d - 0.3, 2); T(w - 0.3, 0.4, 3); return;
  }
  const low = i => 2.1 + Math.floor(rnd(seed, 60 + i) * 3) * FLOOR * 0.9;
  if (r < 0.12) { f.box(x + 0.4, 0, z + 0.4, x + w - 0.4, 0.04, z + d - 0.4, LAWN); [[1, 1], [3, 0.9], [5, 1.2], [1, 3], [5, 3.2], [1.2, 5], [3.2, 4.8], [5, 5]].forEach(([a, b], i) => T(a, b, i)); return; }
  if (r < 0.45) { addBlock(m, uv, x + 0.5, z + 0.5, 2.5, 2.4, low(0), rnd(seed, 5) > 0.5 ? 0 : 2, seed); addBlock(m, uv, x + 3.4, z + 0.5, 2.2, 4.4, low(1), rnd(seed, 6) > 0.4 ? 0 : 3, seed + 1); addHome(m, uv, x + 0.5, z + 3.3, 2.4, 1.9, seed + 2, rnd(seed, 7) > 0.6); }
  else if (r < 0.72) [[0.4, 0.4], [3.3, 0.4], [0.4, 3.2], [3.3, 3.2]].forEach(([a, b], i) => addHome(m, uv, x + a, z + b, 2.2, 1.9, seed * 3 + i, rnd(seed, 80 + i) > 0.75));
  else { addBlock(m, uv, x + 0.5, z + 0.5, 4.9, 2.2, low(2), [0, 2, 5][seed % 3], seed); addHome(m, uv, x + 0.5, z + 3.3, 2.2, 1.9, seed + 4, rnd(seed, 9) > 0.5); addHome(m, uv, x + 3.3, z + 3.3, 2.2, 1.9, seed + 5); }
  [[3, 5.7], [5.8, 5.7], [0.2, 5.7], [3.1, 2.9], [5.8, 2.9]].forEach(([a, b], i) => { if (rnd(seed, i + 20) > 0.25) T(a, b, i); });
}
function addContainers(m, x, z, nx, nz, seed) { const col = [[0.85, 0.42, 0.2], [0.17, 0.42, 0.68], [0.93, 0.72, 0.26], [0.3, 0.6, 0.62], [0.72, 0.25, 0.22]]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let y = 0, n = 1 + Math.floor(rnd(i + seed, j) * 3); y < n; y++) m.box(x + i * 1.75, y * 0.62, z + j * 0.74, x + i * 1.75 + 1.65, y * 0.62 + 0.58, z + j * 0.74 + 0.66, col[Math.floor(rnd(i * 3 + y, j + seed) * 5)]); }
function addShip(m, x, z) {
  const navy = [0.13, 0.2, 0.36], red = [0.7, 0.2, 0.17], L = 15, W = 3, y0 = -0.6, y1 = 1, zc = z + W / 2;
  m.box(x, y0, z, x + L, -0.3, z + W, red); m.box(x, -0.3, z, x + L, y1, z + W, navy); m.box(x + 0.1, y1, z + 0.1, x + L - 0.1, y1 + 0.03, z + W - 0.1, [0.62, 0.64, 0.68]);
  const tip = [x + L + 2.4, y1 + 0.3, zc], low = [x + L + 1.6, y0, zc]; m.quad([x + L, y0, z + W], low, tip, [x + L, y1, z + W], [0.5, 0, 0.86], navy); m.quad([x + L, y0, z], low, tip, [x + L, y1, z], [0.5, 0, -0.86], navy); m.tri([x + L, y1, z], [x + L, y1, z + W], tip, [0, 1, 0], [0.62, 0.64, 0.68]);
  m.box(x + 0.6, y1, z + 0.4, x + 2.6, y1 + 1.5, z + W - 0.4, [0.96, 0.97, 0.98]); m.box(x + 0.9, y1 + 1.5, z + 0.2, x + 2.3, y1 + 2.1, z + W - 0.2, [0.96, 0.97, 0.98]); m.box(x + 0.88, y1 + 1.66, z + 0.3, x + 2.32, y1 + 1.92, z + W - 0.18, [0.17, 0.3, 0.48], true); m.box(x + 1, y1 + 2.1, zc - 0.3, x + 1.6, y1 + 2.8, zc + 0.3, [0.85, 0.36, 0.2]);
  const c = new Mesh(); addContainers(c, x + 3.4, z + 0.35, 6, 3, 4); for (let i = 0; i < c.d.length; i += 11) c.d[i + 1] += y1; for (let i = 0; i < c.d.length; i += 11000) m.d.push(...c.d.slice(i, i + 11000));
}
function addCrane(m, x, z) {      // 港のクレーン（海側 = +z へ腕がのびる）
  const o = [0.92, 0.36, 0.17], H = 5.2; [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([a, b]) => m.box(x + a, 0, z + b, x + a + 0.22, H, z + b + 0.22, o));
  [[1.4], [H - 0.3]].forEach(([y]) => { m.box(x, y, z, x + 2.22, y + 0.22, z + 0.22, o); m.box(x, y, z + 2, x + 2.22, y + 0.22, z + 2.22, o); m.box(x, y, z, x + 0.22, y + 0.22, z + 2.2, o); m.box(x + 2, y, z, x + 2.22, y + 0.22, z + 2.2, o); });
  [0.7, 1.3].forEach(a => m.box(x + a, H, z - 1.6, x + a + 0.2, H + 0.24, z + 6, o)); for (let i = 0; i < 8; i++) m.box(x + 0.7, H + 0.02, z - 1.5 + i, x + 1.5, H + 0.14, z - 1.38 + i, o);
  m.box(x + 0.9, H, z + 1.8, x + 1.3, H + 2, z + 2.1, o); for (let i = 0; i < 9; i++) { const k = i / 9; m.box(x + 1.04, H + 2 - k * 1.85, z + 2 + k * 3.7, x + 1.16, H + 2.1 - k * 1.85, z + 2.45 + k * 3.7, o); } m.box(x + 0.5, H + 0.2, z - 1.4, x + 1.7, H + 0.95, z - 0.3, [0.95, 0.96, 0.97]); m.box(x + 1.04, 2.2, z + 4.3, x + 1.12, H, z + 4.38, [0.3, 0.33, 0.4]);
}
function makeOuterMesh(uv, city) {
  const m = new Mesh(), f = new Mesh(), w = new Mesh(), flat = (x0, z0, x1, z1, y, c, M) => (M || f).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], c), wall = (x0, z0, x1, z1, n) => f.quad([x0, -1.2, z0], [x1, -1.2, z1], [x1, -0.03, z1], [x0, -0.03, z0], n, [0.78, 0.79, 0.78]);
  let seed = city ? 500 : 0; const E = 78, line = [0.95, 0.96, 0.96];
  const roadX = (x, z0, z1) => { for (let z = z0; z < z1; z += 1.3) flat(x + 0.96, z, x + 1.04, z + 0.7, -0.015, line); }, roadZ = (z, x0, x1) => { for (let x = x0; x < x1; x += 1.3) flat(x, z + 0.96, x + 0.7, z + 1.04, -0.015, line); };
  const cross = (x, z) => { for (let k = 0; k < 5; k++) { const a = x + 0.2 + k * 0.36, b = z + 0.2 + k * 0.36; flat(a, z - 0.6, a + 0.18, z - 0.1, -0.014, line); flat(a, z + 2.1, a + 0.18, z + 2.6, -0.014, line); flat(x - 0.6, b, x - 0.1, b + 0.18, -0.014, line); flat(x + 2.1, b, x + 2.6, b + 0.18, -0.014, line); } };
  const parked = (x, z, ns, i) => { const c = [[0.95, 0.96, 0.97], [0.25, 0.32, 0.42], [0.6, 0.65, 0.72], [0.2, 0.42, 0.7], [0.95, 0.96, 0.97]][i % 5], b = (a0, y0, b0, a1, y1, b1, k) => ns ? m.box(x + b0, y0, z + a0, x + b1, y1, z + a1, k) : m.box(x + a0, y0, z + b0, x + a1, y1, z + b1, k); b(-0.62, 0.13, -0.27, 0.62, 0.36, 0.27, c); b(-0.42, 0.36, -0.23, 0.3, 0.57, 0.23, c); b(-0.36, 0.38, -0.24, 0.24, 0.53, 0.24, [0.15, 0.22, 0.32]); [-0.36, 0.36].forEach(q => b(q - 0.12, 0, -0.29, q + 0.12, 0.22, 0.29, [0.12, 0.12, 0.16])); };
  if (city === 'field') fieldOuter(m, f, flat, uv);
  else if (city) {
    // オフィス街：まわりを全部ビルでかこむ
    flat(-60, -70, 90, 26.7, -0.03, ASPH); flat(-60, 28.5, 90, 70, -0.03, ASPH); flat(-600, -600, 600, 600, -0.09, [0.5, 0.68, 0.36]);
    for (let i = -6; i < 9; i++) for (let j = -7; j < 8; j++) { const x = i * 8, z = j < 3 ? j * 8 : j * 8 + 7, inside = x >= 0 && x < 30 && z >= 0 && z < 26; if (inside || z > 21 && z < 30) continue; const near = z > 26 || x > 30 && z > -4; fillLot(m, f, uv, x, z, 6, 6, near && (z < 40 && x < 48) ? 'low' : 'high', ++seed); }
    [[-60, 0], [30, 90]].forEach(([a, b]) => CITY_ROAD_Y.concat(-2).forEach(z => roadZ(z, a, b))); for (let x = -18; x < 60; x += 8) { roadX(x, -50, 0); roadX(x, 29, 60); [-10, -2, 6, 14].forEach(z => { if (x > 28 || x < 0 || z < 0) cross(x, z); }); }
    [[-10, 14.66], [36, 6.66], [41, 15.36], [30.66, 10], [31.36, 3], [-1.3, 9], [12, -1.3], [25, -0.6]].forEach(([x, z], i) => parked(x, z, i > 2 && i < 6, i));
  } else {
    const coast = -3, N = -3.9, NW = -18;
    flat(-900, -900, 900, 900, -0.55, ONE, w);
    // 陸地（川のところはあける）
    flat(coast, N, 0, RIVER[0], -0.03, PAVE); flat(coast, RIVER[1], 0, 49, -0.03, PAVE); flat(0, -3.9, 30, 0, -0.03, LAWN); flat(MAP_W, N, E + 6, RIVER[0], -0.03, ASPH); flat(MAP_W, RIVER[1], E + 6, 49, -0.03, ASPH); flat(coast, 49, E + 6, 68, -0.03, ASPH);
    flat(NW, -62, E + 6, N, -0.03, ASPH); flat(E + 6, -900, 900, 900, -0.03, LAWN); flat(coast, 68, E + 6, 900, -0.03, LAWN); flat(40, -900, E + 6, -62, -0.03, LAWN);
    wall(coast, N, coast, RIVER[0], [-1, 0, 0]); wall(coast, RIVER[1], coast, 900, [-1, 0, 0]); wall(NW, -62, NW, N, [-1, 0, 0]); wall(NW, N, coast, N, [0, 0, 1]);
    [[-3, 0], [MAP_W, E + 6]].forEach(([a, b]) => { wall(a, RIVER[0], b, RIVER[0], [0, 0, 1]); wall(a, RIVER[1], b, RIVER[1], [0, 0, -1]); });
    // 海ぞいの遊歩道
    [[-3.9, 14], [16, 30], [33, 66]].forEach(([a, b]) => { m.box(-2.95, 0.34, a, -2.88, 0.4, b, [0.95, 0.96, 0.97]); for (let z = a; z < b; z += 0.9) m.box(-2.95, 0, z, -2.88, 0.36, z + 0.06, [0.95, 0.96, 0.97]); }); for (let z = 1.2; z < 48; z += 2.6) if (Math.abs(z - 15) > 1.6 && (z < 29.4 || z > 33.6)) addTree(m, -1.4, z, z * 3, true, false, true);
    // 区画
    for (let j = 0; j < 7; j++) for (let i = -2; i < 10; i++) fillLot(m, f, uv, i * 8, -10 - j * 8, 6, 6, 'high', ++seed);
    for (let i = 4; i < 10; i++) { [0, 8, 16, 24, 33, 41].forEach((z, r) => fillLot(m, f, uv, i * 8, z, 6, 6, r < 2 && i > 5 ? 'high' : 'low', ++seed)); roadX(i * 8 + 6, -3, 29); roadX(i * 8 + 6, 34, 66); }
    [51, 59].forEach(z => { for (let i = 0; i < 9; i++) { ++seed; if (z > 51 || i > 3) fillLot(m, f, uv, i * 8, z, 6, 6, 'low', seed); } });       // z=51 の左4つは、歩ける町の中
    roadX(30, 0, 29); roadX(30, 34, 66); [6, 14, 22, 39].forEach(z => { roadZ(z, 32, E); [30, 38, 46].forEach(x => cross(x, z)); }); [49, 57].forEach(z => { roadZ(z, z < 57 ? 32 : -2, E); (z < 57 ? [30, 38] : [6, 14, 22, 30, 38]).forEach(x => cross(x, z)); }); for (let j = 0; j < 6; j++) roadZ(-12 - j * 8, -17, E); for (let i = -1; i < 9; i++) roadX(i * 8 - 2, -60, -4);
    // 橋と、川ぞいの桜
    [30, 46, 62].forEach(x => { f.box(x, -0.3, 29.9, x + 2, -0.02, 33.1, ASPH); [x - 0.2, x + 2].forEach(X => m.box(X, -0.25, 29.7, X + 0.2, 0.36, 33.3, CONC)); }); for (let x = 33.2; x < 76; x += 1.7) if (Math.abs(x - 47) > 1.8 && Math.abs(x - 63) > 1.8) { addTree(m, x, 33.55, x * 2, true, true, true); if (rnd(x, 2) > 0.3) addTree(m, x, 29.5, x * 5, true, false, true); }
    [[36, 6.66], [43, 15.36], [52, 14.66], [35, 23.36], [41, 39.66], [30.66, 9], [38.66, 18], [38.6, 43], [57, 22.66]].forEach(([x, z], i) => parked(x, z, [5, 6, 7].includes(i), i));
    // 港
    f.box(-27, -1.2, 4, -3, 0, 17, [0.8, 0.81, 0.81]); flat(-26, 14, -3, 16, 0.01, ASPH); [[-9.5, 4.8, 4.6, 3.2], [-15, 4.8, 4.4, 2.8]].forEach(([x, z, a, b], i) => { addBlock(m, uv, x, z, a, b, 1.7, i ? 5 : 0, i); }); addBlock(m, uv, -8.5, 9.4, 3, 2.6, 2.8, 0, 9);
    addContainers(m, -25.5, 5, 5, 4, 1); addContainers(m, -25.5, 9.2, 5, 4, 7); addContainers(m, -15, 9.4, 3, 3, 3); addCrane(m, -23, 15); addCrane(m, -15.5, 15); addShip(m, -26, 18.4);
    for (let x = -40; x < -18; x += 5) m.box(x, -1, -3.2, x + 0.8, -0.04, -1.6, CONC); f.box(-900, -0.4, -3.6, -3, -0.04, -1.2, CONC);
  }
  // 町はずれの林
  if (!city) for (let i = 0; i < 230; i++) { const s = rnd(i, 13) > 0.4, r = rnd(i, 17), q = Math.pow(rnd(i, 19), 1.4); addTree(m, s ? r * 90 - 1 : 86 + q * 26, s ? 69 + q * 34 : r * 130 - 55, i, true, false, true); }
  // 遠くの山：海のほう（西）だけあける
  for (let i = 0; i < 46; i++) { const a = city ? i / 46 * 6.283 : 0.86 - i / 46 * 4.4, r = 128 + rnd(i, 3) * 40, g0 = 0.8 + rnd(i, 5) * 0.35, X = 15 - Math.sin(a) * r, Z = 22 - Math.cos(a) * r, R = 15 + rnd(i, 7) * 13; m.ball(X, -1, Z, R, (i < 3 ? 5 + i * 4 : 14 + rnd(i, 9) * 13), R * 0.8, [0.2 * g0, 0.47 * g0, 0.23 * g0], 12, 6, 0.5); }
  return { m, f, w };
}
