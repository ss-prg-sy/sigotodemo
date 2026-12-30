// 仕事のミニゲームの場面。町と同じ立体の描き方で、机・会議室・ホワイトボード・サーバー室をつくる
// 場面はどれも「紙 + その上にのせる名札やボタン」。名札の場所は、立体の点を画面の点に直して決める
const guests = {};
const guest = i => guests[i] || (guests[i] = { name: 'お客さま', c: LOOK_C[i * 5 % 14], hair: LOOK_H[i * 3 % 8] });
const NAVY = [0.15, 0.27, 0.5], SKYB = [0.2, 0.5, 0.86], PAPER = [0.98, 0.985, 1], DESK = [0.9, 0.82, 0.69], INK = [0.13, 0.16, 0.25], LEAF = [0.38, 0.7, 0.2];
const jobNight = () => skyTint(S.t).dark > 0.4;

function stage(w, h, parts, see, opt, tags) {
  const d = el('div', 'stage'), c = drawStill(document.createElement('canvas'), w, h, parts, see, opt); d.append(c); d.at = c.at;
  (tags || []).forEach(([p, text, cls]) => { const [x, y] = c.at(p), t = el('span', 'tag' + (cls ? ' ' + cls : ''), text); t.style.left = x + '%'; t.style.top = y + '%'; d.append(t); });
  return d;
}
const boxer = m => (x, y, z, w, h, d, c, g) => m.box(x, y, z, x + w, y + h, z + d, c, g);
// 部屋の土台：床と壁。窓からは、海と町のビルが見える
function jobRoom(m, view) {
  const B = boxer(m), night = jobNight();
  B(-6, -0.1, -2, 12, 0.1, 6, [0.78, 0.84, 0.91]); for (let i = -6; i < 6; i++) for (let j = -2; j < 4; j++) if ((i + j) % 2) B(i, 0, j, 1, 0.004, 1, [0.73, 0.8, 0.88]);
  B(-6, 0, -2.1, 12, 3.4, 0.1, [0.95, 0.96, 0.98]); B(-6, 0, -2, 12, 0.14, 0.03, SKYB);
  if (!view) return B;
  const x0 = -2.9, W = 5.8, y0 = 0.85, H = 1.75; B(x0 - 0.08, y0 - 0.08, -2, W + 0.16, H + 0.16, 0.04, PAPER); B(x0, y0, -1.96, W, H, 0.01, night ? [0.1, 0.14, 0.32] : [0.52, 0.79, 0.98]); B(x0, y0, -1.95, W, 0.42, 0.01, night ? [0.07, 0.14, 0.34] : [0.13, 0.45, 0.76]);
  for (let i = 0; i < 17; i++) { const x = x0 + 0.06 + i * 0.335, h = 0.5 + rnd(i, 4) * 0.95; B(x, y0, -1.94, 0.28, h, 0.01, night ? [0.2, 0.25, 0.45] : rnd(i, 2) > 0.5 ? [0.9, 0.93, 0.96] : [0.32, 0.55, 0.8]); for (let y = 0.08; y < h - 0.08; y += 0.15) [0.04, 0.16].forEach(a => { if (!night || rnd(i + a * 9, y * 40) > 0.4) B(x + a, y0 + y, -1.93, 0.08, 0.08, 0.005, night ? [1, 0.86, 0.5] : [0.35, 0.5, 0.68], night); }); }
  [0.25, 0.5, 0.75].forEach(k => B(x0 + W * k - 0.025, y0, -1.93, 0.05, H, 0.06, PAPER)); return B;
}
function pot(m, x, z) { m.tube(x, 0, z, 0.36, 0.16, 0.22, PAPER, 12); [[0, 0.95, 0], [0.2, 0.75, 0.08], [-0.2, 0.78, 0.04], [0.04, 0.7, 0.18]].forEach(([a, h, b], i) => m.ball(x + a, h, z + b, 0.19, 0.33, 0.19, i % 2 ? [0.3, 0.62, 0.18] : LEAF, 9, 6)); }
// 返事のあとの気持ち。良い = 花 / 困った = あせ
function feel(m, x, y, z, how) {
  if (how > 0) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; m.ball(x + Math.sin(a) * 0.12, y + Math.cos(a) * 0.12, z, 0.085, 0.085, 0.04, [1, 0.62, 0.72], 8, 5); } m.ball(x, y, z + 0.03, 0.07, 0.07, 0.04, [1, 0.85, 0.3], 8, 5); }
  else if (how < 0) [[0, 0, 1], [0.17, -0.08, 0.75]].forEach(([a, b, k]) => { m.ball(x + a, y + b, z, 0.07 * k, 0.08 * k, 0.05, [0.3, 0.68, 1], 8, 6); m.tube(x + a, y + b + 0.03 * k, z, y + b + 0.2 * k, 0.055 * k, 0.004, [0.3, 0.68, 1], 8); });
}
const NIGHT_IN = () => jobNight() ? { night: 1, tint: [1, 0.96, 0.9] } : {};
const inLight = o => Object.assign({ R: 6, bg: [0.86, 0.91, 0.96], amb: [0.8, 0.82, 0.86], sunc: [0.36, 0.33, 0.28], sh: [-0.4, -0.9] }, NIGHT_IN(), o);

// 会議室：机のむこうに、相手がすわっている。who = [{ p, name }]
function meetStage(who, how, tag) {
  const m = new Mesh(), B = jobRoom(m, 1), n = who.length, gap = n > 2 ? 1.45 : 1.3, parts = [{ o: m }], tags = [];
  B(-2.6, 0.66, 0.1, 5.2, 0.09, 1.2, DESK); B(-2.5, 0, 0.2, 5, 0.66, 0.08, [0.85, 0.89, 0.94]); pot(m, -2.9, -1.2); pot(m, 2.9, -1.2);
  who.forEach((w, i) => {
    const x = (i - (n - 1) / 2) * gap; B(x - 0.36, 0.55, -0.72, 0.72, 0.75, 0.09, SKYB);
    parts.push(...bodyParts(w.p, x, how > 0 ? 0.36 : 0.3, -0.3, 0, 1.35).slice(0, 1)); B(x - 0.2, 0.75, 0.45, 0.4, 0.012, 0.5, PAPER); [0.52, 0.62, 0.72].forEach(z => B(x - 0.14, 0.763, z, 0.28, 0.003, 0.03, [0.6, 0.7, 0.82]));
    m.tube(x + 0.42, 0.75, 0.6, 0.92, 0.07, 0.08, i % 2 ? [0.95, 0.72, 0.3] : SKYB, 12); if (how) feel(m, x + 0.45, 1.75, -0.1, how); if (w.name) tags.push([[x, 0.38, 0.3], w.name, tag]);
  });
  return stage(720, 330, parts, { x: 0, y: 1.12, z: 0, yaw: 0, pitch: 0.1, dist: 5.2, tan: 0.2 }, inLight(), tags);
}
// ホワイトボード：終わった順に、ふせんがはられる
function boardStage(n, at, how, text) {
  const m = new Mesh(), B = jobRoom(m), W = 4.2, w = Math.min(0.62, (W - 0.3) / n - 0.1), step = (W - 0.2) / n, tags = [];
  B(-2.85, 0.72, -1.95, W + 0.2, 1.62, 0.05, [0.6, 0.68, 0.78]); B(-2.75, 0.8, -1.9, W, 1.46, 0.02, PAPER); B(-2.6, 0.7, -1.88, 1.1, 0.06, 0.16, [0.6, 0.68, 0.78]); [[NAVY, 0], [[0.85, 0.3, 0.2], 0.3]].forEach(([c, a]) => B(-2.5 + a, 0.76, -1.82, 0.22, 0.05, 0.05, c));
  B(-2.55, 2.02, -1.88, 1.7, 0.07, 0.005, SKYB);
  for (let i = 0; i < n; i++) { const x = -2.65 + step * (i + 0.5) - w / 2, on = i < at; B(x, 1.15, -1.88, w, 0.6, on ? 0.03 : 0.004, on ? [[1, 0.86, 0.4], [0.62, 0.83, 1], [0.72, 0.9, 0.56], [1, 0.74, 0.76], [0.8, 0.76, 1], [1, 0.8, 0.58]][i % 6] : [0.88, 0.92, 0.96]); if (i < n - 1) B(x + w + 0.02, 1.43, -1.88, step - w - 0.04, 0.035, 0.005, i < at - 1 ? SKYB : [0.78, 0.84, 0.9]); tags.push([[x + w / 2, 1.45, -1.85], String(i + 1), on ? 'num on' : 'num']); }
  pot(m, -3.3, -1.3); if (how) feel(m, 2.75, 1.65, -0.9, how); if (text) tags.push([[2.15, 0.02, -0.6], text]);
  return stage(720, 330, [{ o: m }].concat(bodyParts(ME, 2.15, 0, -0.9, how ? -0.2 : -0.5, 1.45)), { x: -0.25, y: 1.2, z: -1, yaw: 0, pitch: 0.08, dist: 6.3, tan: 0.2 }, inLight(), tags);
}
// 割りふり：名前の人が、ほんとうに並んでいる。仕事が山もりの人の横には、書類の山
function assignStage(q, order, how) {
  const m = new Mesh(), B = jobRoom(m, 1), parts = [{ o: m }], tags = [], team = staffNow(); pot(m, 2.9, -1.3);
  order.forEach((t, i) => {
    const name = t.split('：')[0], s = team.find(x => x.p.name === name), x = (i - 1) * 1.65, busy = t.includes('山もり'); parts.push(...bodyParts(s ? s.p : guest(i), x, 0, 0, (1 - i) * 0.18, 1.5));
    if (busy) for (let k = 0; k < 9; k++) B(x + 0.42 + rnd(k, 2) * 0.05, k * 0.11, -0.2 + rnd(k, 5) * 0.05, 0.45, 0.1, 0.36, k % 3 ? PAPER : [0.62, 0.78, 0.95]);
    if (how && t === q.a[0]) feel(m, x + 0.5, 1.5, 0.1, how); tags.push([[x, 0.12, 0.6], name]);
  });
  return stage(720, 330, parts, { x: 0, y: 0.84, z: 0, yaw: 0, pitch: 0.12, dist: 6, tan: 0.2 }, inLight(), tags);
}
// 見積もり：作業の量は青い箱、予備は黄色い箱
function estimateStage(q, order, how) {
  const { men, days, spare } = q.n, m = new Mesh(), B = jobRoom(m), parts = [{ o: m }], all = men * days, col = 10, s = 0.23;
  for (let i = 0; i < all; i++) B(-2.75 + i % col * s, Math.floor(i / col) * s, 0.1, s - 0.025, s - 0.025, s - 0.025, i % 2 ? SKYB : [0.32, 0.6, 0.92]);
  for (let i = 0; i < spare; i++) B(2.35, i * s, 0.1, s - 0.025, s - 0.025, s - 0.025, [1, 0.76, 0.25]);
  for (let i = 0; i < men; i++) parts.push(...bodyParts(i ? guest(i) : ME, 0.02 + i * 1.9 / Math.max(3, men - 1), 0, -0.15 - i % 2 * 0.5, 0, 1.1));
  B(-3, 1.62, -1.98, 6, 0.62, 0.04, NAVY); if (how) feel(m, 2.45, 1.3, 0.1, how);
  return stage(720, 330, parts, { x: 0, y: 1.08, z: 0, yaw: 0, pitch: 0.12, dist: 6.9, tan: 0.2 }, inLight(), [[[-1.63, 1.93, -1.9], '作業 ' + all + '日ぶん', 'flat'], [[0.75, 1.93, -1.9], men + '人', 'flat'], [[2.05, 1.93, -1.9], '予備 ' + spare + '日', 'flat']]);
}
// 自分の机：書類・電卓・パソコン。slips があれば領収書がならぶ
function deskStage(slips, how, far) {
  const m = new Mesh(), B = jobRoom(m, 1), tags = []; B(-2.7, 0.62, -0.75, 5.4, 0.1, 2.2, DESK);
  B(-0.95, 0.72, -0.55, 1.9, 0.03, 0.4, INK); B(-0.06, 0.72, -0.42, 0.12, 0.25, 0.08, INK); B(-0.85, 0.92, -0.42, 1.7, 0.98, 0.07, INK); B(-0.78, 0.99, -0.35, 1.56, 0.84, 0.01, [0.9, 0.95, 1], true); B(-0.78, 1.7, -0.34, 1.56, 0.13, 0.01, SKYB, true);
  [0, 1, 2, 3].forEach(i => { B(-0.68, 1.55 - i * 0.14, -0.34, 0.12, 0.07, 0.01, [[1, 0.76, 0.25], SKYB, [0.45, 0.78, 0.4], [1, 0.6, 0.6]][i], true); B(-0.5, 1.57 - i * 0.14, -0.34, 0.55 + rnd(i, 3) * 0.5, 0.035, 0.01, [0.5, 0.6, 0.74], true); });
  m.tube(1.35, 0.72, -0.1, 0.95, 0.1, 0.11, SKYB, 14); B(-1.95, 0.72, -0.45, 0.62, 0.22, 0.5, [0.62, 0.78, 0.95]); B(-1.92, 0.94, -0.42, 0.56, 0.06, 0.44, PAPER); m.tube(1.95, 0.72, -0.3, 0.92, 0.12, 0.14, PAPER, 12); [[0, 0], [0.12, 0.05], [-0.1, 0.04]].forEach(([a, b]) => m.ball(1.95 + a, 1.08 + b, -0.3, 0.12, 0.2, 0.12, LEAF, 8, 5));
  if (slips) slips.forEach((t, i) => { const x = (i - 1) * 1.5; B(x - 0.5, 0.72, 0.35, 1, 0.015, 0.85, how && i === slips.bad ? [1, 0.9, 0.55] : PAPER); B(x - 0.5, 0.735, 0.35, 1, 0.004, 0.1, SKYB); [0.85, 0.97, 1.09].forEach((z, k) => B(x - 0.4, 0.736, z, 0.8 - k * 0.15, 0.003, 0.035, [0.62, 0.71, 0.82])); tags.push([[x, 0.74, 0.64], t, 'flat dark']); });
  else { B(-0.7, 0.72, 0.15, 1.4, 0.05, 0.45, PAPER); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) B(-0.65 + i * 0.146, 0.77, 0.19 + j * 0.13, 0.12, 0.015, 0.1, [0.78, 0.84, 0.92]); B(0.95, 0.72, 0.25, 0.2, 0.06, 0.32, PAPER); }
  if (how) feel(m, 1.35, 1.55, -0.1, how);
  return stage(720, 330, [{ o: m }], { x: 0, y: slips ? 0.98 : 1.12, z: 0, yaw: 0, pitch: slips ? 0.5 : 0.24, dist: slips ? 5.6 : 4.9, tan: 0.2 }, inLight(), tags);
}
// バグさがし：大きな画面。文字のボタンは、この画面の上にのせる
function screenStage(found, total, grid) {
  const m = new Mesh(), B = jobRoom(m, 1); B(-3, -0.02, -1, 6, 0.12, 2.6, DESK); B(-0.3, 0.1, -0.5, 0.6, 0.3, 0.12, INK); B(-0.6, 0.1, -0.6, 1.2, 0.04, 0.5, INK);
  B(-1.74, 0.34, -0.36, 3.48, 3.3, 0.14, [0.2, 0.25, 0.37]); B(-1.64, 0.52, -0.22, 3.28, 3.04, 0.012, [0.1, 0.14, 0.24]); for (let i = 0; i < total; i++) B(-0.4 + i * 0.18, 0.39, -0.22, 0.1, 0.07, 0.02, i < found ? [0.45, 0.95, 0.6] : [0.4, 0.46, 0.6], i < found);
  B(-1, 0.1, 0.4, 1.7, 0.05, 0.5, PAPER); for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) B(-0.95 + i * 0.146, 0.15, 0.45 + j * 0.14, 0.12, 0.015, 0.11, [0.78, 0.84, 0.92]); B(0.95, 0.1, 0.5, 0.2, 0.06, 0.32, PAPER); m.tube(1.5, 0.1, 0.6, 0.33, 0.1, 0.11, SKYB, 14);
  const d = stage(720, 740, [{ o: m }], { x: 0, y: 1.8, z: 0, yaw: 0, pitch: 0.06, dist: 12.4, tan: 0.15 }, inLight()), a = d.at([-1.6, 3.5, -0.2]), b = d.at([1.6, 0.58, -0.2]);
  Object.assign(grid.style, { left: a[0] + '%', top: a[1] + '%', width: b[0] - a[0] + '%', height: b[1] - a[1] + '%' }); d.append(grid); return d;
}
// サーバー室：ラックそのものを押す。消えた絵・光った絵・まちがいの絵を先に描いて、1台ずつ入れかえる
function rackMesh(mode, hits) {
  const m = new Mesh(), B = boxer(m); B(-5, -0.1, -2, 10, 0.1, 6, [0.3, 0.38, 0.54]); for (let i = -5; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) B(i, 0, j, 1, 0.004, 1, [0.26, 0.34, 0.5]); B(-5, 0, -1.3, 10, 4.4, 0.1, [0.2, 0.28, 0.45]); B(-3.1, 3.42, -0.6, 6.2, 0.08, 0.5, [0.55, 0.65, 0.8]); B(-3, 3.36, 0.1, 6, 0.05, 0.12, [0.7, 0.9, 1], true);
  for (let i = 0; i < 6; i++) {
    const x = -2.94 + i * 0.99, on = mode === 'on' || mode === 'hits' && i < hits * 2, ng = mode === 'ng', c = on ? [0.12, 0.44, 0.42] : ng ? [0.55, 0.2, 0.2] : [0.16, 0.2, 0.31], g = on ? [0.45, 1, 0.7] : ng ? [1, 0.45, 0.35] : [0.3, 0.45, 0.68];
    B(x, 0, -0.9, 0.93, 3.1, 1, [0.26, 0.31, 0.44]); B(x + 0.05, 0.08, 0.1, 0.83, 2.9, 0.02, c, on || ng);
    for (let r = 0; r < 9; r++) { B(x + 0.11, 0.2 + r * 0.27, 0.12, 0.71, 0.2, 0.03, c.map(v => v * 1.35)); [0, 1, 2].forEach(k => B(x + 0.17 + k * 0.1, 0.27 + r * 0.27, 0.15, 0.06, 0.06, 0.01, g, true)); B(x + 0.52, 0.28 + r * 0.27, 0.15, 0.24, 0.035, 0.01, on ? [0.8, 1, 0.9] : [0.5, 0.58, 0.72]); }
  }
  return m;
}
const RACK_SEE = { x: 0, y: 1.66, z: 0, yaw: 0, pitch: 0.05, dist: 12.6, tan: 0.155 }, RACK_OPT = { R: 7, bg: [0.16, 0.23, 0.38], amb: [0.78, 0.84, 0.95], sunc: [0.3, 0.3, 0.3] };
function serverStage(press) {
  const pic = k => drawStill(document.createElement('canvas'), 720, 470, [{ o: rackMesh(k) }], RACK_SEE, RACK_OPT), off = pic(''), set = { on: pic('on'), ng: pic('ng') }, d = el('div', 'stage'), c = document.createElement('canvas'); c.width = 720; c.height = 470; const g = c.getContext('2d'); g.drawImage(off, 0, 0); d.append(c); const lamps = [];
  for (let i = 0; i < 6; i++) {
    const x = -2.94 + i * 0.99, a = off.at([x - 0.03, 3.12, 0.12]), b = off.at([x + 0.96, 0, 0.12]), k = el('button', 'rack', String(i + 1)); k.setAttribute('aria-label', 'ラック' + (i + 1));
    Object.assign(k.style, { left: a[0] + '%', top: a[1] + '%', width: b[0] - a[0] + '%', height: b[1] - a[1] + '%' });
    const px = a[0] * 7.2, py = a[1] * 4.7, pw = (b[0] - a[0]) * 7.2, ph = (b[1] - a[1]) * 4.7; k.light = s => { g.drawImage(s ? set[s] : off, px, py, pw, ph, px, py, pw, ph); k.dataset.s = s || ''; }; k.onclick = () => press(i, k); lamps.push(k); d.append(k);
  }
  d.lamps = lamps; return d;
}
// 残業：進んだぶんだけラックが光る / 書類が片づく / 値段の相談は会議室
function releaseStage(kind, hits, how) {
  if (kind === 'price') return isRemote() ? callView(myCo(), guest(3), 'お客さま') : meetStage([{ p: guest(3), name: 'お客さま' }], how);
  if (kind === 'desk') return deskStage(null, how);
  if (kind === 'kitchen') return kitchenStage(null, how, false, hits); if (kind === 'site') return siteStage([0, 0, 0].slice(0, hits), how);
  return stage(720, 330, [{ o: rackMesh('hits', hits) }].concat(bodyParts(ME, 1.75, 0, 1.5, how ? 0 : 2.6, 1.5), how ? [{ o: (() => { const m = new Mesh(); feel(m, 2.28, 1.6, 1.6, how); return m; })() }] : []), { x: 0, y: 1.3, z: 0.6, yaw: 0, pitch: 0.12, dist: 8.2, tan: 0.17 }, RACK_OPT);
}
// 話を聞く相手。リモートの日は、画面ごしになる
let talkNo = 0;
function talkStage(how, fresh) {
  if (fresh) talkNo = Math.floor(Math.random() * 14); const home = inHouse(), name = home ? '社員さん' : craftOf() ? craftOf().who : 'お客さま', p = guest(talkNo);
  return isRemote() ? callView(myCo(), p, name) : meetStage([{ p, name }], how);
}
const pickStage = (q, order, how) => { const at = NAME_POOL; return meetStage(order.map(t => { const n = t.split('さん')[0]; return { p: guest(Math.max(0, at.indexOf(n)) % 14), name: n + 'さん' }; }), 0); };
const checkStage = (q, order, how) => { const s = order.map(t => t.split(' ')[0]); s.bad = order.indexOf(q.a[0]); return deskStage(s, how); };
// 面接：相手の会社の面接官
const ivStage = (p, name) => (q, order, how) => meetStage([{ p, name }], how);
// 1コマ終わったときの絵
function doneStage(n) {
  const m = new Mesh(); jobRoom(m, 1); pot(m, -2.4, -1.2); pot(m, 2.4, -1.2); if (n === 3) for (let i = 0; i < 46; i++) m.ball(-2.6 + rnd(i, 1) * 5.2, 0.5 + rnd(i, 2) * 1.6, -0.9 + rnd(i, 3) * 1.8, 0.045, 0.045, 0.015, [[1, 0.76, 0.25], [1, 0.55, 0.65], SKYB, [0.45, 0.82, 0.4]][i % 4], 6, 4);
  return stage(720, 300, [{ o: m }].concat(bodyParts(ME, 0, n === 3 ? 0.22 : 0, 0.2, 0, 1.5)), { x: 0, y: 1, z: 0, yaw: 0, pitch: 0.1, dist: 5, tan: 0.2 }, inLight());
}
