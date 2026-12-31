// 駐車場と、東の区画（x=32〜37）。家の車は、いちばん近い駐車場にとめる
// [左, 上, はば, おく行き, 1=大きな駐車場（いつもある。小さいほうは、建物を上に動かすとなくなる）]
const LOTS = [[0, 16, 6, 2], [24, 16, 6, 2], [8, 47, 6, 2], [32, 8, 6, 5, 1], [32, 33, 6, 5, 1]], DOGRUN = { x: 32, y: 24, w: 6, h: 5, gate: { x: 32, y: 26 } };
const HEDGE = [24, 28].flatMap(y => [0, 1, 2, 3, 4, 5].map(i => [DOGRUN.x + i, y])).concat([[37, 25], [37, 26], [37, 27]]), lotBox = l => ({ x: l[0], y: l[1], w: l[2], h: l[3] });
const eastKept = (x, y) => inBox(DOGRUN, x, y) || LOTS.some(l => l[4] && inBox(lotBox(l), x, y));       // 建物を置けない所
const lotsIn = L => { const s = solids(L); if (plazaOn(L)) s.push(null); return LOTS.filter(l => l[4] || !s.some(b => !b ? over(PLAZA, lotBox(l)) : over(boxOf(b, L[b.id]), lotBox(l)) || inBox(lotBox(l), ...frontOf(b, L[b.id])))); };
let lotsNow = LOTS;
// とめる所のまんなか [x, z, 向き]。大きいほうは、通り道をはさんで2列
const slotsOf = l => Array.from({ length: l[4] ? 12 : 6 }, (_, i) => [l[0] + i % 6 + 0.5, l[1] + (i > 5 ? 4.05 : 1), i > 5 ? Math.PI / 2 : -Math.PI / 2]);
const OTHERS = [0, 4, 7, 10], CAR_TINT = [[0.95, 0.96, 0.97], [0.25, 0.32, 0.42], [0.62, 0.67, 0.73], [0.72, 0.28, 0.24], [0.2, 0.42, 0.7]];       // ご近所さんの車がある所
const ownPad = () => { const b = homeB(); return S.home === 'house' && b.x === b.x0 && b.y === b.y0 ? b : null; };       // 一軒家は、庭の横に自分の駐車場がある
// 家にある自分の車ぜんぶ [[車, x, z, 向き]]。1台目は、いま乗る車（会社へ乗って行っているときは、そこが空く）
function homeCars() {
  const d = doorOf(homeB()), way = l => Math.hypot(l[0] + 3 - d.x, l[1] + l[3] / 2 - d.y) + (l[1] === 16 ? 8 : 0), near = lotsNow.slice().sort((a, b) => way(a) - way(b)), slots = near.flatMap(l => slotsOf(l).filter((_, i) => !OTHERS.includes(i)).slice(0, l[4] ? 8 : 4)), pad = ownPad();
  if (pad) slots.unshift([pad.x + 5, pad.y + 2.2, -Math.PI / 2]); const out = homeSlots() + S.parks, all = allCars();       // ガレージに入れた分は、外からは見えない
  return all.slice(0, Math.max(1, out)).map((c, i) => [c, ...slots[i]]).filter(v => v[0] !== S.car || S.carAt === 'home');
}
function lotLines(c, l) {
  const [x, y, w, h, big] = l; rr(c, x + 0.02, y + 0.06, w - 0.04, h - 0.1, 0.12, '#d4d7da'); rr(c, x + 0.1, y + 0.14, w - 0.2, h - 0.26, 0.08, '#6b7280'); c.fillStyle = '#f4f1e8';
  (big ? [y + 0.2, y + 3.25] : [y + 0.25]).forEach(z => { for (let i = 0; i <= 6; i++) c.fillRect(clamp(x + i - 0.03, x + 0.14, x + w - 0.2), z, 0.06, 1.5); });
  if (big) { c.lineWidth = 0.07; c.strokeStyle = '#f4f1e8'; [[x + 1.6, 1], [x + 4.4, 1]].forEach(([a]) => { c.beginPath(); c.moveTo(a + 0.6, y + 2.5); c.lineTo(a - 0.5, y + 2.5); c.moveTo(a - 0.2, y + 2.28); c.lineTo(a - 0.5, y + 2.5); c.lineTo(a - 0.2, y + 2.72); c.stroke(); }); }
}
function paintLots(c) {
  lotsNow.forEach(l => lotLines(c, l)); const p = ownPad() || byId('home3'), D = DOGRUN; if (p.x === p.x0 && p.y === p.y0) { rr(c, p.x + 4.3, p.y + 1.1, 1.4, 2, 0.08, '#c9ccd0'); c.fillStyle = '#f4f1e8'; [p.x + 4.36, p.x + 5.58].forEach(x => c.fillRect(x, p.y + 1.2, 0.06, 1.8)); }
  rr(c, D.x, D.y + 0.1, D.w - 0.1, D.h - 0.2, 0.3, '#a9da63'); c.fillStyle = '#ecdfba'; c.fillRect(D.x - 0.1, D.y + 2.1, 1.3, 0.8); c.beginPath(); c.ellipse(D.x + 3.6, D.y + 2.5, 1.5, 0.75, 0, 0, 7); c.fill();
}
const lotPole = (m, X, Z, uv) => { m.tube(X, 0, Z, 1.5, 0.045, 0.045, [0.6, 0.63, 0.68], 6); m.box(X - 0.27, 1.3, Z - 0.03, X + 0.27, 1.84, Z + 0.03, [0.12, 0.4, 0.76]); [[-0.12, 1.4, 0.09, 0.36], [-0.12, 1.67, 0.24, 0.09], [-0.12, 1.51, 0.24, 0.08], [0.06, 1.51, 0.08, 0.25]].forEach(([a, b, w, h]) => m.box(X + a, b, Z + 0.03, X + a + w, b + h, Z + 0.045, [1, 1, 1])); };
function lotMesh(m) {
  lotsNow.forEach((l, n) => {
    slotsOf(l).forEach(([x, z], i) => { const low = i > 5; m.box(x - 0.3, 0, z + (low ? 0.72 : -0.78), x + 0.3, 0.07, z + (low ? 0.8 : -0.7), [0.82, 0.84, 0.86]); if (!OTHERS.includes(i) || rnd(i + n * 5, 3) > 0.85) return; const d = makeCarMesh().d, t = CAR_TINT[(i + n) % 5]; for (let q = 0; q < d.length; q += 11) { const X = d[q], Z = d[q + 2], N = d[q + 3], M = d[q + 5], v = d.slice(q, q + 11); v[0] = x - Z; v[2] = z + X; v[1] = d[q + 1]; v[3] = -M; v[5] = N; for (let k = 0; k < 3; k++) if (d[q + 6] === 1 && d[q + 7] === 1 && d[q + 8] === 1) v[6 + k] = t[k]; m.d.push(...v); } });
    lotPole(m, l[0] + 0.2, l[1] + l[3] - 0.15);
  });
  const leaf = [0.33, 0.62, 0.22], wood = [0.66, 0.46, 0.3]; HEDGE.forEach(([x, y], i) => { m.box(x + 0.03, 0, y + 0.22, x + 0.97, 0.42, y + 0.78, leaf); if (i % 2) m.ball(x + 0.5, 0.45, y + 0.5, 0.09, 0.08, 0.09, [[0.98, 0.95, 0.9], [0.95, 0.6, 0.66]][i % 4 > 1 ? 1 : 0], 6, 4); });
  const x = DOGRUN.x, y = DOGRUN.y; [0.1, 0.1].forEach((_, i) => { const z = i ? y + 3.15 : y + 1.85; m.box(x, 0, z, x + 0.1, 0.62, z + 0.1, wood); }); m.box(x + 0.02, 0.62, y + 1.8, x + 0.1, 0.92, y + 3.3, [0.98, 0.95, 0.88]); [[2.15, 0], [2.4, 0.14], [2.65, 0]].forEach(([a, b]) => m.ball(x + 0.11, 0.8 - b * 0.2 + 0.04, y + a + 0.05, 0.02, 0.05, 0.05, wood, 6, 4)); m.ball(x + 0.11, 0.7, y + 2.45, 0.02, 0.07, 0.09, wood, 7, 5);
  [[2.2, 1.6], [4.6, 1.6]].forEach(([a, b]) => { [0, 0.9].forEach(o => m.box(x + a + o, 0, y + b, x + a + o + 0.07, 0.4, y + b + 0.07, [0.95, 0.96, 0.97])); m.box(x + a, 0.28, y + b, x + a + 0.97, 0.34, y + b + 0.07, [0.92, 0.42, 0.3]); });       // 小さなハードル
  m.box(x + 3.2, 0.2, y + 3.4, x + 4.8, 0.26, y + 3.75, wood); [3.3, 4.6].forEach(a => m.box(x + a, 0, y + 3.45, x + a + 0.09, 0.2, y + 3.7, wood));
}
