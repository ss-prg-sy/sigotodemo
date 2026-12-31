// 3Dの形を組み立てるところ。1つの頂点 = 位置3・向き3・色3・絵の座標2 の11個の数字
const WHITE = [4 / ATLAS_W, 4 / ATLAS_H], GLOW = [20 / ATLAS_W, 4 / ATLAS_H];   // 台紙のすみ：ただの白 / 夜に光る白

class Mesh {
  constructor() { this.d = []; }
  v(p, n, c, t) { this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], t[0], t[1]); }
  quad(a, b, c, d, n, col, uv) {
    const u = uv || [WHITE, WHITE, WHITE, WHITE];
    this.v(a, n, col, u[0]); this.v(b, n, col, u[1]); this.v(c, n, col, u[2]); this.v(a, n, col, u[0]); this.v(c, n, col, u[2]); this.v(d, n, col, u[3]);
  }
  tri(a, b, c, n, col) { this.v(a, n, col, WHITE); this.v(b, n, col, WHITE); this.v(c, n, col, WHITE); }
  box(x0, y0, z0, x1, y1, z1, col, glow) {
    const u = glow ? [GLOW, GLOW, GLOW, GLOW] : null;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, u);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, u);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, u);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, u);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], col, u);
  }
  // 丸いもの。from/to で上半分だけなども作れる
  ball(x, y, z, rx, ry, rz, col, seg, ring, to) {
    const at = (i, j) => { const a = i / seg * Math.PI * 2, b = j / ring * Math.PI * (to || 1), s = Math.sin(b); const n = [Math.sin(a) * s, Math.cos(b), Math.cos(a) * s]; return [[x + n[0] * rx, y + n[1] * ry, z + n[2] * rz], n]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) {
      const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
      [0, 1, 2, 0, 2, 3].forEach(k => this.v(q[k][0], q[k][1], col, WHITE));
    }
  }
  tube(x, y0, z, y1, r0, r1, col, seg) {
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2, A = [Math.sin(a), 0, Math.cos(a)], B = [Math.sin(b), 0, Math.cos(b)];
      const p = [[x + A[0] * r0, y0, z + A[2] * r0], [x + B[0] * r0, y0, z + B[2] * r0], [x + B[0] * r1, y1, z + B[2] * r1], [x + A[0] * r1, y1, z + A[2] * r1]], n = [A, B, B, A];
      [0, 1, 2, 0, 2, 3].forEach(k => this.v(p[k], n[k], col, WHITE));
      this.tri([x, y1, z], p[3], p[2], [0, 1, 0], col);
    }
  }
  // 屋根。hip = 四方に傾く / それ以外は前後に傾く。しま模様で瓦らしく
  roof(x0, z0, x1, z1, y, rise, hex, hip, wall) {
    const zc = (z0 + z1) / 2, dz = (z1 - z0) / 2, inX = hip ? Math.min(dz, (x1 - x0) / 2 - 0.15) : 0, L = Math.hypot(dz, rise), n = 6;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, col = rgb(hex, i % 2 ? 1.04 : 0.93), Y = k => y + rise * k;
      this.quad([x0 + inX * a, Y(a), z1 - dz * a], [x1 - inX * a, Y(a), z1 - dz * a], [x1 - inX * b, Y(b), z1 - dz * b], [x0 + inX * b, Y(b), z1 - dz * b], [0, dz / L, rise / L], col);
      this.quad([x1 - inX * a, Y(a), z0 + dz * a], [x0 + inX * a, Y(a), z0 + dz * a], [x0 + inX * b, Y(b), z0 + dz * b], [x1 - inX * b, Y(b), z0 + dz * b], [0, dz / L, -rise / L], col);
      if (hip) {
        const M = Math.hypot(inX, rise);
        this.quad([x1 - inX * a, Y(a), z1 - dz * a], [x1 - inX * a, Y(a), z0 + dz * a], [x1 - inX * b, Y(b), z0 + dz * b], [x1 - inX * b, Y(b), z1 - dz * b], [rise / M, inX / M, 0], col);
        this.quad([x0 + inX * a, Y(a), z0 + dz * a], [x0 + inX * a, Y(a), z1 - dz * a], [x0 + inX * b, Y(b), z1 - dz * b], [x0 + inX * b, Y(b), z0 + dz * b], [-rise / M, inX / M, 0], col);
      }
    }
    if (!hip) { const w = rgb(wall), i = 0.16; this.tri([x1 - i, y, z1 - i], [x1 - i, y, z0 + i], [x1 - i, y + rise - 0.1, zc], [1, 0, 0], w); this.tri([x0 + i, y, z0 + i], [x0 + i, y, z1 - i], [x0 + i, y + rise - 0.1, zc], [-1, 0, 0], w); this.box(x0, y + rise - 0.05, zc - 0.08, x1, y + rise + 0.05, zc + 0.08, rgb(hex, 0.8)); }
    const e = rgb(hex, 0.7); this.box(x0, y - 0.09, z1 - 0.05, x1, y + 0.02, z1 + 0.01, e); this.box(x0, y - 0.09, z0 - 0.01, x1, y + 0.02, z0 + 0.05, e);
    this.box(x0 - 0.01, y - 0.09, z0, x0 + 0.05, y + 0.02, z1, e); this.box(x1 - 0.05, y - 0.09, z0, x1 + 0.01, y + 0.02, z1, e);
  }
}

// 建物リストから、台紙に描く絵の一覧を作る
function buildingCells(list) {
  const cells = [];
  list.filter(built).forEach(b => {
    cells.push(...boardCells(b));
    cells.push({ key: b.id + 'F', w: b.w - WALL_IN * 2, h: b.tall, paint: (c, l, w, h) => paintWall(c, l, b, w, h, true) });
    cells.push({ key: b.id + 'S', w: b.h - WALL_IN * 2, h: b.tall, paint: (c, l, w, h) => paintWall(c, l, b, w, h, false) });
    cells.push({ key: b.id + 'P', w: Math.min(b.w - 0.3, 4.4), h: 0.42, sharp: 1, paint(c, l, w, h) {
      const dark = b.id === 'game';
      c.fillStyle = dark ? '#2a2750' : '#fffaf0'; c.fillRect(0, 0, w, h); label(c, b.sign, w / 2, h / 2 + 0.01, w - 0.2, 0.3, dark ? '#ffd65c' : shade(b.roof, 0.7));
      l.fillStyle = dark ? '#3a2f8a' : '#fff0c4'; l.fillRect(0, 0, w, h); label(l, b.sign, w / 2, h / 2 + 0.01, w - 0.2, 0.3, dark ? '#ffe27a' : shade(b.roof, 0.7));
    } });
  });
  if (scene === 'town') cells.push({ key: 'gate', w: 2.5, h: 0.42, sharp: 1, paint(c, l, w, h) { [[c, '#fffaf0'], [l, '#fff0c4']].forEach(([q, k]) => { q.fillStyle = k; q.fillRect(0, 0, w, h); label(q, 'れんが通り商店街', w / 2, h / 2 + 0.01, w - 0.2, 0.3, '#8a3f26'); }); } });
  return cells;
}
// 絵を台紙にすきまなく並べ、どこに置いたかを返す
function makeAtlas(cells, ppu, H) {
  const most = H || 4096, uv = {}; let p = ppu;
  cells.sort((a, b) => b.h - a.h);
  // 先に置き場所だけを決める。入りきらなければ少し小さく（名前の看板だけは、読めるように小さくしない）
  const fit = () => { let x = 0, y = 16, row = 0; cells.forEach(o => { const k = o.sharp ? ppu : p, w = Math.ceil(o.w * k), h = Math.ceil(o.h * k); if (x + w + 6 > ATLAS_W) { x = 0; y += row + 6; row = 0; } row = Math.max(row, h); o.at = [x, y, w, h, k]; x += w + 6; }); return y + row; };
  while ((uv.bottom = fit()) > most) p *= 0.96;
  const ATLAS_H = Math.min(most, Math.ceil(uv.bottom / 64) * 64);       // 台紙は、使うぶんだけの大きさに（スマホのメモリをへらす）
  const [cc, c] = canvasOf(ATLAS_W, ATLAS_H, 1), [lc, l] = canvasOf(ATLAS_W / 2, ATLAS_H / 2, 0.5);
  c.fillStyle = '#fff'; c.fillRect(0, 0, 32, 10); l.fillStyle = '#ffe2a0'; l.fillRect(14, 0, 18, 10);
  cells.forEach(o => {
    const [x, y, w, h, k] = o.at, e = 0.6; [c, l].forEach(q => { q.save(); q.translate(x, y); q.beginPath(); q.rect(0, 0, w, h); q.clip(); q.scale(k, k); });
    o.paint(c, l, o.w, o.h); c.restore(); l.restore();
    uv[o.key] = [[(x + e) / ATLAS_W, (y + h - e) / ATLAS_H], [(x + w - e) / ATLAS_W, (y + h - e) / ATLAS_H], [(x + w - e) / ATLAS_W, (y + e) / ATLAS_H], [(x + e) / ATLAS_W, (y + e) / ATLAS_H]];
  });
  return { color: cc, light: lc, uv };
}

const ONE = [1, 1, 1];
function addBuilding(m, b, uv) {
  const x0 = b.x + WALL_IN, x1 = b.x + b.w - WALL_IN, z0 = b.y + WALL_IN, z1 = b.y + b.h - WALL_IN, H = b.tall, G = b.tall0 || H, up = b.up || 0, F = uv[b.id + 'F'], D = uv[b.id + 'S'], dx = doorOf(b).x + 0.5;
  m.quad([x0, 0, z1], [x1, 0, z1], [x1, H, z1], [x0, H, z1], [0, 0, 1], ONE, F);
  m.quad([x1, 0, z0], [x0, 0, z0], [x0, H, z0], [x1, H, z0], [0, 0, -1], ONE, D);
  m.quad([x0, 0, z0], [x0, 0, z1], [x0, H, z1], [x0, H, z0], [-1, 0, 0], ONE, D);
  m.quad([x1, 0, z1], [x1, 0, z0], [x1, H, z0], [x1, H, z1], [1, 0, 0], ONE, D);
  const sign = (y, z, w) => { const s = uv[b.id + 'P'], c = (x0 + x1) / 2, W = Math.min(b.w - 0.3, 4.4) * w / 2, h = 0.42 * w; m.box(c - W - 0.05, y - 0.05, z - 0.1, c + W + 0.05, y + h + 0.05, z - 0.005, rgb(b.roof, 0.65)); m.quad([c - W, y, z], [c + W, y, z], [c + W, y + h, z], [c - W, y + h, z], [0, 0, 1], ONE, s); };
  const step = () => m.box(dx - 0.55, 0, z1, dx + 0.55, 0.07, z1 + 0.32, [0.83, 0.8, 0.74]);
  const flat = () => {   // 平らな屋上とふちの壁
    const c = ROOFTOP, e = [0.93, 0.94, 0.95];
    m.quad([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0], [0, 1, 0], c);
    m.box(x0 - 0.06, H - 0.06, z1 - 0.14, x1 + 0.06, H + 0.24, z1 + 0.06, e); m.box(x0 - 0.06, H - 0.06, z0 - 0.06, x1 + 0.06, H + 0.24, z0 + 0.14, e);
    m.box(x0 - 0.06, H - 0.06, z0, x0 + 0.14, H + 0.24, z1, e); m.box(x1 - 0.14, H - 0.06, z0, x1 + 0.06, H + 0.24, z1, e);
  };
  const awning = () => {
    const n = Math.round((x1 - x0) / 0.32), ya = G - 0.62, yb = ya - 0.24, zb = z1 + 0.42;
    for (let i = 0; i < n; i++) { const a = x0 + i * (x1 - x0) / n, c = x0 + (i + 1) * (x1 - x0) / n, col = i % 2 ? [1, 0.98, 0.94] : rgb(b.roof, 1.05); m.quad([a, yb, zb], [c, yb, zb], [c, ya, z1], [a, ya, z1], [0, 0.87, 0.5], col); m.quad([a, yb - 0.1, zb], [c, yb - 0.1, zb], [c, yb, zb], [a, yb, zb], [0, 0, 1], col); }
  };
  if (b.kind === 'house' || b.kind === 'apart') {
    if (up >= 3) flat(); else m.roof(x0 - 0.11, z0 - 0.2, x1 + 0.11, z1 + 0.26, H, b.kind === 'apart' ? 1.2 : 1.05, slate(b.x + b.y), b.kind === 'apart', b.wall); step();
    if (b.kind === 'house') { if (up < 2) m.box(x0 + 0.35, H + 0.3, z0 + 0.5, x0 + 0.62, H + 1.25, z0 + 0.77, [0.68, 0.5, 0.42]); if (!b.land) [[b.x + 0.12, 0.8], [b.x + b.w - 0.92, 0.8]].forEach(([hx, w]) => m.box(hx, 0, z1 + 0.12, hx + w, 0.28, z1 + 0.36, [0.36, 0.66, 0.2])); }
    else { for (let i = 0; i <= up; i++) { m.box(x0 - 0.02, H - 1.33 - i, z1, x1 + 0.02, H - 1.23 - i, z1 + 0.34, rgb(b.wall, 0.85)); m.box(x0, H - 1.23 - i, z1 + 0.29, x1, H - 0.98 - i, z1 + 0.34, rgb(b.roof, 0.85)); } sign(H - 1.23, z1 + 0.39, 0.56); }
  } else if (b.kind === 'shop') {
    if (b.w > 3 || b.id === 'game' || up >= 2 || b.flat) { flat(); m.box(x1 - 1.3, H, z0 + 0.5, x1 - 0.5, H + 0.45, z0 + 1.1, [0.82, 0.84, 0.86]); } else m.roof(x0 - 0.11, z0 - 0.14, x1 + 0.11, z1 + 0.16, H, 0.85, slate(b.x * 3 + b.y), true, b.wall);
    awning(); sign(G - 0.5, z1 + 0.2, 1); step();
    if (b.id === 'flower') [[-1.1, '#e06a7a'], [-0.75, '#f3c94e'], [0.75, '#b98ad6'], [1.1, '#f08a4a']].forEach(([o, c]) => { m.box(dx + o - 0.14, 0, z1 + 0.1, dx + o + 0.14, 0.22, z1 + 0.36, [0.65, 0.45, 0.32]); m.ball(dx + o, 0.34, z1 + 0.23, 0.19, 0.16, 0.17, rgb(c), 7, 4); });
    if (b.id === 'cafe') { m.tube(dx - 1, 0, z1 + 0.62, 0.36, 0.04, 0.04, [0.4, 0.3, 0.25], 5); m.tube(dx - 1, 0.36, z1 + 0.62, 0.4, 0.26, 0.26, [0.95, 0.9, 0.8], 9); }
  } else if (b.kind === 'sento') {
    m.roof(x0 - 0.25, z0 - 0.25, x1 + 0.25, z1 + 0.3, H, 1.5, b.roof, true, b.wall); m.roof(dx - 1.1, z1 - 0.6, dx + 1.1, z1 + 0.75, G - 0.2, 0.55, b.roof, false, b.wall);
    m.tube(x1 - 0.7, H, z0 + 0.6, H + 3, 0.26, 0.2, [0.75, 0.66, 0.57], 9); sign(G - 0.66, z1 + 0.82, 0.5); step();
  } else if (b.kind === 'shrine') {
    m.roof(x0 - 0.5, z0 - 0.4, x1 + 0.5, z1 + 0.55, H, 1.5, b.roof, false, b.wall); step(); m.box(dx - 0.4, 0, z1 + 0.35, dx + 0.4, 0.4, z1 + 0.6, [0.5, 0.33, 0.22]);
    const z = b.y + b.h + 1.1, r = [0.83, 0.27, 0.17];
    [-0.85, 0.85].forEach(o => m.tube(dx + o, 0, z, 1.85, 0.11, 0.09, r, 8)); m.box(dx - 1.05, 1.35, z - 0.06, dx + 1.05, 1.5, z + 0.06, r); m.box(dx - 1.3, 1.82, z - 0.11, dx + 1.3, 2.02, z + 0.11, r); m.box(dx - 1.36, 2.02, z - 0.14, dx + 1.36, 2.1, z + 0.14, [0.2, 0.2, 0.26]);
  } else {
    flat(); step(); m.box(dx - 0.9, 0.95, z1, dx + 0.9, 1.05, z1 + 0.5, rgb(b.roof, 0.75));
    if (b.id === 'station' || b.id === 'cstation') {   // ガラスの丸い屋根
      const R = 1.55, cz = (z0 + z1) / 2, n = 10; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, q = Math.PI * (i + 1) / n, p = (t, x) => [x, H + Math.sin(t) * R * 0.85, cz + Math.cos(t) * R], N = (a + q) / 2, k = 9, W = x1 - x0 - 0.4; for (let j = 0; j < k; j++) { const u0 = x0 + 0.2 + W * j / k, u1 = u0 + W / k, c = [0.2 + (i + j) % 3 * 0.05, 0.5 + (i + j) % 3 * 0.05, 0.84]; m.quad(p(a, u0), p(a, u1), p(q, u1), p(q, u0), [0, Math.sin(N), Math.cos(N)], [0.9, 0.94, 0.97]); const g = 0.05, s2 = 1.012, r = (t, x) => [x, H + Math.sin(t) * R * 0.85 * s2, cz + Math.cos(t) * R * s2]; m.quad(r(a + g * 0.6, u0 + g), r(a + g * 0.6, u1 - g), r(q - g * 0.6, u1 - g), r(q - g * 0.6, u0 + g), [0, Math.sin(N), Math.cos(N)], c); }
        m.tri([x1 - 0.2, H, cz], p(a, x1 - 0.2), p(q, x1 - 0.2), [1, 0, 0], [0.35, 0.6, 0.85]); m.tri([x0 + 0.2, H, cz], p(a, x0 + 0.2), p(q, x0 + 0.2), [-1, 0, 0], [0.35, 0.6, 0.85]); }
    }
    if (b.kind === 'hall') sign(H - 0.52, z1 + 0.06, 1); else sign(1.14, z1 + 0.5, 0.95);
    if (b.kind === 'tower') { m.box(x0 + 0.5, H, z0 + 0.5, x0 + 1.7, H + 0.6, z0 + 1.4, [0.8, 0.83, 0.86]); m.box(x1 - 1.4, H, z0 + 0.6, x1 - 0.6, H + 0.4, z0 + 1.3, [0.72, 0.76, 0.8]); }
    if (b.ant || b.id === 'tower') { const h = b.ant || 2.4; m.tube(dx, H, (z0 + z1) / 2, H + h, 0.06, 0.03, [0.85, 0.35, 0.28], 6); m.ball(dx, H + h, (z0 + z1) / 2, 0.09, 0.09, 0.09, [1, 0.3, 0.2], 6, 4); }
    if (b.crown) {   // 町いちばんの本社：2段の冠と、金の塔
      const g = [0.96, 0.78, 0.32], cz = (z0 + z1) / 2, cx = (x0 + x1) / 2; m.box(x0 + 0.25, H, z0 + 0.25, x1 - 0.25, H + 0.9, z1 - 0.25, [0.5, 0.7, 0.9]); m.box(x0 + 0.15, H + 0.9, z0 + 0.15, x1 - 0.15, H + 1.05, z1 - 0.15, g); m.box(x0 + 0.95, H + 1.05, z0 + 0.8, x1 - 0.95, H + 1.9, z1 - 0.8, [0.62, 0.8, 0.95]); m.box(x0 + 0.85, H + 1.9, z0 + 0.7, x1 - 0.85, H + 2.05, z1 - 0.7, g); m.tube(cx, H + 2.05, cz, H + 4.6, 0.14, 0.03, g, 8); m.ball(cx, H + 4.6, cz, 0.13, 0.13, 0.13, [1, 0.9, 0.5], 8, 6);
    }
    if (SHAPES[b.id]) SHAPES[b.id](m, b, { x0, x1, z0, z1, H, dx });
    if (b.id === 'school') { m.box(dx - 0.75, H, z1 - 0.9, dx + 0.75, H + 1.1, z1 + 0.02, rgb(b.wall)); m.roof(dx - 0.9, z1 - 1.05, dx + 0.9, z1 + 0.17, H + 1.1, 0.6, b.roof, true, b.wall); m.tube(dx, H + 0.55, z1 + 0.02, H + 0.56, 0.01, 0.01, ONE, 4); m.box(dx - 0.28, H + 0.27, z1 + 0.02, dx + 0.28, H + 0.83, z1 + 0.05, [1, 1, 0.97], true); m.box(dx - 0.02, H + 0.53, z1 + 0.05, dx + 0.02, H + 0.76, z1 + 0.07, [0.2, 0.2, 0.3]); m.box(dx, H + 0.53, z1 + 0.05, dx + 0.16, H + 0.57, z1 + 0.07, [0.2, 0.2, 0.3]); }
  }
}
// 町の顔になる建物の形：役場の時計台・図書館の丸屋根・美術館の柱・映画館のひさし
const SHAPES = {
  cityhall(m, b, { z0, z1, H, dx }) {
    const z = (z0 + z1) / 2 + 0.5, w = 0.72, wall = rgb(b.wall), rim = [0.96, 0.95, 0.91], T = H + 2; m.box(dx - w, H, z - w, dx + w, T, z + w, wall); [H + 0.12, T - 0.1].forEach(y => m.box(dx - w - 0.08, y, z - w - 0.08, dx + w + 0.08, y + 0.14, z + w + 0.08, rim));
    m.roof(dx - w - 0.16, z - w - 0.16, dx + w + 0.16, z + w + 0.16, T, 1.1, '#4f7f86', true, b.wall); m.tube(dx, T + 1, z, T + 1.6, 0.035, 0.015, [0.86, 0.74, 0.4], 5);
    const y = H + 1.15, f = z + w; m.box(dx - 0.46, y - 0.46, f, dx + 0.46, y + 0.46, f + 0.04, [0.36, 0.34, 0.32]); m.box(dx - 0.39, y - 0.39, f + 0.04, dx + 0.39, y + 0.39, f + 0.06, [1, 0.98, 0.9], true); m.box(dx - 0.03, y - 0.03, f + 0.06, dx + 0.03, y + 0.3, f + 0.08, [0.2, 0.2, 0.3]); m.box(dx - 0.03, y - 0.03, f + 0.06, dx + 0.22, y + 0.03, f + 0.08, [0.2, 0.2, 0.3]);
  },
  library(m, b, { z0, z1, H, dx }) {
    const z = (z0 + z1) / 2; m.tube(dx, H, z, H + 0.5, 1.35, 1.35, [0.95, 0.94, 0.9], 16); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m.box(dx + Math.sin(a) * 1.33 - 0.09, H + 0.12, z + Math.cos(a) * 1.33 - 0.06, dx + Math.sin(a) * 1.33 + 0.09, H + 0.4, z + Math.cos(a) * 1.33 + 0.06, [0.5, 0.66, 0.8], true); }
    m.ball(dx, H + 0.48, z, 1.42, 1.15, 1.42, [0.38, 0.62, 0.54], 16, 6, 0.5); m.tube(dx, H + 1.58, z, H + 1.85, 0.2, 0.18, [0.95, 0.94, 0.9], 8); m.ball(dx, H + 1.84, z, 0.22, 0.24, 0.22, [0.86, 0.74, 0.4], 8, 4, 0.5);
  },
  museum(m, b, { x0, x1, z1, H, dx }) {
    const st = [0.95, 0.94, 0.91], h = Math.min(H - 0.62, 2.3), W = Math.min(1.9, (x1 - x0) / 2 - 0.1); [-1, -0.45, 0.45, 1].forEach(o => { const X = dx + o * (W - 0.15); m.tube(X, 0, z1 + 0.3, h, 0.13, 0.11, st, 9); m.box(X - 0.18, 0, z1 + 0.12, X + 0.18, 0.1, z1 + 0.48, st); });
    m.box(dx - W - 0.1, h, z1, dx + W + 0.1, h + 0.14, z1 + 0.5, st);
  },
  cinema(m, b, { x0, x1, z1, H, dx }) {
    m.box(dx - 1.7, 1.0, z1, dx + 1.7, 1.16, z1 + 0.62, [0.62, 0.2, 0.26]); for (let i = 0; i < 12; i++) m.box(dx - 1.62 + i * 0.29, 1.03, z1 + 0.62, dx - 1.5 + i * 0.29, 1.13, z1 + 0.66, [1, 0.88, 0.5], true);
    [[x0 + 0.42, 0], [x1 - 0.42, 1]].forEach(([X]) => { m.box(X - 0.3, 0.5, z1, X + 0.3, 1.5, z1 + 0.07, [0.3, 0.2, 0.24]); m.box(X - 0.23, 0.57, z1 + 0.07, X + 0.23, 1.43, z1 + 0.09, [0.98, 0.86, 0.6], true); });
  },
};
// れんが道の商店街：名前の入った門と、赤い門、両がわの花だん
function streetMesh(m, uv) {
  const y = STREET, red = [0.79, 0.32, 0.2], wt = [0.93, 0.94, 0.95];
  [13.72, 16.12].forEach(x => { m.box(x, 0, y - 0.32, x + 0.16, 2.25, y - 0.16, wt); m.box(x - 0.06, 0, y - 0.38, x + 0.22, 0.26, y - 0.1, red); }); m.box(13.6, 2.2, y - 0.36, 16.4, 2.76, y - 0.12, red); m.quad([13.75, 2.27, y - 0.11], [16.25, 2.27, y - 0.11], [16.25, 2.69, y - 0.11], [13.75, 2.69, y - 0.11], [0, 0, 1], ONE, uv.gate); m.ball(15, 2.76, y - 0.24, 0.3, 0.3, 0.12, [0.98, 0.86, 0.5], 10, 4, 0.5);
  [5.6, 24.2].forEach(x => { [0, 1.9].forEach(o => m.box(x + 0.05, 0, y + 0.02 + o, x + 0.2, 2.05, y + 0.16 + o, wt)); m.box(x, 2, y - 0.05, x + 0.25, 2.3, y + 2.13, red); m.box(x - 0.03, 2.3, y + 0.75, x + 0.28, 2.62, y + 1.35, [0.98, 0.9, 0.6]); });
  for (let x = 0.8; x < MAP_W - 0.4; x += 1.9) [0.02, 1.98].forEach((o, j) => { const X = x + j * 0.9, z = y + o; if (ROAD_X.some(r => X > r - 0.4 && X < r + 2.4) || !j && BUILDINGS.some(b => built(b) && b.y + b.h === y && Math.abs(X - doorOf(b).x - 0.5) < 0.95)) return; m.ball(X, 0.12, z, 0.2, 0.18, 0.14, [[0.93, 0.5, 0.56], [0.96, 0.78, 0.35], [0.98, 0.95, 0.9]][Math.floor(x + j) % 3], 6, 4); m.box(X - 0.24, 0, z - 0.14, X + 0.24, 0.13, z + 0.14, [0.6, 0.42, 0.3]); });
}
function parkMesh(m) {
  const { cx, cz } = PARK, st = [0.86, 0.87, 0.89]; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; m.ball(cx + Math.cos(a) * 2.08, 0.05, cz + Math.sin(a) * 1.08, 0.17, 0.12, 0.17, [0.74, 0.73, 0.7], 6, 3); }
  m.tube(cx, 0, cz, 0.5, 0.12, 0.1, st, 8); m.tube(cx, 0.42, cz, 0.52, 0.48, 0.52, st, 12); m.ball(cx, 0.62, cz, 0.14, 0.32, 0.14, [0.78, 0.92, 0.98], 8, 5); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.ball(cx + Math.cos(a) * 0.5, 0.42, cz + Math.sin(a) * 0.5, 0.06, 0.16, 0.06, [0.78, 0.92, 0.98], 5, 3); }
  [[-1.35, -0.45], [1.3, 0.5], [1.5, -0.35]].forEach(([a, b]) => m.tube(cx + a, 0, cz + b, 0.03, 0.17, 0.17, [0.33, 0.62, 0.4], 8)); m.ball(cx + 1.3, 0.1, cz + 0.5, 0.08, 0.08, 0.08, [0.96, 0.72, 0.8], 6, 4);
  [[-6.4, 0.75], [5.3, 0.75], [-3.9, -2.55], [2.8, -2.55]].forEach(([a, b]) => { const x = cx + a, z = cz + b; m.box(x, 0.2, z, x + 1.1, 0.27, z + 0.3, [0.72, 0.51, 0.33]); m.box(x, 0.32, z - 0.06, x + 1.1, 0.55, z, [0.66, 0.46, 0.3]); [0.08, 0.95].forEach(o => m.box(x + o, 0, z, x + o + 0.08, 0.2, z + 0.28, [0.35, 0.35, 0.4])); });
}
// 育った建物のかざり：のぼり（1〜）・屋上の庭（3〜）・夜に光るふち（4）。工事中は足場をかける
function addGrown(m, b) {
  const x0 = b.x + WALL_IN, x1 = b.x + b.w - WALL_IN, z0 = b.y + WALL_IN, z1 = b.y + b.h - WALL_IN, H = b.tall, dx = doorOf(b).x + 0.5, up = b.up, flatTop = up >= 3 || b.kind === 'tower' || b.kind === 'hall' || b.kind === 'shop' && up >= 2;
  if (b.work) {
    const c = [0.93, 0.72, 0.26], s = [0.78, 0.82, 0.87], a = 0.3; for (let x = x0 - a, n = Math.round((x1 - x0) / 1.1), i = 0; i <= n; i++) { const X = x + (x1 - x0 + a * 2 - 0.06) * i / n; m.box(X, 0, z1 + a, X + 0.06, H + 0.7, z1 + a + 0.06, s); m.box(X, 0, z0 - a, X + 0.06, H + 0.7, z0 - a + 0.06, s); }
    for (let y = 0.95; y < H + 0.7; y += 0.95) { m.box(x0 - a, y, z1 + a - 0.02, x1 + a, y + 0.05, z1 + a + 0.08, c); m.box(x0 - a, y, z0 - a, x1 + a, y + 0.05, z0 - a + 0.08, c); [x0 - a, x1 + a - 0.06].forEach(X => m.box(X, y, z0 - a, X + 0.06, y + 0.05, z1 + a, c)); }
  }
  if (!up) return;
  if (b.kind === 'shop' || b.kind === 'sento') [-1, 1].forEach(s => { const X = dx + s * Math.min(1.15, b.w / 2 - 0.35), c = rgb(b.roof, 1.1); m.box(X - 0.015, 0, z1 + 0.55, X + 0.015, 1.25, z1 + 0.58, [0.9, 0.91, 0.93]); m.box(X, 0.4, z1 + 0.555, X + s * 0.26, 1.2, z1 + 0.575, c); });
  if (b.kind === 'shrine') for (let i = 0; i < up; i++) [-1, 1].forEach(s => { const X = dx + s * (0.95 + i * 0.36), Z = z1 + 0.42; m.box(X - 0.05, 0, Z - 0.05, X + 0.05, 0.42, Z + 0.05, [0.62, 0.63, 0.65]); m.box(X - 0.1, 0.42, Z - 0.1, X + 0.1, 0.62, Z + 0.1, [1, 0.9, 0.66], true); m.box(X - 0.14, 0.62, Z - 0.14, X + 0.14, 0.68, Z + 0.14, [0.5, 0.52, 0.55]); });
  if (flatTop && up >= 3) { const n = Math.max(2, Math.round(b.w * 0.7)); m.box(x0 + 0.25, H + 0.01, z1 - 0.75, x1 - 0.25, H + 0.06, z1 - 0.2, [0.45, 0.72, 0.26]); for (let i = 0; i < n; i++) { const X = x0 + 0.5 + (x1 - x0 - 1) * i / (n - 1); m.ball(X, H + 0.36, z1 - 0.47, 0.24, 0.26, 0.22, i % 2 ? [0.3, 0.62, 0.18] : [0.42, 0.74, 0.22], 7, 5); } }
  if (up >= UP_MAX) { const n = Math.round((x1 - x0) / 0.42), y = flatTop ? H + 0.26 : H - 0.16, z = flatTop ? z1 + 0.02 : z1 + 0.3; for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n; m.box(X - 0.045, y, z, X + 0.045, y + 0.09, z + 0.09, [1, 0.86, 0.45], true); } if (flatTop) { m.tube(dx, H, (z0 + z1) / 2, H + 1.1, 0.04, 0.03, [0.86, 0.7, 0.3], 6); m.ball(dx, H + 1.2, (z0 + z1) / 2, 0.16, 0.16, 0.16, [1, 0.82, 0.32], 8, 6); } }
}
function addTree(m, x, z, seed, round, cherry, low) {
  const s = 0.88 + rnd(seed, 5) * 0.35, [g1, g2, g3] = Array.isArray(cherry) ? cherry : cherry ? [[0.95, 0.62, 0.74], [1, 0.78, 0.86], [1, 0.88, 0.93]] : [[0.24, 0.56, 0.12], [0.42, 0.74, 0.18], [0.56, 0.84, 0.26]];
  m.tube(x, 0, z, 0.6 * s, 0.12, 0.09, [0.52, 0.35, 0.23], 6);
  if (low) { m.ball(x, 0.95 * s, z, 0.52 * s, 0.46 * s, 0.52 * s, g1, 6, 4); m.ball(x + 0.1, 1.25 * s, z + 0.1, 0.38 * s, 0.34 * s, 0.38 * s, g2, 6, 3); return; }
  if (!round && rnd(seed, 9) > 1) { [[0.45, 0.62], [0.85, 0.48], [1.2, 0.32]].forEach(([y, r], i) => m.tube(x, y * s, z, (y + 0.72) * s, r * s, 0.02, i % 2 ? g2 : g1, 8)); return; }
  m.ball(x, 0.95 * s, z, 0.52 * s, 0.42 * s, 0.52 * s, g1, 9, 5); for (let i = 0; i < 5; i++) { const a = i * 1.257 + seed; m.ball(x + Math.cos(a) * 0.32 * s, (1.02 + (i % 2) * 0.12) * s, z + Math.sin(a) * 0.32 * s, 0.28 * s, 0.26 * s, 0.28 * s, i % 2 ? g1 : g2, 7, 4); } m.ball(x + 0.03, 1.36 * s, z + 0.05, 0.34 * s, 0.3 * s, 0.34 * s, g3, 8, 5);
}
// 看板のはば（まん中からはしまで）。家には看板がない
const signHalf = b => b.kind === 'house' || b.kind === 'lot' ? 0 : Math.min(b.w - 0.3, 4.4) / 2 * (b.kind === 'apart' ? 0.56 : b.kind === 'sento' ? 0.5 : 0.98);
// 街灯が建物の名前や入口の前に立たないように、いちばん近いすきまへずらす。すきまがなければ立てない
function offSigns(lamps, list, roads) {
  const near = y => list.filter(b => built(b) && y + 0.5 > b.y + b.h - 0.3 && y + 0.5 < b.y + b.h + 2);
  const ok = (x, bs) => !roads.some(r => x > r - 0.25 && x < r + 2.25) && !bs.some(b => Math.abs(x - b.x - b.w / 2) < signHalf(b) + 0.14 || Math.abs(x - doorOf(b).x - 0.5) < 0.6);
  return lamps.map(([x, y]) => { const bs = near(y); for (let d = 0; d < 3; d += 0.1) for (const s of [d, -d]) if (ok(x + 0.5 + s, bs)) return [x + s, y]; return null; }).filter((p, i, a) => p && !a.slice(0, i).some(q => q && q[1] === p[1] && Math.abs(q[0] - p[0]) < 1));
}
function addLamps(m, list) {
  list.forEach(([x, y]) => { const X = x + 0.5, Z = y + 0.5; m.tube(X, 0, Z, 1.45, 0.05, 0.035, [0.3, 0.33, 0.4], 6); m.box(X - 0.13, 1.42, Z - 0.13, X + 0.13, 1.68, Z + 0.13, [1, 0.95, 0.78], true); m.box(X - 0.17, 1.68, Z - 0.17, X + 0.17, 1.74, Z + 0.17, [0.3, 0.33, 0.4]); });
}
// 動かないもの全部（建物・木・街灯・橋など）を1つの形にまとめる
function makeTownMesh(uv) {
  const m = new Mesh(), f = new Mesh();   // m = 影を落とすもの / f = 地面にはりつくもの（川・線路）
  BUILDINGS.forEach(b => {
    if (built(b)) { addBuilding(m, b, uv); if (b.id === 'mall') mallMesh(m, b); boardMesh(m, b, uv); reqMesh(m, b); return addGrown(m, b); }
    if (b.lv >= 1e9) return;
    const x = b.x + b.w / 2, z = b.y + b.h - 0.6; [-0.5, 0.5].forEach(o => m.box(x + o - 0.05, 0, z - 0.05, x + o + 0.05, 0.75, z + 0.05, [0.52, 0.35, 0.23]));
    m.box(x - 0.7, 0.35, z + 0.03, x + 0.7, 0.8, z + 0.1, [1, 0.97, 0.9]); [0.48, 0.6].forEach(y => m.box(x - 0.5, y, z + 0.1, x + 0.5, y + 0.05, z + 0.11, [0.6, 0.5, 0.4]));
  });
  if (plazaOn()) plazaMesh(m);
  yards().forEach(b => yardMesh(m, b));
  townTrees().forEach(([x, y], i) => addTree(m, x + 0.5, y + 0.5, i, false, festTree())); festMesh(m); festDrawn = festKey(festNow());
  memoTrees().forEach(([x, y], i) => { addTree(m, x + 0.5, y + 0.5, i + 3, true, true); m.box(x + 0.66, 0, y + 0.8, x + 0.72, 0.3, y + 0.85, [0.52, 0.35, 0.23]); m.box(x + 0.5, 0.24, y + 0.85, x + 0.88, 0.44, y + 0.89, [1, 0.97, 0.9]); });   // 歴代の主人公の記念の桜
  addLamps(m, townLamps());
  // 川：地面より低い水面と土手
  const [r0, r1] = RIVER, W0 = 0, W1 = MAP_W, wy = -1.2, bank = [0.8, 0.81, 0.8];
  f.quad([W0, wy, r0], [W1, wy, r0], [W1, 0, r0], [W0, 0, r0], [0, 0, 1], bank); f.quad([W0, wy, r1], [W1, wy, r1], [W1, 0, r1], [W0, 0, r1], [0, 0, -1], bank);
  [[0, 6], [8, 14], [16, 22], [24, 30], [32, 38]].forEach(([a, b]) => [r0 - 0.12, r1 + 0.04].forEach(z => { f.box(a, 0.3, z, b, 0.36, z + 0.08, [0.93, 0.94, 0.95]); for (let x = a + 0.1; x < b; x += 0.75) f.box(x, 0, z + 0.01, x + 0.05, 0.3, z + 0.07, [0.93, 0.94, 0.95]); }));
  [6, 22, 30].forEach(x => { f.box(x, -0.32, r0, x + 2, -0.01, r1, [0.74, 0.76, 0.78]); [x - 0.1, x + 1.92].forEach(X => { m.box(X, -0.2, r0 - 0.4, X + 0.18, 0.4, r1 + 0.4, [0.9, 0.91, 0.92]); [r0 - 0.5, r1 + 0.3].forEach(z => m.box(X - 0.04, 0, z, X + 0.22, 0.55, z + 0.22, [0.95, 0.96, 0.96])); }); m.box(x + 0.1, -1.2, r0 + 1.35, x + 1.9, -0.3, r0 + 1.65, [0.72, 0.74, 0.76]); });
  f.box(14, 0, r0 - 0.35, 16, 0.4, r0 - 0.25, [0.9, 0.88, 0.82]); f.box(14, 0, r1 + 0.25, 16, 0.4, r1 + 0.35, [0.9, 0.88, 0.82]);
  streetMesh(m, uv); parkMesh(m); lotMesh(m);
  // 線路とホーム
  f.box(-60, -0.05, -3.3, MAP_W + 70, 0.06, -1.5, [0.68, 0.63, 0.56]); for (let x = -40; x < MAP_W + 40; x += 0.7) f.box(x, 0.06, -3.1, x + 0.22, 0.1, -1.7, [0.5, 0.36, 0.26]);
  [-2.85, -1.98].forEach(z => f.box(-60, 0.1, z, MAP_W + 70, 0.17, z + 0.06, [0.75, 0.78, 0.82])); m.box(20, 0, -1.4, 32, 0.32, -0.4, [0.8, 0.78, 0.74]); m.box(20, 0.32, -1.4, 32, 0.33, -1.25, [0.95, 0.8, 0.3]);
  m.box(23, 1.55, -1.3, 30, 1.66, -0.4, rgb('#4b78ad')); [23.4, 26.5, 29.5].forEach(x => m.box(x, 0.32, -0.7, x + 0.1, 1.55, -0.6, [0.6, 0.62, 0.66]));
  for (let x = -2; x < 20; x += 1.1) m.box(x, 0, -1.25, x + 0.08, 0.42, -1.17, [0.93, 0.92, 0.88]); m.box(-2, 0.3, -1.24, 20, 0.36, -1.19, [0.93, 0.92, 0.88]);
  return { m, f };
}
function makeTrainMesh() {
  const m = new Mesh();
  for (let k = 0; k < 3; k++) {
    const x = k * 4.6; m.box(x, 0.3, -2.95, x + 4.4, 1.5, -1.75, [0.95, 0.94, 0.9]); m.box(x + 0.05, 1.5, -2.85, x + 4.35, 1.6, -1.85, [0.7, 0.73, 0.77]); m.box(x - 0.005, 0.42, -2.96, x + 4.405, 0.62, -1.74, [0.16, 0.42, 0.78]);
    for (let i = 0; i < 5; i++) m.box(x + 0.2 + i * 0.84, 0.82, -2.97, x + 0.84 + i * 0.84, 1.24, -1.73, [0.2, 0.34, 0.52], true); m.box(x + 0.3, 0.16, -2.8, x + 4.1, 0.3, -1.9, [0.25, 0.26, 0.3]);
  }
  return m;
}
// ---- 人（正面は +z）----
function makePersonMesh(p) {
  const m = new Mesh(), c = rgb(p.c), hair = rgb(p.hair), skin = [0.97, 0.82, 0.67], eye = [0.16, 0.16, 0.22];
  if (p.dog) {
    const pale = rgb(p.hair); m.ball(0, 0.29, -0.05, 0.145, 0.14, 0.25, c, 10, 7); m.ball(0, 0.25, 0.08, 0.12, 0.12, 0.13, pale, 8, 6); [-0.08, 0.08].forEach(x => [-0.2, 0.1].forEach(z => { m.tube(x, 0, z, 0.24, 0.042, 0.05, c, 6); m.ball(x, 0.03, z + 0.02, 0.048, 0.035, 0.055, pale, 6, 4); }));
    m.ball(0, 0.48, 0.19, 0.155, 0.145, 0.14, c, 10, 7); m.ball(0, 0.435, 0.31, 0.078, 0.066, 0.075, pale, 8, 5); m.ball(0, 0.465, 0.38, 0.026, 0.02, 0.018, eye, 6, 4); [-0.062, 0.062].forEach(x => m.ball(x, 0.515, 0.312, 0.021, 0.028, 0.015, eye, 6, 4));
    [-1, 1].forEach(s => { if (p.ear) m.tube(s * 0.1, 0.57, 0.17, 0.73, 0.06, 0.006, c, 6); else m.ball(s * 0.155, 0.47, 0.17, 0.04, 0.11, 0.065, p.hair === '#f3e6d2' ? rgb(p.c, 0.75) : pale, 7, 5); });
    m.ball(0, 0.44, -0.29, 0.05, 0.12, 0.055, c, 7, 5); m.ball(0, 0.53, -0.25, 0.05, 0.05, 0.06, pale, 7, 5); m.box(-0.1, 0.355, 0.1, 0.1, 0.395, 0.19, [0.85, 0.3, 0.28]); return m;
  }
  if (p.cat) {
    m.ball(0, 0.2, -0.05, 0.14, 0.14, 0.24, c, 9, 6); m.ball(0.02, 0.27, -0.12, 0.12, 0.09, 0.13, hair, 8, 5); m.ball(0, 0.36, 0.2, 0.15, 0.135, 0.13, c, 9, 6);
    [-0.09, 0.09].forEach(x => { m.tube(x, 0.44, 0.19, 0.57, 0.06, 0.005, x < 0 ? hair : c, 5); m.ball(x * 0.7, 0.37, 0.32, 0.022, 0.03, 0.015, eye, 5, 4); });
    m.tube(0, 0.24, -0.3, 0.6, 0.035, 0.03, hair, 5); m.ball(0, 0.335, 0.33, 0.02, 0.015, 0.015, [0.9, 0.5, 0.5], 5, 3); return m;
  }
  m.tube(0, 0.17, 0, 0.5, 0.2, 0.15, c, 10); m.ball(0, 0.5, 0, 0.15, 0.06, 0.15, c, 10, 4);
  [-1, 1].forEach(s => { m.ball(s * 0.2, 0.36, 0.02, 0.06, 0.13, 0.065, rgb(p.c, 0.9), 6, 5); m.ball(s * 0.215, 0.235, 0.03, 0.045, 0.045, 0.045, skin, 6, 4); m.ball(s * 0.1, 0.715, 0.245, 0.028, 0.042, 0.02, eye, 6, 4); m.ball(s * 0.17, 0.66, 0.2, 0.035, 0.022, 0.02, [0.95, 0.62, 0.55], 6, 3); });
  m.ball(0, 0.74, 0.01, 0.265, 0.25, 0.255, skin, 12, 8); m.ball(0, 0.8, -0.045, 0.285, 0.25, 0.265, hair, 12, 8); m.ball(0.06, 0.93, 0.13, 0.17, 0.08, 0.12, hair, 8, 5);
  if (p.wear) wearParts(m, p);
  if (p.small) m.box(-0.14, 0.24, -0.29, 0.14, 0.5, -0.15, rgb(p.c === '#e88aa0' ? '#c9404a' : '#33384a'));
  return m;
}
function makeLegMesh([cloth, shoe] = [[0.23, 0.25, 0.32], [0.3, 0.2, 0.17]]) { const m = new Mesh(); m.box(-0.055, -0.19, -0.06, 0.055, 0.02, 0.06, cloth); m.box(-0.06, -0.2, -0.06, 0.06, -0.14, 0.1, shoe); return m; }
function makeUmbrellaMesh() { const m = new Mesh(); m.tube(0.16, 0.4, 0.12, 1.3, 0.015, 0.015, [0.35, 0.37, 0.42], 5); m.ball(0.1, 0.98, 0.06, 0.52, 0.32, 0.52, ONE, 10, 4, 0.5); return m; }
function makeCarMesh(kind) {                 // 前が +x。色は塗るときにかける
  const m = new Mesh(), g2 = [0.35, 0.45, 0.55];
  if (kind) {                            // 自分の車：軽は短く背が高い、スポーツは長くて低い
    const [L, H, a, b] = { kei: [0.46, 0.68, -0.4, 0.24], family: [0.64, 0.66, -0.56, 0.3], sport: [0.68, 0.44, -0.34, 0.16], ev: [0.66, 0.57, -0.5, 0.3], camper: [0.8, 0.98, -0.78, 0.36] }[kind], B = kind === 'sport' ? 0.29 : 0.36;
    m.box(-L, 0.12, -0.28, L, B, 0.28, ONE); m.box(a, B, -0.24, b, H, 0.24, ONE); m.box(a + 0.06, B + 0.02, -0.25, b - 0.05, H - 0.04, 0.25, g2); m.box(a - 0.01, B + 0.02, -0.2, b + 0.01, H - 0.04, 0.2, g2);
    if (kind === 'ev') m.box(-0.3, 0.57, -0.2, 0.14, 0.575, 0.2, [0.12, 0.16, 0.24]);       // ガラスの屋根
    if (kind === 'camper') { m.box(a, 0.76, -0.255, 0.56, 1.02, 0.255, ONE); m.box(0.555, 0.82, -0.16, 0.565, 0.95, 0.16, g2); m.box(a + 0.05, 0.42, -0.262, b - 0.05, 0.5, 0.262, [0.86, 0.5, 0.28]); m.box(-0.5, 1.02, -0.12, -0.2, 1.07, 0.12, [0.7, 0.74, 0.78]); }       // 前に出た寝床と、横の帯
    if (kind === 'sport') { m.box(-L, 0.4, -0.27, -L + 0.12, 0.44, 0.27, ONE); [-0.2, 0.2].forEach(z => m.box(-L + 0.03, B, z - 0.02, -L + 0.08, 0.4, z + 0.02, ONE)); }
    [-L * 0.6, L * 0.6].forEach(x => m.box(x - 0.12, 0, -0.3, x + 0.12, 0.23, 0.3, [0.16, 0.16, 0.2])); [-0.18, 0.18].forEach(z => { m.box(L - 0.02, 0.2, z - 0.06, L + 0.015, 0.28, z + 0.06, [1, 0.97, 0.8], true); m.box(-L - 0.015, 0.2, z - 0.06, -L + 0.02, 0.28, z + 0.06, [0.85, 0.25, 0.2], true); });
    return m;
  }
  m.box(-0.62, 0.13, -0.27, 0.62, 0.36, 0.27, ONE); m.box(-0.42, 0.36, -0.23, 0.3, 0.57, 0.23, ONE); m.box(-0.36, 0.39, -0.24, 0.24, 0.53, 0.24, g2); m.box(-0.43, 0.39, -0.19, 0.31, 0.53, 0.19, g2);
  [-0.36, 0.36].forEach(x => m.box(x - 0.12, 0, -0.29, x + 0.12, 0.22, 0.29, [0.16, 0.16, 0.2])); [-0.18, 0.18].forEach(z => { m.box(0.6, 0.22, z - 0.06, 0.635, 0.3, z + 0.06, [1, 0.97, 0.8], true); m.box(-0.635, 0.22, z - 0.06, -0.6, 0.3, z + 0.06, [0.85, 0.2, 0.18]); });
  return m;
}

function makeBusMesh() { const m = new Mesh(); m.box(-1.2, 0.16, -0.33, 1.2, 0.95, 0.33, ONE); m.box(-1.1, 0.5, -0.34, 1.1, 0.82, 0.34, [0.18, 0.28, 0.4], true); m.box(-1.21, 0.48, -0.28, 1.21, 0.84, 0.28, [0.18, 0.28, 0.4]); [-0.75, 0.75].forEach(x => m.box(x - 0.16, 0, -0.35, x + 0.16, 0.28, 0.35, [0.13, 0.13, 0.17])); return m; }
