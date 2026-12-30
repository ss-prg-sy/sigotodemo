// 町と同じ立体の描き方で、1枚の絵や移動の場面をつくる（部屋・車・人・電車）
// parts = [{ o: 形, M: 配置, mul: 色 }]  see = { x, y, z, yaw, pitch, dist, tan }
function drawStill(cvs, w, h, parts, see, opt) {
  opt = opt || {}; cvs.width = w; cvs.height = h; const c = cvs.getContext('2d');
  if (!gl || gl.isContextLost()) { c.fillStyle = '#dce9f5'; c.fillRect(0, 0, w, h); cvs.at = () => [50, 50]; return cvs; }
  const keep = [Object.assign({}, cam), TAN, vw, vh, view], k = Math.min(1, cv.width / w, cv.height / h), pw = Math.floor(w * k), ph = Math.floor(h * k), night = opt.night ? 1 : 0;
  vw = w; vh = h; TAN = see.tan || 0.25; Object.assign(cam, { x: see.x, y: see.y || 0, z: see.z, yaw: see.yaw, pitch: see.pitch, s: h / 2 / (see.dist * TAN) }); setCamera();
  const mine = [], list = parts.map(p => { if (p.o instanceof Mesh) { const o = upload(p.o); mine.push(o); return Object.assign({}, p, { o }); } return p; });
  const sh = opt.sh || [-0.45, -0.55], sun = [-sh[0], 1.05, -sh[1]], L = Math.hypot(...sun), R = opt.R || 9, bg = opt.bg || [0.86, 0.92, 0.97], tint = opt.tint || [1, 1, 1];
  gl.useProgram(prog); gl.uniformMatrix4fv(U.VP, false, view.m); gl.uniform3f(U.sun, sun[0] / L, sun[1] / L, sun[2] / L); gl.uniform3fv(U.tint, tint); gl.uniform3f(U.mul, 1, 1, 1); gl.uniform1f(U.dark, night); gl.uniform1f(U.time, 20); gl.uniform1f(U.gloom, 0);
  gl.uniform4f(U.sh, sh[0], sh[1], see.x, see.z); gl.uniform1f(U.shR, R); gl.uniform3fv(U.eye, view.E); gl.uniform3fv(U.fogCol, bg); gl.uniform3fv(U.skyTop, opt.top || bg); gl.uniform2f(U.fog, 1e5, 330); gl.uniform4f(U.hole, 0, 0, 0, 0);
  gl.uniform3fv(U.amb, opt.amb || [0.66, 0.69, 0.75]); gl.uniform3fv(U.sunc, opt.sunc || [0.46, 0.42, 0.35]); gl.uniformMatrix3fv(U.ray, false, [...view.R.map(v => v * TAN * view.a), ...view.Up.map(v => v * TAN), ...view.F]);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); bind(texWall, texWallLit);
  const all = () => list.forEach(p => { gl.uniform3fv(U.mul, p.mul || ONE); draw(p.o, p.M); });
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, smapF); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1i(U.pass, 1); gl.uniform1i(U.mode, 2); all();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, smapT); gl.activeTexture(gl.TEXTURE0);
  gl.viewport(0, 0, pw, ph); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (opt.top) { gl.uniform1i(U.pass, 2); gl.uniform1i(U.mode, 3); gl.depthMask(false); draw(skyQ); gl.depthMask(true); }
  gl.uniform1i(U.pass, 0); gl.uniform1i(U.mode, 0); all();
  c.drawImage(cv, 0, cv.height - ph, pw, ph, 0, 0, w, h);
  const vm = view.m; cvs.at = p => { const f = i => vm[i] * p[0] + vm[i + 4] * p[1] + vm[i + 8] * p[2] + vm[i + 12], q = f(3); return [(f(0) / q + 1) * 50, (1 - f(1) / q) * 50]; };   // 立体の点が、絵の何%の場所か
  mine.forEach(drop); Object.assign(cam, { y: 0 }, keep[0]); [, TAN, vw, vh, view] = keep; return cvs;
}
const lookMesh = p => { if (!people.has(p)) people.set(p, upload(makePersonMesh(p))); return people.get(p); };
// 人ひとりぶん（足つき）
function bodyParts(p, x, y, z, yaw, k) { const o = [{ o: lookMesh(p), M: place(x, y, z, yaw, k) }]; if (!p.cat) [-0.085, 0.085].forEach(a => o.push({ o: legsOf(p), M: place(x, y, z, yaw, k, a, 0.2, 0) })); return o; }

// ---- 自分の部屋：買った家具がふえていく ----
function drawRoom(cvs) {
  const home = homeNow().like || S.home, big = homeNow().big, night = skyTint(S.t).dark > 0.4, W = big ? 7 : 5, D = big ? 4.8 : 4, H = 2.5, m = new Mesh(), B = (x, y, z, w, h, d, c, g2) => m.box(x, y, z, x + w, y + h, z + d, c, g2);
  const wall = { apart: [0.96, 0.94, 0.89], mansion: [0.94, 0.95, 0.97], house: [0.97, 0.95, 0.9], tower: [0.92, 0.94, 0.97] }[home] || [0.96, 0.94, 0.89], wood = { apart: [0.84, 0.68, 0.48], mansion: [0.82, 0.71, 0.56], house: [0.78, 0.6, 0.41], tower: [0.7, 0.66, 0.62] }[home] || [0.84, 0.68, 0.48], white = [0.97, 0.98, 0.99], navy = [0.2, 0.33, 0.56], oak = [0.72, 0.54, 0.36], ink = [0.15, 0.18, 0.26];
  B(-0.15, -0.25, -0.15, W + 0.15, 0.2, D + 0.15, [0.8, 0.83, 0.87]); for (let i = 0, n = Math.round(D / 0.4); i < n; i++) { const v = 0.95 + rnd(i, 3) * 0.09; B(0, -0.05, i * D / n, W, 0.05, D / n - 0.015, wood.map(a => a * v)); }
  B(-0.15, 0, -0.15, W + 0.15, H, 0.15, wall); B(-0.15, 0, 0, 0.15, H, D, wall); B(0, 0, 0, W, 0.12, 0.03, white); B(0, 0, 0, 0.03, 0.12, D, white);
  // 窓：外には海と、町のビル
  const win3 = (x, y, w, h, kind) => {
    B(x - 0.06, y - 0.06, 0, w + 0.12, h + 0.12, 0.05, white); m.quad([x, y, 0.055], [x + w, y, 0.055], [x + w, y + h, 0.055], [x, y + h, 0.055], [0, 0, 1], night ? [0.1, 0.14, 0.32] : [0.52, 0.79, 0.98]);
    const q = (a, b, a1, b1, z, c, g2) => { a = Math.max(a, x); a1 = Math.min(a1, x + w); b1 = Math.min(b1, y + h); if (a1 > a && b1 > b) m.quad([a, b, z], [a1, b, z], [a1, b1, z], [a, b1, z], [0, 0, 1], c, g2 ? [GLOW, GLOW, GLOW, GLOW] : null); };
    if (kind === 'garden') { q(x, y, x + w, y + h * 0.42, 0.057, night ? [0.1, 0.22, 0.18] : [0.5, 0.78, 0.3]); [0.2, 0.55, 0.85].forEach((a, i) => m.ball(x + w * a, y + h * 0.45, 0.06, 0.2, 0.24, 0.012, night ? [0.12, 0.28, 0.18] : [0.3, 0.62, 0.18], 10, 6)); }
    else { q(x, y, x + w, y + h * 0.3, 0.057, night ? [0.07, 0.14, 0.34] : [0.13, 0.45, 0.76]); for (let i = 0; i < w / 0.24; i++) { const bx = x + i * 0.24, bh = h * (0.25 + rnd(i, 7 + x) * 0.5); q(bx, y, bx + 0.2, y + bh, 0.06, night ? [0.2, 0.25, 0.45] : rnd(i, 2) > 0.5 ? [0.9, 0.93, 0.96] : [0.32, 0.55, 0.8]); for (let r = 0.06; r < bh - 0.04; r += 0.1) [0.03, 0.12].forEach(a => { if (!night || rnd(i + r * 50, a * 90) > 0.4) q(bx + a, y + r, bx + a + 0.05, y + r + 0.05, 0.063, night ? ONE : [0.35, 0.5, 0.68], night); }); } }
    B(x + w / 2 - 0.02, y, 0.05, 0.04, h, 0.03, white);
  };
  if (home === 'tower') { win3(0.4, 0.5, 2, 1.75); win3(2.55, 0.5, 2, 1.75); win3(4.7, 0.5, 2, 1.75); }
  else if (home === 'house') { win3(0.7, 1.05, 1.3, 0.95); win3(5.2, 0.12, 1.5, 2, 'garden'); }
  else if (home === 'mansion') { win3(0.7, 1.05, 1.4, 0.95); win3(5.2, 1.05, 1.3, 0.95); } else win3(0.6, 1.05, 1.3, 0.95);
  // 寝るところ
  if (has('bed')) { B(0.2, 0, 0.2, 2.2, 0.28, 1.3, oak); B(0.2, 0, 0.2, 0.1, 0.75, 1.3, oak); B(0.3, 0.28, 0.24, 2.06, 0.18, 1.22, white); B(0.95, 0.3, 0.2, 1.46, 0.2, 1.3, navy); B(0.95, 0.5, 0.2, 0.3, 0.015, 1.3, [0.62, 0.76, 0.92]); B(0.4, 0.46, 0.5, 0.42, 0.12, 0.7, [0.88, 0.93, 0.98]); }
  else { B(0.25, 0, 0.3, 2, 0.1, 1.1, white); B(0.9, 0.08, 0.26, 1.38, 0.1, 1.18, [0.52, 0.68, 0.86]); B(0.35, 0.1, 0.55, 0.38, 0.09, 0.6, [0.9, 0.94, 0.98]); }
  // ローテーブル（ラグの上）
  const tx = big ? 1.55 : 1.75, tz = big ? 2.55 : 2.35; B(tx - 0.45, 0, tz - 0.35, big ? 1.7 : 2, 0.015, big ? 2 : 1.45, [0.8, 0.87, 0.94]); B(tx, 0.3, tz, big ? 0.7 : 1.05, 0.06, big ? 1.25 : 0.7, oak); [[0.05, 0.05], [big ? 0.57 : 0.92, 0.05], [0.05, big ? 1.12 : 0.57], [big ? 0.57 : 0.92, big ? 1.12 : 0.57]].forEach(([a, b]) => B(tx + a, 0, tz + b, 0.07, 0.3, 0.07, oak)); m.tube(tx + 0.3, 0.36, tz + 0.3, 0.47, 0.06, 0.07, navy, 10);
  // 台所の棚
  const kx = big ? 6.3 : 4.3, kz = big ? 1.7 : 1.5; B(kx, 0, kz, 0.6, 0.75, 1.5, white); B(kx - 0.03, 0.75, kz - 0.03, 0.66, 0.06, 1.56, [0.55, 0.6, 0.67]); B(kx - 0.012, 0.12, kz + 0.08, 0.01, 0.55, 0.62, [0.83, 0.88, 0.93]); B(kx - 0.012, 0.12, kz + 0.8, 0.01, 0.55, 0.62, [0.83, 0.88, 0.93]); m.tube(kx + 0.3, 0.81, kz + 1.15, 0.95, 0.13, 0.12, [0.75, 0.78, 0.82], 12);
  if (has('coffee')) { B(kx + 0.12, 0.81, kz + 0.2, 0.32, 0.42, 0.34, ink); B(kx + 0.09, 0.9, kz + 0.26, 0.05, 0.16, 0.22, [0.62, 0.38, 0.22]); B(kx + 0.1, 1.12, kz + 0.33, 0.02, 0.04, 0.08, [1, 0.6, 0.3], true); }
  if (has('pc') || has('desk')) { const w = has('desk') ? 1.9 : 1.25, x = big ? 2.95 : 2.7; B(x, 0.58, 0.12, w, 0.06, 0.7, has('desk') ? [0.88, 0.8, 0.68] : oak); [x + 0.04, x + w - 0.1].forEach(a => [0.18, 0.72].forEach(b => B(a, 0, b, 0.06, 0.58, 0.06, ink))); m.tube(x + w / 2, 0, 1.15, 0.36, 0.05, 0.05, ink, 6); B(x + w / 2 - 0.24, 0.36, 0.93, 0.48, 0.07, 0.44, has('desk') ? navy : [0.5, 0.56, 0.65]); B(x + w / 2 - 0.22, 0.43, 1.34, 0.44, 0.5, 0.06, has('desk') ? navy : [0.5, 0.56, 0.65]); if (has('pc')) { B(x + w / 2 - 0.05, 0.64, 0.24, 0.1, 0.16, 0.06, ink); B(x + w / 2 - 0.38, 0.78, 0.22, 0.76, 0.46, 0.05, ink); B(x + w / 2 - 0.34, 0.82, 0.27, 0.68, 0.38, 0.005, [0.35, 0.72, 0.92], true); B(x + w / 2 - 0.25, 0.64, 0.5, 0.5, 0.025, 0.16, white); } }
  if (big && has('tv')) { B(0.1, 0, 2.3, 0.42, 0.36, 1.9, oak); B(0.24, 0.4, 2.5, 0.06, 0.9, 1.5, ink); B(0.3, 0.45, 2.55, 0.01, 0.8, 1.4, [0.3, 0.6, 0.9], true); }
  if (big && has('sofa')) { B(3, 0, 2.35, 0.9, 0.3, 1.9, navy); B(3.7, 0.3, 2.35, 0.28, 0.45, 1.9, navy); [2.3, 4.1].forEach(z => B(2.98, 0, z, 1, 0.48, 0.2, [0.16, 0.28, 0.49])); [2.54, 3.33].forEach(z => B(3.02, 0.3, z, 0.66, 0.12, 0.76, [0.3, 0.45, 0.7])); }
  if (has('plant')) { const x = big ? 6.5 : 4.5, z = 0.6; m.tube(x, 0, z, 0.36, 0.17, 0.23, white, 12); [[0, 0.95, 0], [0.2, 0.75, 0.08], [-0.2, 0.78, 0.04], [0.04, 0.72, 0.2]].forEach(([a, h, b], i) => m.ball(x + a, h, z + b, 0.19, 0.33, 0.19, i % 2 ? [0.3, 0.62, 0.18] : [0.42, 0.74, 0.22], 9, 6)); }
  const hx = big ? 4.75 : 3.45, hz = big ? 2.7 : 2.1, yaw = 0.62, pitch = 0.52, back = 1.5;
  drawStill(cvs, 880, 560, [{ o: m }].concat(bodyParts(LOOKS.room, hx, 0, hz, 0.45, 1.25)), { x: W / 2 - Math.sin(yaw) * back + 0.1, z: D / 2 - Math.cos(yaw) * back, yaw, pitch, dist: big ? 14.6 : 12 }, { night, amb: [0.8, 0.82, 0.86], sunc: [0.34, 0.31, 0.26], tint: night ? [1, 0.93, 0.84] : ONE, bg: night ? [0.13, 0.19, 0.36] : [0.8, 0.9, 0.98] });
}
// ---- 車のカタログ写真 ----
function carPicture(k, col) {
  const f = new Mesh(); f.box(-8, -0.1, -6, 8, 0, 6, [0.86, 0.88, 0.9]); f.box(-8, 0, -2.4, 8, 1.7, -2.2, [0.95, 0.96, 0.98]); f.box(-8, 1.2, -2.2, 8, 1.35, -2.18, [0.12, 0.4, 0.76]); if (!myCars[k]) myCars[k] = upload(makeCarMesh(k));
  return drawStill(document.createElement('canvas'), 720, 300, [{ o: f }, { o: myCars[k], mul: rgb(col), M: place(0, 0, 0, -0.45, 1.5) }], { x: 0, y: k === 'camper' ? 0.72 : 0.42, z: 0, yaw: 0.12, pitch: 0.24, dist: k === 'camper' ? 6 : 4, tan: 0.25 }, { R: 5 });
}
// ガレージ：持っている車を、4台ずつならべる
function garagePicture(list) {
  const f = new Mesh(), rows = Math.ceil(list.length / 4), wide = Math.min(4, list.length), d = rows * 2.1; f.box(-9, -0.1, -9, 9, 0, 8, [0.8, 0.83, 0.87]); f.box(-9, 0, -1.6, 9, 2.4, -1.4, [0.93, 0.95, 0.97]); f.box(-9, 1.7, -1.4, 9, 1.85, -1.38, [0.12, 0.4, 0.76]);
  for (let r = 0; r < rows; r++) for (let i = 0; i <= wide; i++) { const x = (i - wide / 2) * 1.15; f.box(x - 0.025, 0, r * 2.1 - 1.2, x + 0.025, 0.006, r * 2.1 + 0.75, [1, 1, 1]); }
  const parts = list.map((c, i) => { if (!myCars[c.kind]) myCars[c.kind] = upload(makeCarMesh(c.kind)); return { o: myCars[c.kind], mul: rgb(c.col), M: place((i % 4 - wide / 2 + 0.5) * 1.15, 0, Math.floor(i / 4) * 2.1 - 0.2, -Math.PI / 2, 1.2) }; });
  return drawStill(document.createElement('canvas'), 720, 380, [{ o: f }].concat(parts), { x: 0, y: 0.2, z: d / 2 - 1.2, yaw: 0.35, pitch: 0.5, dist: 4.4 + rows * 1.5 + wide * 0.3, tan: 0.25 }, { R: 7 });
}
// ---- 人の絵：桜の下で、ひとり or ふたり ----
function facePicture(p, q) {
  const f = new Mesh(); f.box(-9, -0.1, -7, 9, 0, 5, [0.55, 0.8, 0.3]); f.box(-9, 0, 0.1, 9, 0.01, 1.4, [0.86, 0.88, 0.9]); [-2.6, -1.1, 0.5, 2].forEach((x, i) => addTree(f, x, -1.5 - i % 2 * 0.5, i + 2, true, true));
  const size = p.small ? 0.98 : 1.25, parts = [{ o: f }].concat(q ? bodyParts(q, -0.5, 0, 0.5, 0.5, 1.25).concat(bodyParts(p, 0.5, 0, 0.5, -0.5, size)) : bodyParts(p, 0, 0, 0.5, 0.1, size));
  if (q) { const b = new Mesh(); b.box(-0.17, 0.42, 0.62, 0.17, 0.48, 0.68, [0.12, 0.4, 0.76]); parts.push({ o: b }); }
  return drawStill(document.createElement('canvas'), 720, 300, parts, { x: 0, y: 0.78, z: 0.3, yaw: 0, pitch: 0.07, dist: 4.3, tan: 0.25 }, { R: 6, top: [0.07, 0.36, 0.86], bg: [0.7, 0.87, 0.98] });
}
// ---- 移動の場面：画面いっぱいに、走る電車や車をうつす ----
let shot = null;
function travel(title, text, note, sec, make, done) {
  let live = true; const t0 = performance.now(), end = () => { if (!live) return; live = false; shot = null; $('back').classList.remove('clear'); done(); };
  sheet(title, text, [{ label: '着くまで飛ばす', note, on: end }]); lockCard(); $('back').classList.add('clear'); updateHud();
  shot = now => { const t = (now - t0) / 1000; if (t > sec) { end(); return null; } return make(t, t / sec); };
}
// 海の上の鉄橋をわたる電車
const trainShot = toCity => (t, k) => { const x = toCity ? -34 - k * 46 : -80 + k * 46; return { train: x, see: { x: x + 5, y: 1.2, z: -2.4, yaw: -0.62 + k * 0.3, pitch: 0.2, dist: 17 }, R: 26 }; };
// 桜の川をわたる大通り / 海へ / 山へ
function carShot(trip) {
  return (t, k) => {
    if (trip && trip.name === '海') { const x = 34 - k * 33; return { car: [x, 57.66, Math.PI], see: { x: x - 1.5, y: 0.6, z: 57.6, yaw: Math.PI / 2 - 0.04, pitch: 0.34, dist: 9 }, R: 26 }; }
    if (trip) { const x = 34 + k * 34; return { car: [x, 58.36, 0], see: { x: x + 1.5, y: 0.9, z: 58.4, yaw: -Math.PI / 2 + 0.04, pitch: 0.3, dist: 9 }, R: 26 }; }
    const z = 50 - k * 36; return { car: [47.36, z, Math.PI / 2], see: { x: 47.2, y: 0.7, z: z - 1.5, yaw: 0.05, pitch: 0.36, dist: 9.5 }, R: 26 };
  };
}
