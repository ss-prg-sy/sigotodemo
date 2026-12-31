// オフィス街の見た目：石だたみの並木道と、下の石づくりの高さ（POD）をそろえて整然とならぶビル。場所や会社の入り方は city.js のまま
// b.maru = 上のガラスの色（明るい・もと・中くらい・暗い）と石の色
const POD = 2.75, POD_IN = 0.42, TRIM3 = [0.94, 0.92, 0.87];
// いちょうの並木。秋は金色になる
const ginkgo = () => S && S.day && townMonth(townDay()) > 9 ? [[0.86, 0.6, 0.08], [0.97, 0.76, 0.16], [1, 0.87, 0.35]] : [[0.36, 0.6, 0.12], [0.56, 0.76, 0.2], [0.72, 0.86, 0.32]];

// わくのついた窓。arch=上が丸い
function maruWin(c, l, x, y, w, h, rim, arch, seed) {
  const shape = (q, d, f) => { q.fillStyle = f; q.beginPath(); q.roundRect(x - d, y - d, w + d * 2, h + d * 2, arch ? [w / 2 + d, w / 2 + d, 0.01, 0.01] : 0.01); q.fill(); };
  shape(c, 0.07, rim); shape(c, 0, '#35557f'); c.fillStyle = 'rgba(200,226,250,.35)'; c.fillRect(x + w * 0.08, y + h * 0.25, w * 0.34, h * 0.7); c.fillStyle = rim; c.fillRect(x + w / 2 - 0.018, y, 0.036, h); c.fillRect(x, y + h * 0.42, w, 0.036);
  if (rnd(seed, 3) > 0.3) shape(l, 0, rnd(seed, 6) > 0.5 ? '#ffd98a' : '#ffeec2');
}
function paintMaru(c, l, b, w, h, front) {
  const n = Math.max(3, Math.round(w / 0.86)), cw = w / n, mid = i => Math.abs((i + 0.5) * cw - w / 2) < 0.95, row = (y, wh, rim, arch, no) => { for (let i = 0; i < n; i++) if (!(no && front && mid(i))) maruWin(c, l, i * cw + cw * 0.22, y, cw * 0.56, wh, rim, arch, i * 7 + y * 13 + b.x); };
  const door = () => { if (!front) return; rr(c, w / 2 - 0.72, h - 0.98, 1.44, 0.98, 0.05, '#4a3a30'); [-0.6, 0.04].forEach(o => win(c, l, w / 2 + o, h - 0.86, 0.56, 0.82)); };
  // 下の石づくり
  const top = h - POD, H = POD, wall = b.maru[4];
  c.fillStyle = wall; c.fillRect(0, top, w, H); for (let y = top + 0.3; y < h; y += 0.3) { c.fillStyle = 'rgba(90,75,55,.13)'; c.fillRect(0, y, w, 0.02); }
  const st = 0.86, rows = Math.floor((H - 1.2) / st); for (let r = 0; r < rows; r++) row(h - 1.98 - r * st, 0.56, '#f7f2e8', false, false);
  for (let i = 0; i <= n; i++) { c.fillStyle = '#efe8da'; c.fillRect(clamp(i * cw - 0.06, 0, w - 0.12), top + 0.12, 0.12, H - 0.12); c.fillStyle = 'rgba(80,65,45,.2)'; c.fillRect(clamp(i * cw + 0.06, 0, w), top + 0.12, 0.02, H - 0.12); }
  row(h - 0.98, 0.76, '#f7f2e8', true, true); c.fillStyle = shade(wall, 0.72); c.fillRect(0, h - 0.13, w, 0.13); c.fillStyle = '#f3ecdf'; c.fillRect(0, h - 1.2, w, 0.09); door();
  // 上のガラス：細いたてのわくで、すっと高く見せる
  const [a, d, e, f] = b.maru, g0 = c.createLinearGradient(0, 0, w, top); g0.addColorStop(0, a); g0.addColorStop(0.4, d); g0.addColorStop(0.62, e); g0.addColorStop(1, f); c.fillStyle = g0; c.fillRect(0, 0, w, top);
  const m = Math.round(w / 0.42), mw = w / m; for (let y = 0.05, r = 0; y < top - 0.3; y += 0.58, r++) for (let i = 0; i < m; i++) { const q = rnd(i + b.x * 3, r + (front ? 2 : 7)); if (q > 0.45) { l.fillStyle = q > 0.75 ? '#ffd98a' : '#ffeec2'; l.fillRect(i * mw + 0.05, y + 0.14, mw - 0.1, 0.38); } if (q < 0.3) { c.fillStyle = 'rgba(255,255,255,.17)'; c.fillRect(i * mw, y, mw, 0.58); } c.fillStyle = 'rgba(20,35,60,.2)'; c.fillRect(i * mw, y, mw, 0.1); }
  const fin = b.maru[5] ? 0.13 : 0.055; for (let i = 0; i <= m; i++) { c.fillStyle = b.maru[5] ? '#e9dcc0' : 'rgba(235,243,250,.85)'; c.fillRect(clamp(i * mw - fin / 2, 0, w - fin), 0, fin, top); }
}
function maruMesh(m, b, uv) {
  const x0 = b.x + WALL_IN, x1 = b.x + b.w - WALL_IN, z0 = b.y + WALL_IN, z1 = b.y + b.h - WALL_IN, H = b.tall, F = uv[b.id + 'F'], D = uv[b.id + 'S'], dx = b.x + b.w / 2, cz = (z0 + z1) / 2;
  // 高さ a〜b の分だけ、壁の絵を切りとってはる。i=内がわへ下げる幅
  const walls = (lo, hi, i) => { const cut = U => { const v = y => U[0][1] + (U[3][1] - U[0][1]) * y / H; return [[U[0][0], v(lo)], [U[1][0], v(lo)], [U[1][0], v(hi)], [U[0][0], v(hi)]]; }, f = cut(F), s = cut(D), X0 = x0 + i, X1 = x1 - i, Z0 = z0 + i, Z1 = z1 - i;
    m.quad([X0, lo, Z1], [X1, lo, Z1], [X1, hi, Z1], [X0, hi, Z1], [0, 0, 1], ONE, f); m.quad([X1, lo, Z0], [X0, lo, Z0], [X0, hi, Z0], [X1, hi, Z0], [0, 0, -1], ONE, f); m.quad([X0, lo, Z0], [X0, lo, Z1], [X0, hi, Z1], [X0, hi, Z0], [-1, 0, 0], ONE, s); m.quad([X1, lo, Z1], [X1, lo, Z0], [X1, hi, Z0], [X1, hi, Z1], [1, 0, 0], ONE, s); };
  const ring = (y, h, o, i, c) => { const X0 = x0 + i - o, X1 = x1 - i + o, Z0 = z0 + i - o, Z1 = z1 - i + o; m.box(X0, y, Z1 - 0.16, X1, y + h, Z1, c); m.box(X0, y, Z0, X1, y + h, Z0 + 0.16, c); m.box(X0, y, Z0, X0 + 0.16, y + h, Z1, c); m.box(X1 - 0.16, y, Z0, X1, y + h, Z1, c); }, deck = (y, i, c) => m.quad([x0 + i, y, z1 - i], [x1 - i, y, z1 - i], [x1 - i, y, z0 + i], [x0 + i, y, z0 + i], [0, 1, 0], c);
  const sign = (y, z, w) => { const W = Math.min(b.w - 0.3, 4.4) * w / 2, h = 0.42 * w; m.box(dx - W - 0.05, y - 0.05, z - 0.1, dx + W + 0.05, y + h + 0.05, z - 0.005, [0.24, 0.22, 0.22]); m.quad([dx - W, y, z], [dx + W, y, z], [dx + W, y + h, z], [dx - W, y + h, z], [0, 0, 1], ONE, uv[b.id + 'P']); };
  m.box(dx - 0.8, 0, z1, dx + 0.8, 0.07, z1 + 0.36, [0.83, 0.8, 0.74]);
    walls(0, POD, 0); ring(POD - 0.1, 0.3, 0.12, 0, TRIM3); ring(POD - 0.34, 0.1, 0.05, 0, TRIM3); deck(POD, 0, [0.7, 0.73, 0.72]);
    for (let i = 0; i < 6; i++) m.box(x0 + 0.2 + i * (x1 - x0 - 0.8) / 5, POD, z1 - 0.36, x0 + 0.56 + i * (x1 - x0 - 0.8) / 5, POD + 0.36, z1 - 0.18, [0.34, 0.6, 0.22]);       // 石の屋上の植えこみ
    walls(POD, H, POD_IN); deck(H, POD_IN, ROOFTOP); ring(H - 0.08, 0.5, 0.03, POD_IN, [0.93, 0.95, 0.97]); m.box(x0 + 1.3, H, z0 + 1.1, x1 - 1.3, H + 0.8, z1 - 1.3, [0.78, 0.82, 0.87]);
    if (b.ant) { m.box(x0 + 1.05, H, z0 + 1, x1 - 1.05, H + 1.5, z1 - 1.15, [0.6, 0.76, 0.92]); ring(H + 1.42, 0.14, 0, 1.02, [0.95, 0.96, 0.98]); }
    if (b.ant) { m.tube(dx, H + 1.5, cz, H + 1.5 + b.ant, 0.06, 0.03, [0.85, 0.87, 0.9], 6); m.ball(dx, H + 1.5 + b.ant, cz, 0.09, 0.09, 0.09, [1, 0.3, 0.2], 6, 4); }
    m.box(dx - 1.15, 1.12, z1, dx + 1.15, 1.2, z1 + 0.62, [0.26, 0.27, 0.3]); sign(1.24, z1 + 0.6, 0.95);
}

// ---- 石だたみの並木通り（y=14）と、ビルのあいだをまっすぐのびる通り（x=14）----
const WALKS = [[0, 13.86, 30, 2.28], [12.86, 8.1, 4.28, 5.8], [13.86, 16.1, 2.28, 5.8], [13.86, 0, 2.28, 5.9]];
function paintMaruRoad(c) {
  WALKS.forEach(([x, y, w, h]) => {
    c.fillStyle = '#b3a89a'; c.fillRect(x, y, w, h); const tall = h > w, X = tall ? x + 0.14 : x, Y = tall ? y : y + 0.14, W = tall ? w - 0.28 : w, H = tall ? h : h - 0.28;
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip(); c.fillStyle = '#bdb2a3'; c.fillRect(X, Y, W, H); for (let j = 0; j * 0.25 < H; j++) for (let i = -1; i * 0.5 < W; i++) { const r = rnd(i + x * 7, j + y * 3); c.fillStyle = r > 0.75 ? '#e3d9c9' : r > 0.4 ? '#d6cbba' : r > 0.12 ? '#cbbfae' : '#bfae9d'; c.fillRect(X + i * 0.5 + (j % 2) * 0.25 + 0.015, Y + j * 0.25 + 0.015, 0.47, 0.22); } c.restore();
  });
}
const MARU_ROW = [0, 2, 4, 8, 10, 12, 17, 19, 21, 24, 26, 28];       // 並木（y=16）
function maruStreet(m) {
  const iron = [0.2, 0.23, 0.26];
  MARU_ROW.forEach((x, i) => { if (i % 3 === 2) return; const X = x + 1.12, z = 16.2; if (i % 3) { m.box(X, 0.2, z, X + 0.76, 0.26, z + 0.28, [0.56, 0.4, 0.28]); [X + 0.06, X + 0.64].forEach(a => m.box(a, 0, z + 0.04, a + 0.06, 0.2, z + 0.24, iron)); } else { m.box(X + 0.06, 0, z, X + 0.7, 0.26, z + 0.34, [0.5, 0.48, 0.46]); [0.18, 0.38, 0.58].forEach((o, j) => m.ball(X + o, 0.32, z + 0.17, 0.15, 0.13, 0.14, [[0.93, 0.45, 0.5], [0.98, 0.94, 0.88], [0.72, 0.5, 0.82]][(j + i) % 3], 6, 4)); } });
}
